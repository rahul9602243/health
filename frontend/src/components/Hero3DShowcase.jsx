import { useState } from 'react';
import { Activity, CalendarHeart, MapPin, ShieldCheck } from 'lucide-react';
import { Link } from 'react-router-dom';

const PILLARS = [
  {
    id: 'cycle',
    title: 'Her Cycle',
    metric: 'Day 2 · Period Phase',
    note: 'Iron-rich meal & 20m gentle stretch',
    icon: CalendarHeart,
    to: '/dashboard',
    position: 'sm:-left-4 sm:top-4',
    accent: 'text-brand bg-brand-soft border-brand-border dark:bg-brand/20 dark:text-[#F3A8B2] dark:border-brand/40',
  },
  {
    id: 'gym',
    title: 'Period-Day Gym',
    metric: '11 AM – 3 PM Slots',
    note: 'Women-only studios & at-home guides',
    icon: Activity,
    to: '/gym',
    position: 'sm:-right-4 sm:top-6',
    accent: 'text-clinical bg-clinical-soft border-clinical-border dark:bg-teal-950 dark:text-teal-300 dark:border-teal-800',
  },
  {
    id: 'sos',
    title: 'Emergency SOS',
    metric: '0.8 km · Open 24/7',
    note: 'Verified Jaipur pharmacy map & dispatch',
    icon: MapPin,
    to: '/sos',
    position: 'sm:-left-2 sm:bottom-4',
    accent: 'text-brand bg-brand-soft border-brand-border dark:bg-brand/20 dark:text-[#F3A8B2] dark:border-brand/40',
  },
  {
    id: 'pcod',
    title: 'AI Care & PCOD Guard',
    metric: 'Hindi + English',
    note: 'Voice care & cycle irregularity alerts',
    icon: ShieldCheck,
    to: '/pcod',
    position: 'sm:-right-2 sm:bottom-4',
    accent: 'text-clinical bg-clinical-soft border-clinical-border dark:bg-teal-950 dark:text-teal-300 dark:border-teal-800',
  },
];

