import { useEffect, useState } from 'react';
import { ShieldCheck, AlertCircle, Utensils, Activity } from 'lucide-react';
import { apiFetch } from '../lib/api';
import { useAuth } from '../context/AuthContext';

const SAMPLE_ANALYSIS = {
  analysis: {
    riskScore: 48,
    riskLevel: 'moderate',
    cycleVariabilityDays: 11.0,
    irregularCycleCount: 2,
    averageCycleLength: 34.5,
    persistentSymptoms: ['acne', 'fatigue', 'sugar_cravings'],
    consultGynaecologist: true,
    recommendation:
      'Mild variability appears across recent logs. Maintain low-impact strength training 4x/week, reduce refined sugar, and consult a gynaecologist if cycles remain beyond 35 days.',
  },
  dietGuidance: {
    title: 'Low-GI Insulin-Steady Nutrition',
    recommended_foods: ['Methi seeds water', 'Millet rotis (jowar/bajra)', 'Spearmint tea', 'Walnuts & chia', 'High-fiber greens'],
    foods_to_limit: ['Sugary beverages', 'Maida bakery items', 'Deep-fried snacks'],
  },
  workoutPlan: {
    title: 'Insulin-Friendly Low-Impact Circuit',
    duration_mins: 30,
    steps: [
      { name: 'Joint Warm-Up & Marching', duration: '5 min' },
      { name: 'Sit-to-Stand Squats', duration: '6 min' },
      { name: 'Wall or Knee Push-Ups', duration: '6 min' },
      { name: 'Resistance Band Seated Row', duration: '6 min' },
      { name: 'Post-Session Walk & Stretch', duration: '7 min' },
    ],
  },
  disclaimer:
    'PCOD/PCOS Guard highlights statistical patterns from your logged data and is not a medical diagnosis. Always confirm with a qualified gynaecologist.',
};

export default function PcodGuardPage() {
  const { user } = useAuth();
  const [data, setData] = useState(SAMPLE_ANALYSIS);

  useEffect(() => {
    if (!user) return;
    apiFetch('/api/pcod/analysis')
      .then((res) => res?.analysis && setData(res))
      .catch(() => {});
  }, [user]);

  const a = data.analysis;
  const badgeStyle =
    a.riskLevel === 'elevated'
      ? 'bg-brand-soft border-brand-border text-brand'
      : a.riskLevel === 'moderate'
      ? 'bg-amber-50 border-amber-200 text-amber-800'
      : 'bg-clinical-soft border-clinical-border text-clinical';

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-clinical">Pattern Analyzer</p>
        <h1 className="text-3xl font-bold tracking-tight text-ink mt-1">PCOD / PCOS Guard</h1>
        <p className="text-sm text-ink-muted mt-1">
          Evaluates logged cycle length variability and recurring symptoms stored securely in PostgreSQL.
        </p>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-surface-line rounded-xl p-5">
          <div className="text-xs font-semibold text-ink-muted uppercase">Risk Indicator</div>
          <div className="mt-2 flex items-center gap-2">
            <span className="text-3xl font-bold text-ink">{a.riskScore}/100</span>
            <span className={`text-xs font-semibold uppercase px-2 py-0.5 rounded border ${badgeStyle}`}>
              {a.riskLevel}
            </span>
          </div>
        </div>
        <div className="bg-white border border-surface-line rounded-xl p-5">
          <div className="text-xs font-semibold text-ink-muted uppercase">Cycle Variability</div>
          <div className="text-3xl font-bold text-ink mt-2">{a.cycleVariabilityDays} days</div>
        </div>
        <div className="bg-white border border-surface-line rounded-xl p-5">
          <div className="text-xs font-semibold text-ink-muted uppercase">Irregular Cycles</div>
          <div className="text-3xl font-bold text-ink mt-2">{a.irregularCycleCount}</div>
        </div>
        <div className="bg-white border border-surface-line rounded-xl p-5">
          <div className="text-xs font-semibold text-ink-muted uppercase">Avg Cycle Length</div>
          <div className="text-3xl font-bold text-ink mt-2">{a.averageCycleLength} days</div>
        </div>
      </div>

      {/* Recommendation Banner */}
      <div className={`rounded-xl border p-6 flex items-start gap-4 ${a.consultGynaecologist ? 'bg-brand-soft border-brand-border' : 'bg-clinical-soft border-clinical-border'}`}>
        {a.consultGynaecologist ? (
          <AlertCircle className="w-5 h-5 text-brand shrink-0 mt-0.5" />
        ) : (
          <ShieldCheck className="w-5 h-5 text-clinical shrink-0 mt-0.5" />
        )}
        <div className="space-y-2">
          <h2 className="text-base font-bold text-ink">
            {a.consultGynaecologist ? 'Gynaecologist Consultation Recommended' : 'Steady Cycle Pattern'}
          </h2>
          <p className="text-sm text-ink-muted leading-relaxed">{a.recommendation}</p>
          {a.persistentSymptoms?.length > 0 && (
            <div className="flex flex-wrap gap-2 pt-1">
              {a.persistentSymptoms.map((s) => (
                <span key={s} className="text-xs font-semibold bg-white border border-surface-line rounded px-2 py-0.5 text-ink">
                  {s.replace(/_/g, ' ')}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Diet & Low-Impact Workout Guidance */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white border border-surface-line rounded-xl p-6 space-y-4">
          <div className="flex items-center gap-2 text-clinical">
            <Utensils className="w-4 h-4" />
            <span className="text-xs font-semibold uppercase tracking-wider">PCOD-Friendly Nutrition</span>
          </div>
          <h3 className="text-lg font-bold text-ink">{data.dietGuidance?.title}</h3>
          <div className="flex flex-wrap gap-2">
            {(data.dietGuidance?.recommended_foods || []).map((f) => (
              <span key={f} className="text-xs font-medium px-2.5 py-1 rounded bg-clinical-soft border border-clinical-border text-clinical">
                {f}
              </span>
            ))}
          </div>
          <div className="pt-3 border-t border-dotted border-surface-line">
            <div className="text-xs font-semibold text-ink-muted mb-2">Limit:</div>
            <div className="flex flex-wrap gap-2">
              {(data.dietGuidance?.foods_to_limit || []).map((f) => (
                <span key={f} className="text-xs font-medium px-2.5 py-1 rounded bg-surface-paper border border-surface-line text-ink-muted">
                  {f}
                </span>
              ))}
            </div>
          </div>
        </div>

        <div className="bg-white border border-surface-line rounded-xl p-6 space-y-4">
          <div className="flex items-center gap-2 text-brand">
            <Activity className="w-4 h-4" />
            <span className="text-xs font-semibold uppercase tracking-wider">Low-Impact Workout Plan</span>
          </div>
          <h3 className="text-lg font-bold text-ink">
            {data.workoutPlan?.title} ({data.workoutPlan?.duration_mins || 30} min)
          </h3>
          <ul className="space-y-2 border-t border-dotted border-surface-line pt-3">
            {(data.workoutPlan?.steps || []).map((s) => (
              <li key={s.name} className="flex items-center justify-between text-sm">
                <span className="text-ink">{s.name}</span>
                <span className="text-xs font-medium text-ink-muted">{s.duration}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <p className="text-xs text-ink-subtle">{data.disclaimer}</p>
    </div>
  );
}
