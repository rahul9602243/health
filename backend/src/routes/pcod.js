import { Router } from 'express';
import { query } from '../config/db.js';
import { requireAuth } from '../middleware/auth.js';
import { analyzePcodPattern } from '../utils/cycleMath.js';

const router = Router();

router.get('/analysis', requireAuth, async (req, res, next) => {
  try {
    const [cyclesRes, logsRes, dietRes, routineRes] = await Promise.all([
      query(
        'SELECT cycle_length_days, period_length_days, is_irregular, start_date FROM cycles WHERE user_id = $1 ORDER BY start_date DESC LIMIT 12',
        [req.user.sub]
      ),
      query(
        'SELECT log_date, symptoms, pain_level, irregular_flag FROM symptom_logs WHERE user_id = $1 ORDER BY log_date DESC LIMIT 120',
        [req.user.sub]
      ),
      query("SELECT * FROM diet_charts WHERE phase = 'pcod' LIMIT 1"),
      query("SELECT * FROM exercise_routines WHERE phase = 'pcod' LIMIT 1"),
    ]);

    const analysis = analyzePcodPattern(cyclesRes.rows, logsRes.rows);

    await query(
      `INSERT INTO pcod_assessments (
        user_id, risk_level, risk_score, cycle_variability_days,
        irregular_cycle_count, persistent_symptoms, recommendation, consult_gynaecologist
      ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8)`,
      [
        req.user.sub,
        analysis.riskLevel,
        analysis.riskScore,
        analysis.cycleVariabilityDays,
        analysis.irregularCycleCount,
        analysis.persistentSymptoms,
        analysis.recommendation,
        analysis.consultGynaecologist,
      ]
    );

    return res.json({
      analysis,
      cycleHistory: cyclesRes.rows,
      dietGuidance: dietRes.rows[0] || null,
      workoutPlan: routineRes.rows[0] || null,
      disclaimer:
        'PCOD/PCOS Guard highlights statistical patterns from your logged data and is not a medical diagnosis. Always confirm with a qualified gynaecologist.',
    });
  } catch (err) {
    next(err);
  }
});

export default router;