export default function Hero3DShowcase() {
  const [tilt, setTilt] = useState({ rx: 4, ry: -6, gx: 50, gy: 40 });

  const handleMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    setTilt({
      rx: Number((-(py - 0.5) * 14).toFixed(2)),
      ry: Number(((px - 0.5) * 16).toFixed(2)),
      gx: Math.round(px * 100),
      gy: Math.round(py * 100),
    });
  };

  const resetTilt = () => setTilt({ rx: 4, ry: -6, gx: 50, gy: 40 });

  return (
    <div
      className="scene-3d relative w-full min-h-[410px] sm:min-h-[460px] flex items-center justify-center py-8 px-3 rounded-2xl border border-surface-line dark:border-slate-800 overflow-hidden bg-white/75 dark:bg-[#131922]/90 shadow-[0_20px_60px_-28px_rgba(20,25,31,0.18)]"
      onMouseMove={handleMove}
      onMouseLeave={resetTilt}
    >
      {/* Dynamic cursor-tracked soft ambient glare */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-opacity duration-300"
        style={{
          background: `radial-gradient(circle 280px at ${tilt.gx}% ${tilt.gy}%, rgba(181,61,77,0.10), transparent 70%)`,
        }}
      />

      {/* Architectural perspective grid */}
      <div
        aria-hidden="true"
        className="absolute inset-0 opacity-60 dark:opacity-30"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(19,106,99,0.08) 1px, transparent 1px), linear-gradient(to bottom, rgba(19,106,99,0.08) 1px, transparent 1px)',
          backgroundSize: '30px 30px',
        }}
      />

      {/* Subtle orbiting ring behind centerpiece */}
      <div
        aria-hidden="true"
        className="orbit-ring absolute w-[320px] h-[320px] sm:w-[390px] sm:h-[390px] rounded-full border border-dashed border-brand/25 dark:border-brand/40 pointer-events-none"
      />
      <div
        aria-hidden="true"
        className="absolute w-[250px] h-[250px] sm:w-[310px] sm:h-[310px] rounded-full border border-clinical/15 dark:border-teal-500/20 pointer-events-none"
      />

      <div
        className="preserve-3d relative w-full max-w-xl transition-transform duration-150 ease-out"
        style={{
          transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
        }}
      >
        {/* Central elevated 3D brand plate */}
        <div className="relative mx-auto w-full max-w-[340px] rounded-2xl bg-white/95 dark:bg-[#161E28]/95 backdrop-blur border border-ink/10 dark:border-slate-700 shadow-[0_32px_60px_-20px_rgba(20,25,31,0.28)] p-6 sm:p-7 text-center depth-layer-1">
          <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded border border-clinical-border dark:border-teal-700 bg-clinical-soft dark:bg-teal-950/80 text-clinical dark:text-teal-300 text-[11px] font-semibold uppercase tracking-wider mb-4">
            <span className="w-1.5 h-1.5 rounded-full bg-clinical dark:bg-teal-400" />
            Jaipur Care Network
          </div>

          <div className="mx-auto w-14 h-14 rounded-xl bg-brand-soft dark:bg-brand/20 border border-brand-border dark:border-brand/40 flex items-center justify-center mb-4 depth-layer-2 shadow-lg">
            <svg width="28" height="28" viewBox="0 0 40 40" fill="none" aria-hidden="true">
              <path
                d="M20 29.5C20 29.5 10.2 23.4 10.2 16.5C10.2 13.3 12.7 11 15.6 11C17.6 11 19.2 12.1 20 13.6C20.8 12.1 22.4 11 24.4 11C27.3 11 29.8 13.3 29.8 16.5C29.8 20.6 25.9 24.6 22.4 27.5"
                stroke="#B53D4D"
                strokeWidth="2.5"
                strokeLinecap="round"
              />
              <path
                d="M15.8 19.2C17.2 21.1 18.6 22 20 22C21.4 22 22.8 21.1 24.2 19.2"
                stroke="currentColor"
                className="text-ink dark:text-white"
                strokeWidth="2.1"
                strokeLinecap="round"
              />
            </svg>
          </div>

          <h2 className="text-2xl sm:text-[28px] font-bold tracking-tight text-ink dark:text-white leading-tight">
            Nari Vita
          </h2>
          <p className="text-sm font-semibold text-brand dark:text-[#F3A8B2] tracking-wider uppercase mt-1">
            Period Care First
          </p>
          <p className="text-xs text-ink-muted dark:text-slate-300 mt-3 leading-relaxed">
            Tilt and explore our four connected pillars—phase tracking, quiet gyms, 24/7 SOS, and bilingual care.
          </p>

          <div className="mt-5 pt-4 border-t border-dashed border-surface-line dark:border-slate-700 flex items-center justify-between text-[11px] text-ink-muted dark:text-slate-400 font-medium">
            <span>AES-256 Encrypted</span>
            <span className="text-clinical dark:text-teal-400 font-semibold">Live in Jaipur</span>
          </div>
        </div>

        {/* Four floating orbiting 3D cards */}
        <div className="mt-5 sm:mt-0 grid grid-cols-1 sm:grid-cols-2 gap-3 sm:block">
          {PILLARS.map((p) => {
            const Icon = p.icon;
            return (
              <Link
                key={p.id}
                to={p.to}
                className={`group sm:absolute ${p.position} sm:w-[200px] flex flex-col gap-1.5 rounded-xl bg-white/95 dark:bg-[#19222E]/95 backdrop-blur border border-surface-line dark:border-slate-700 hover:border-brand/50 dark:hover:border-brand/60 shadow-[0_18px_36px_-14px_rgba(20,25,31,0.22)] p-3.5 transition-all float-3d`}
              >
                <div className="flex items-center gap-2">
                  <span className={`w-6 h-6 rounded border flex items-center justify-center shrink-0 ${p.accent}`}>
                    <Icon className="w-3.5 h-3.5" />
                  </span>
                  <span className="text-xs font-bold text-ink dark:text-white leading-tight">{p.title}</span>
                </div>
                <div className="text-[11px] font-semibold text-ink dark:text-slate-100">{p.metric}</div>
                <div className="text-[11px] text-ink-muted dark:text-slate-400 leading-snug">{p.note}</div>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}
