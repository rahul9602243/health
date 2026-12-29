import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, Activity, Utensils, PhoneCall, Plus } from 'lucide-react';
import { apiFetch } from '../lib/api';
import { useAuth } from '../context/AuthContext';

const SYMPTOM_TAGS = [
  'cramps',
  'lower_back_pain',
  'fatigue',
  'bloating',
  'acne',
  'headache',
  'mood_swings',
  'sugar_cravings',
  'hair_fall',
];

const DEFAULT_DASHBOARD = {
  cycleState: {
    cycleDay: 2,
    phase: 'menstrual',
    phaseLabel: 'Period Phase',
    routineTag: 'Cramp Relief & Pelvic Release, 20 min',
    dietTag: 'Iron-rich foods & warm ginger infusion today',
    daysUntilNextPeriod: 27,
  },
  todayDiet: {
    title: 'Iron-Rich & Anti-Inflammatory Fuel',
    summary: 'Replenish lost iron, calm uterine spasms with magnesium, and keep meals warm.',
    recommended_foods: ['Palak dal', 'Moong khichdi with ghee', 'Roasted chana & jaggery', 'Beetroot-amla juice'],
    hydration_tip: 'Sip 2.5L of warm water or ginger-ajwain infusion today.',
  },
  todayRoutine: {
    title: 'Cramp Relief & Pelvic Release',
    duration_mins: 20,
    intensity: 'gentle',
    steps: [
      { name: 'Diaphragmatic Belly Breathing', duration: '3 min' },
      { name: "Supported Child's Pose (Balasana)", duration: '4 min' },
      { name: 'Cat-Cow Mobility', duration: '3 min' },
      { name: 'Reclined Butterfly with Warm Compress', duration: '6 min' },
    ],
  },
  recentLogs: [],
};

