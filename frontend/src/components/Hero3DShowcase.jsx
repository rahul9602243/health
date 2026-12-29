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
    position: 'sm:-left-4 sm:top-6',
    accent: 'text-brand bg-brand-soft border-brand-border',
  },
  {
    id: 'gym',
    title: 'Period-Day Gym',
    metric: '11 AM – 3 PM Slots',
    note: 'Women-only studios & at-home guides',
    icon: Activity,
    to: '/gym',
    position: 'sm:-right-4 sm:top-8',
    accent: 'text-clinical bg-clinical-soft border-clinical-border',
  },
  {
    id: 'sos',
    title: 'Emergency SOS',
    metric: '0.8 km · Open 24/7',
    note: 'Verified Jaipur pharmacy map & dispatch',
    icon: MapPin,
    to: '/sos',
    position: 'sm:-left-2 sm:bottom-6',
    accent: 'text-brand bg-brand-soft border-brand-border',
  },
  {
    id: 'pcod',
    title: 'AI Care & PCOD Guard',
    metric: 'Hindi + English',
    note: 'Voice care & cycle irregularity alerts',
    icon: ShieldCheck,
    to: '/pcod',
    position: 'sm:-right-2 sm:bottom-6',
    accent: 'text-clinical bg-clinical-soft border-clinical-border',
  },
];

export default function Hero3DShowcase() {
  const [tilt, setTilt] = useState({ rx: 3, ry: -5 });

  const handleMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({
      rx: Number((-y * 10).toFixed(2)),
      ry: Number((x * 12).toFixed(2)),
    });
  };

  const resetTilt = () => setTilt({ rx: 3, ry: -5 });

  return (
    <div
      className="scene-3d relative w-full min-h-[380px] sm:min-h-[430px] flex items-center justify-center py-6 px-2"
      onMouseMove={handleMove}
      onMouseLeave={resetTilt}
    >
      {/* Subtle architectural grid backdrop */}
      <div
        aria-hidden="true"
        className="absolute inset-0 rounded-xl border border-surface-line bg-white"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(20,25,31,0.035) 1px, transparent 1px), linear-gradient(to bottom, rgba(20,25,31,0.035) 1px, transparent 1px)',
          backgroundSize: '28px 28px',
        }}
      />

      <div
        className="preserve-3d relative w-full max-w-xl transition-transform duration-200 ease-out"
        style={{
          transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
        }}
      >
        {/* Central layered showcase plate */}
        <div className="relative mx-auto w-full max-w-[340px] rounded-xl bg-white border border-ink/15 shadow-[0_24px_50px_-18px_rgba(20,25,31,0.18)] p-6 sm:p-7 text-center depth-layer-1">
          <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded border border-clinical-border bg-clinical-soft text-clinical text-[11px] font-semibold uppercase tracking-wider mb-4">
            Jaipur Care Network
          </div>

          <div className="mx-auto w-12 h-12 rounded-lg bg-brand-soft border border-brand-border flex items-center justify-center mb-4 depth-layer-2">
            <svg width="26" height="26" viewBox="0 0 40 40" fill="none" aria-hidden="true">
              <path
                d="M20 29.5C20 29.5 10.2 23.4 10.2 16.5C10.2 13.3 12.7 11 15.6 11C17.6 11 19.2 12.1 20 13.6C20.8 12.1 22.4 11 24.4 11C27.3 11 29.8 13.3 29.8 16.5C29.8 20.6 25.9 24.6 22.4 27.5"
                stroke="#B53D4D"
                strokeWidth="2.4"
                strokeLinecap="round"
              />
              <path
                d="M15.8 19.2C17.2 21.1 18.6 22 20 22C21.4 22 22.8 21.1 24.2 19.2"
                stroke="#14191F"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </svg>
          </div>

          <h2 className="text-2xl sm:text-[26px] font-bold tracking-tight text-ink leading-tight">
            Nari Vita
          </h2>
          <p className="text-sm font-semibold text-brand tracking-wide uppercase mt-1">
            Period Care First
          </p>
          <p className="text-xs text-ink-muted mt-3 leading-relaxed">
            Move your cursor to explore our four connected pillars—from daily cycle rhythm to emergency pharmacy dispatch.
          </p>

          <div className="mt-5 pt-4 border-t border-dashed border-surface-line flex items-center justify-between text-[11px] text-ink-muted font-medium">
            <span>AES-256 Encrypted</span>
            <span className="text-clinical font-semibold">Live in Jaipur</span>
          </div>
        </div>

        {/* Four orbiting 3D pillar cards */}
        <div className="mt-5 sm:mt-0 grid grid-cols-1 sm:grid-cols-2 gap-3 sm:block">
          {PILLARS.map((p) => {
            const Icon = p.icon;
            return (
              <Link
                key={p.id}
                to={p.to}
                className={`group sm:absolute ${p.position} sm:w-[196px] flex flex-col gap-1.5 rounded-lg bg-white/95 backdrop-blur border border-surface-line hover:border-ink/30 shadow-[0_12px_28px_-12px_rgba(20,25,31,0.16)] p-3 transition-all hover:-translate-y-0.5 depth-layer-3`}
              >
                <div className="flex items-center gap-2">
                  <span className={`w-6 h-6 rounded border flex items-center justify-center shrink-0 ${p.accent}`}>
                    <Icon className="w-3.5 h-3.5" />
                  </span>
                  <span className="text-xs font-bold text-ink leading-tight">{p.title}</span>
                </div>
                <div className="text-[11px] font-semibold text-ink">{p.metric}</div>
                <div className="text-[11px] text-ink-muted leading-snug">{p.note}</div>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}
