import { useState } from 'react';
import { Link } from 'react-router-dom';

const INDICATORS = [
  {
    id: 'cycles',
    label: 'Irregular Cycles',
    detail: 'Cycles consistently longer than 35 days or fewer than 8 periods a year indicate ovulation irregularity worth evaluating.',
    action: 'Flagged automatically inside PCOD/PCOS Guard when 2+ irregular cycles are logged.',
    side: 'left',
  },
  {
    id: 'acne',
    label: 'Persistent Acne & Oiliness',
    detail: 'Deep jawline or chin breakouts linked with cycle shifts can reflect elevated androgen activity.',
    action: 'Log flare-ups alongside cycle day to separate normal PMS skin changes from recurring patterns.',
    side: 'left',
  },
  {
    id: 'fatigue',
    label: 'Fatigue & Sugar Cravings',
    detail: 'Afternoon energy crashes and persistent cravings often correlate with insulin resistance.',
    action: 'Pairs with our low-GI Indian diet plan featuring jowar/bajra, dal, and spearmint tea.',
    side: 'left',
  },
  {
    id: 'hair',
    label: 'Hair Thinning / Fall',
    detail: 'Gradual scalp thinning or excess shedding across multiple cycles can signal hormonal imbalance.',
    action: 'Track severity over 90 days to share a structured log with your gynaecologist.',
    side: 'right',
  },
  {
    id: 'weight',
    label: 'Sudden Weight Fluctuations',
    detail: 'Unexplained mid-section gain despite steady diet and walking can accompany PCOD/PCOS.',
    action: 'Matched with insulin-friendly low-impact resistance circuits 4 times weekly.',
    side: 'right',
  },
  {
    id: 'flow',
    label: 'Heavy or Missed Flow',
    detail: 'Abrupt spotting between periods or soaking through protection hourly warrants prompt review.',
    action: 'Triggers a clear gynaecologist consult nudge inside your assessment snapshot.',
    side: 'right',
  },
];

export default function PcodGuardDiagram() {
  const [selected, setSelected] = useState(INDICATORS[0]);

  const leftItems = INDICATORS.filter((i) => i.side === 'left');
  const rightItems = INDICATORS.filter((i) => i.side === 'right');

  return (
    <div className="bg-white border border-surface-line rounded-xl p-6 sm:p-8 lg:p-10">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        {/* Left indicators */}
        <div className="lg:col-span-4 space-y-3">
          {leftItems.map((item) => {
            const active = selected.id === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setSelected(item)}
                className={`w-full text-left px-4 py-3 rounded-lg border transition-colors flex items-center justify-between gap-3 ${
                  active
                    ? 'border-clinical bg-clinical-soft text-ink'
                    : 'border-surface-line hover:border-ink/30 text-ink-muted hover:text-ink'
                }`}
              >
                <span className="text-sm font-semibold">{item.label}</span>
                <span className="hidden lg:block flex-1 border-b border-dotted border-ink/30" />
                <span className={`w-2.5 h-2.5 rounded-full shrink-0 ${active ? 'bg-clinical' : 'bg-surface-line'}`} />
              </button>
            );
          })}
        </div>

        {/* Central minimal clinical silhouette */}
        <div className="lg:col-span-4 flex flex-col items-center justify-center">
          <div className="relative w-52 h-52 rounded-full border border-dashed border-clinical/40 bg-clinical-soft/40 flex items-center justify-center">
            <svg viewBox="0 0 160 180" className="w-36 h-40" fill="none" aria-label="Preventive symptom mapping silhouette">
              <circle cx="80" cy="34" r="18" stroke="#136A63" strokeWidth="1.8" fill="#FFFFFF" />
              <path
                d="M52 108C52 80 62 64 80 64C98 64 108 80 108 108L116 156H44L52 108Z"
                stroke="#136A63"
                strokeWidth="1.8"
                fill="#FFFFFF"
              />
              {/* Subtle indicator rings */}
              <circle cx="80" cy="112" r="14" stroke="#B53D4D" strokeWidth="1.5" strokeDasharray="3 3" />
              <circle cx="80" cy="112" r="4" fill="#B53D4D" />
              <circle cx="80" cy="74" r="3" fill="#136A63" />
              <circle cx="62" cy="96" r="2.5" fill="#136A63" />
              <circle cx="98" cy="96" r="2.5" fill="#136A63" />
            </svg>
          </div>
          <p className="mt-4 text-xs font-semibold uppercase tracking-wider text-clinical">
            Select an indicator to inspect
          </p>
        </div>

        {/* Right indicators */}
        <div className="lg:col-span-4 space-y-3">
          {rightItems.map((item) => {
            const active = selected.id === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setSelected(item)}
                className={`w-full text-left px-4 py-3 rounded-lg border transition-colors flex items-center justify-between gap-3 ${
                  active
                    ? 'border-clinical bg-clinical-soft text-ink'
                    : 'border-surface-line hover:border-ink/30 text-ink-muted hover:text-ink'
                }`}
              >
                <span className={`w-2.5 h-2.5 rounded-full shrink-0 ${active ? 'bg-clinical' : 'bg-surface-line'}`} />
                <span className="hidden lg:block flex-1 border-b border-dotted border-ink/30" />
                <span className="text-sm font-semibold">{item.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Selected indicator detail bar */}
      <div className="mt-8 pt-6 border-t border-dotted border-surface-line flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1 max-w-2xl">
          <div className="text-sm font-bold text-ink">{selected.label}</div>
          <p className="text-sm text-ink-muted leading-relaxed">{selected.detail}</p>
          <p className="text-xs font-medium text-clinical">{selected.action}</p>
        </div>
        <Link
          to="/pcod"
          className="shrink-0 inline-flex items-center justify-center px-4 py-2.5 text-sm font-semibold rounded-md bg-clinical text-white hover:bg-clinical-dark transition-colors"
        >
          Run PCOD Guard Check
        </Link>
      </div>
    </div>
  );
}