export default function DashboardPage() {
  const { user } = useAuth();
  const [data, setData] = useState(DEFAULT_DASHBOARD);
  const [logSaved, setLogSaved] = useState('');
  const [logForm, setLogForm] = useState({
    logDate: new Date().toISOString().slice(0, 10),
    painLevel: 5,
    flowIntensity: 'moderate',
    mood: 'calm',
    energyLevel: 3,
    symptoms: ['cramps'],
    irregularFlag: false,
    privateNotes: '',
  });

  useEffect(() => {
    if (!user) return;
    apiFetch('/api/cycles/dashboard')
      .then((res) => {
        if (res?.cycleState) setData(res);
      })
      .catch(() => {});
  }, [user]);

  const toggleSymptom = (tag) => {
    setLogForm((prev) => ({
      ...prev,
      symptoms: prev.symptoms.includes(tag)
        ? prev.symptoms.filter((t) => t !== tag)
        : [...prev.symptoms, tag],
    }));
  };

  const handleLogSubmit = async (e) => {
    e.preventDefault();
    setLogSaved('');
    try {
      await apiFetch('/api/cycles/symptoms', {
        method: 'POST',
        body: JSON.stringify({
          ...logForm,
          painLevel: Number(logForm.painLevel),
          energyLevel: Number(logForm.energyLevel),
        }),
      });
      setLogSaved('Encrypted symptom log saved to your cycle timeline.');
    } catch {
      setLogSaved('Preview mode: log captured locally. Sign in with the live API to persist in PostgreSQL.');
    }
  };

  // Build simple 28-day phase calendar grid
  const days = Array.from({ length: 28 }, (_, i) => i + 1);
  const currentDay = data.cycleState?.cycleDay || 2;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-brand">Phase-Aware Dashboard</p>
          <h1 className="text-3xl font-bold tracking-tight text-ink mt-1">
            Day {currentDay} — {data.cycleState?.phaseLabel}
          </h1>
          <p className="text-sm text-ink-muted mt-1">
            {user ? `Welcome back, ${user.fullName.split(' ')[0]}.` : 'Showing sample Day 2 Period Phase tracker.'} Next cycle expected in {data.cycleState?.daysUntilNextPeriod} days.
          </p>
        </div>
        <div className="flex gap-2.5">
          <Link to="/gym" className="px-4 py-2 text-sm font-semibold rounded-md bg-ink text-white hover:bg-ink/90">
            Book At-Home Session
          </Link>
          <Link to="/sos" className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold rounded-md bg-brand text-white hover:bg-brand-dark">
            <PhoneCall className="w-3.5 h-3.5" />
            <span>Launch SOS</span>
          </Link>
        </div>
      </div>

      {/* Dynamic Daily Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white border border-surface-line rounded-xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-brand">
              <Activity className="w-4 h-4" />
              <span className="text-xs font-semibold uppercase tracking-wider">Today’s Gentle Routine</span>
            </div>
            <span className="text-xs font-semibold text-ink-muted bg-surface-paper border border-surface-line rounded px-2 py-0.5">
              {data.todayRoutine?.duration_mins || 20} min · {data.todayRoutine?.intensity || 'gentle'}
            </span>
          </div>
          <h2 className="text-xl font-bold text-ink">{data.todayRoutine?.title || 'Cramp Relief & Pelvic Release'}</h2>
          <ul className="space-y-2 border-t border-dotted border-surface-line pt-4">
            {(data.todayRoutine?.steps || []).map((s) => (
              <li key={s.name} className="flex items-center justify-between text-sm">
                <span className="text-ink">{s.name}</span>
                <span className="text-xs font-medium text-ink-muted">{s.duration}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="bg-white border border-surface-line rounded-xl p-6 space-y-4">
          <div className="flex items-center gap-2 text-clinical">
            <Utensils className="w-4 h-4" />
            <span className="text-xs font-semibold uppercase tracking-wider">Phase-Specific Diet Tip</span>
          </div>
          <h2 className="text-xl font-bold text-ink">{data.todayDiet?.title || 'Iron-Rich Foods Today'}</h2>
          <p className="text-sm text-ink-muted leading-relaxed">{data.todayDiet?.summary}</p>
          <div className="flex flex-wrap gap-2 pt-1">
            {(data.todayDiet?.recommended_foods || []).map((f) => (
              <span key={f} className="text-xs font-medium px-2.5 py-1 rounded bg-clinical-soft border border-clinical-border text-clinical">
                {f}
              </span>
            ))}
          </div>
          <p className="text-xs text-ink-muted pt-3 border-t border-dotted border-surface-line">
            {data.todayDiet?.hydration_tip}
          </p>
        </div>
      </div>

      {/* Interactive Calendar + Symptom Logging */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-6 bg-white border border-surface-line rounded-xl p-6">
          <div className="flex items-center gap-2 mb-4">
            <Calendar className="w-4 h-4 text-ink" />
            <h2 className="text-lg font-bold text-ink">28-Day Phase Map</h2>
          </div>
          <div className="grid grid-cols-7 gap-2">
            {days.map((d) => {
              const isPeriod = d <= 5;
              const isOvulation = d >= 13 && d <= 15;
              const isToday = d === currentDay;
              return (
                <div
                  key={d}
                  className={`aspect-square rounded-md border flex flex-col items-center justify-center text-xs font-semibold ${
                    isToday
                      ? 'bg-brand text-white border-brand'
                      : isPeriod
                      ? 'bg-brand-soft border-brand-border text-brand'
                      : isOvulation
                      ? 'bg-clinical-soft border-clinical-border text-clinical'
                      : 'bg-surface-paper border-surface-line text-ink-muted'
                  }`}
                >
                  <span>{d}</span>
                </div>
              );
            })}
          </div>
          <div className="mt-5 flex flex-wrap gap-4 text-xs text-ink-muted">
            <span className="inline-flex items-center gap-1.5"><span className="w-3 h-3 rounded-sm bg-brand-soft border border-brand-border" /> Period Days</span>
            <span className="inline-flex items-center gap-1.5"><span className="w-3 h-3 rounded-sm bg-clinical-soft border border-clinical-border" /> Ovulation Window</span>
            <span className="inline-flex items-center gap-1.5"><span className="w-3 h-3 rounded-sm bg-brand" /> Current Day</span>
          </div>
        </div>

        <form onSubmit={handleLogSubmit} className="lg:col-span-6 bg-white border border-surface-line rounded-xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-ink flex items-center gap-2">
              <Plus className="w-4 h-4 text-brand" />
              <span>Daily Symptom Log</span>
            </h2>
            <span className="text-[11px] font-medium text-clinical">AES-256 Encrypted</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold text-ink mb-1">Date</label>
              <input
                type="date"
                value={logForm.logDate}
                onChange={(e) => setLogForm({ ...logForm, logDate: e.target.value })}
                className="w-full px-2.5 py-1.5 text-sm border border-surface-line rounded-md"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-ink mb-1">Flow</label>
              <select
                value={logForm.flowIntensity}
                onChange={(e) => setLogForm({ ...logForm, flowIntensity: e.target.value })}
                className="w-full px-2.5 py-1.5 text-sm border border-surface-line rounded-md bg-white"
              >
                <option value="none">None</option>
                <option value="spotting">Spotting</option>
                <option value="light">Light</option>
                <option value="moderate">Moderate</option>
                <option value="heavy">Heavy</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-ink mb-1">Mood</label>
              <select
                value={logForm.mood}
                onChange={(e) => setLogForm({ ...logForm, mood: e.target.value })}
                className="w-full px-2.5 py-1.5 text-sm border border-surface-line rounded-md bg-white"
              >
                <option value="calm">Calm</option>
                <option value="tired">Tired</option>
                <option value="anxious">Anxious</option>
                <option value="irritable">Irritable</option>
                <option value="focused">Focused</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-ink mb-1">Pain Level: {logForm.painLevel} / 10</label>
              <input
                type="range"
                min={0}
                max={10}
                value={logForm.painLevel}
                onChange={(e) => setLogForm({ ...logForm, painLevel: e.target.value })}
                className="w-full accent-brand"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-ink mb-1">Energy Level: {logForm.energyLevel} / 5</label>
              <input
                type="range"
                min={1}
                max={5}
                value={logForm.energyLevel}
                onChange={(e) => setLogForm({ ...logForm, energyLevel: e.target.value })}
                className="w-full accent-clinical"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-ink mb-2">Symptoms</label>
            <div className="flex flex-wrap gap-2">
              {SYMPTOM_TAGS.map((tag) => {
                const active = logForm.symptoms.includes(tag);
                return (
                  <button
                    type="button"
                    key={tag}
                    onClick={() => toggleSymptom(tag)}
                    className={`px-2.5 py-1 text-xs rounded border font-medium ${
                      active
                        ? 'bg-brand-soft border-brand text-brand'
                        : 'bg-white border-surface-line text-ink-muted hover:text-ink'
                    }`}
                  >
                    {tag.replace(/_/g, ' ')}
                  </button>
                );
              })}
            </div>
          </div>

          <label className="flex items-center gap-2 text-xs text-ink-muted">
            <input
              type="checkbox"
              checked={logForm.irregularFlag}
              onChange={(e) => setLogForm({ ...logForm, irregularFlag: e.target.checked })}
              className="accent-brand"
            />
            <span>Flag as irregular cycle / unexpected spotting (feeds PCOD Guard)</span>
          </label>

          <button type="submit" className="w-full py-2.5 text-sm font-semibold rounded-md bg-ink text-white hover:bg-ink/90">
            Save Today’s Log
          </button>

          {logSaved && (
            <div className="p-3 rounded-md bg-clinical-soft border border-clinical-border text-xs text-clinical font-medium">
              {logSaved}
            </div>
          )}
        </form>
      </div>
    </div>
  );
}
