/**
 * Phase-aware menstrual cycle calculations & Haversine distance utility.
 */

export function calculateCycleState(lastPeriodDate, avgCycleLength = 28, avgPeriodLength = 5) {
  if (!lastPeriodDate) {
    return {
      cycleDay: 1,
      phase: 'menstrual',
      phaseLabel: 'Period Phase',
      daysUntilNextPeriod: avgCycleLength,
      nextPeriodDate: null,
    };
  }

  const start = new Date(lastPeriodDate);
  const today = new Date();
  start.setHours(0, 0, 0, 0);
  today.setHours(0, 0, 0, 0);

  const diffDays = Math.floor((today.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
  const normalizedDay = diffDays >= 0 ? (diffDays % avgCycleLength) + 1 : 1;

  let phase = 'luteal';
  let phaseLabel = 'Luteal Phase';
  let routineTag = 'PMS Calm Walk & Hip Unwind';
  let dietTag = 'Complex carbs & magnesium for steady mood';

  if (normalizedDay <= avgPeriodLength) {
    phase = 'menstrual';
    phaseLabel = 'Period Phase';
    routineTag = 'Cramp Relief & Pelvic Release, 20 min';
    dietTag = 'Iron-rich foods & warm ginger infusion today';
  } else if (normalizedDay <= Math.max(avgPeriodLength + 7, Math.floor(avgCycleLength * 0.45))) {
    phase = 'follicular';
    phaseLabel = 'Follicular Phase';
    routineTag = 'Light Mobility & Core Wake-Up, 25 min';
    dietTag = 'Protein, sprouted moong & fermented probiotics';
  } else if (normalizedDay <= Math.floor(avgCycleLength * 0.56)) {
    phase = 'ovulation';
    phaseLabel = 'Ovulation Phase';
    routineTag = 'Steady Low-Impact Strength, 30 min';
    dietTag = 'Cooling greens, sattu & antioxidant fruits';
  }

  const daysUntilNextPeriod = Math.max(0, avgCycleLength - normalizedDay + 1);
  const nextDate = new Date(today);
  nextDate.setDate(today.getDate() + daysUntilNextPeriod);

  return {
    cycleDay: normalizedDay,
    phase,
    phaseLabel,
    routineTag,
    dietTag,
    daysUntilNextPeriod,
    nextPeriodDate: nextDate.toISOString().slice(0, 10),
  };
}

export function haversineKm(lat1, lon1, lat2, lon2) {
  const toRad = (deg) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return Number((R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))).toFixed(2));
}

export function analyzePcodPattern(cycles = [], logs = []) {
  const lengths = cycles
    .map((c) => Number(c.cycle_length_days))
    .filter((n) => Number.isFinite(n) && n > 0);

  const irregularCount = cycles.filter(
    (c) => c.is_irregular || c.cycle_length_days > 35 || c.cycle_length_days < 21
  ).length;

  let variability = 0;
  if (lengths.length >= 2) {
    variability = Math.max(...lengths) - Math.min(...lengths);
  }

  const symptomCounts = {};
  for (const log of logs) {
    for (const s of log.symptoms || []) {
      symptomCounts[s] = (symptomCounts[s] || 0) + 1;
    }
  }

  const pcodMarkers = [
    'acne',
    'hair_fall',
    'weight_fluctuation',
    'fatigue',
    'sugar_cravings',
    'irregular_cycles',
    'heavy_bleeding',
  ];

  const persistentSymptoms = Object.entries(symptomCounts)
    .filter(([sym, count]) => pcodMarkers.includes(sym) && count >= 2)
    .map(([sym]) => sym);

  let score = 15;
  score += Math.min(40, irregularCount * 12);
  score += variability >= 10 ? 18 : variability >= 7 ? 10 : 0;
  score += Math.min(25, persistentSymptoms.length * 7);
  score = Math.min(100, score);

  let riskLevel = 'low';
  let consultGynaecologist = false;
  let recommendation =
    'Your logged cycles appear steady. Continue tracking monthly flow and symptoms to maintain a clear health baseline.';

  if (score >= 65) {
    riskLevel = 'elevated';
    consultGynaecologist = true;
    recommendation =
      'Recurring cycle irregularity and persistent hormonal markers were detected. We recommend scheduling a consultation with a gynaecologist and switching to insulin-steady low-GI meals.';
  } else if (score >= 40) {
    riskLevel = 'moderate';
    consultGynaecologist = irregularCount >= 2;
    recommendation =
      'Mild variability appears across recent logs. Maintain low-impact strength training 4x/week, reduce refined sugar, and consult a gynaecologist if cycles remain beyond 35 days.';
  }

  return {
    riskScore: score,
    riskLevel,
    cycleVariabilityDays: Number(variability.toFixed(1)),
    irregularCycleCount: irregularCount,
    persistentSymptoms,
    consultGynaecologist,
    recommendation,
    symptomCounts,
    averageCycleLength:
      lengths.length > 0
        ? Number((lengths.reduce((a, b) => a + b, 0) / lengths.length).toFixed(1))
        : 28,
  };
}
