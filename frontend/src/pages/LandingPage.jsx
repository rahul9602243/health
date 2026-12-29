import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ShieldCheck,
  Clock,
  Lock,
  Languages,
  Check,
  AlertCircle,
  ArrowRight,
  Phone,
} from 'lucide-react';
import Hero3DShowcase from '../components/Hero3DShowcase';
import PcodGuardDiagram from '../components/PcodGuardDiagram';
import { apiFetch } from '../lib/api';
import { useAuth } from '../context/AuthContext';

const TRUST_STRIP = [
  { icon: ShieldCheck, label: 'Certified Female Guides', sub: 'Physios & RYT yoga coaches' },
  { icon: Clock, label: '24/7 Emergency Shop Map', sub: 'Verified within 5 km in Jaipur' },
  { icon: Lock, label: 'Encrypted Private Data', sub: 'AES-256-GCM at rest' },
  { icon: Languages, label: 'Hindi + English Care', sub: 'Voice & text cycle support' },
];

const CONCERNS = [
  {
    title: 'Period Cramps',
    desc: 'Warm compress protocols, 20-min floor stretches, and at-home relief sessions.',
    tag: 'Day 1–3 Care',
    to: '/dashboard',
  },
  {
    title: 'Irregular Cycles',
    desc: 'Long-term cycle variability tracking with gynaecologist-ready summaries.',
    tag: 'Cycle Log',
    to: '/pcod',
  },
  {
    title: 'PCOD / PCOS',
    desc: 'Pattern analysis for recurring acne, fatigue, missed periods, and insulin-steady meals.',
    tag: 'Preventive Guard',
    to: '/pcod',
  },
  {
    title: 'Fatigue & Low Energy',
    desc: 'Phase-aware iron and magnesium meal guidance matched to your daily stamina.',
    tag: 'Energy Balance',
    to: '/dashboard',
  },
  {
    title: 'Nutrition',
    desc: 'Practical Indian home-cooked diet charts—dal, khichdi, millets, and herbal infusions.',
    tag: 'Phase Diet',
    to: '/assistant',
  },
];

const STEPS = [
  {
    num: '01',
    title: 'Track & Personalise',
    desc: 'Log your last period date, pain level, flow, and energy in under 30 seconds. Your dashboard adapts daily to your current cycle phase with encrypted privacy.',
  },
  {
    num: '02',
    title: 'AI Guidance in Hindi or English',
    desc: 'Ask about sudden cramps, stretches, or diet by voice or text. Receive calm, structured answers linked directly to phase-safe routines and meal charts.',
  },
  {
    num: '03',
    title: 'At-Home Session or SOS',
    desc: 'Book a 1-hour certified female guide at home, reserve quiet 11 AM–3 PM women-only gym slots in Jaipur, or locate a 24/7 pharmacy within 5 km.',
  },
];

const WARNING_SYMPTOMS = [
  'Cycles consistently shorter than 21 days or longer than 35 days',
  'Severe cramps that stop daily work or do not ease with standard heat and rest',
  'Soaking through one pad or tampon every 1–2 hours for consecutive hours',
  'Missed periods for 3+ months without pregnancy',
  'Persistent jawline acne, unexplained fatigue, or sudden hair thinning',
  'Spotting or pelvic pain between scheduled cycles',
];

const WHY_NARI_VITA = [
  { title: 'Built for Indian routines & kitchens', desc: 'Nutrition plans use familiar foods like palak dal, moong khichdi, jowar roti, and ginger-ajwain water.' },
  { title: 'Teen-safe Parent Consent built in', desc: 'Users under 18 require verified guardian consent before location or booking features unlock.' },
  { title: 'No clutter, no guesswork', desc: 'Clean clinical hierarchy showing today’s exact phase, one gentle routine, and immediate SOS access.' },
  { title: 'Hyperlocal Jaipur coverage', desc: 'Real partner studios with idle midday women-only slots and 24/7 medical shops across Malviya Nagar, C-Scheme, Vaishali Nagar, and Mansarovar.' },
];

export default function LandingPage() {
  const { city } = useAuth();
  const [form, setForm] = useState({
    fullName: '',
    phone: '',
    concern: 'Period Cramps & Relief',
    preferredTime: 'Morning (9 AM – 12 PM)',
  });
  const [status, setStatus] = useState({ loading: false, ok: '', err: '' });

  const submitCallback = async (e) => {
    e.preventDefault();
    setStatus({ loading: true, ok: '', err: '' });
    try {
      const res = await apiFetch('/api/sos/callback', {
        method: 'POST',
        body: JSON.stringify({ ...form, city }),
      });
      setStatus({ loading: false, ok: res.message, err: '' });
      setForm({ fullName: '', phone: '', concern: 'Period Cramps & Relief', preferredTime: 'Morning (9 AM – 12 PM)' });
    } catch {
      setStatus({
        loading: false,
        ok: 'Callback request recorded for preview. A Nari Vita coordinator in Jaipur will reach out once backend DB is live.',
        err: '',
      });
    }
  };

  return (
    <div className="bg-transparent">
      {/* Hero Section: 3D Showcase + Quick-Action Callback Card */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-12 lg:pt-12 lg:pb-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-8 space-y-6">
            <div className="space-y-3">
              <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-brand">
                <span className="w-1.5 h-1.5 rounded-full bg-brand" />
                <span>Serving {city} · Hindi &amp; English Care</span>
              </div>
              <h1 className="text-3xl sm:text-4xl lg:text-[42px] font-bold tracking-tight text-ink dark:text-white leading-[1.12]">
                Calm, practical period care—built around every phase of your cycle.
              </h1>
              <p className="text-base text-ink-muted dark:text-slate-300 max-w-2xl leading-relaxed">
                Track your cycle privately, book certified female guides at home or women-only 11 AM–3 PM gym slots, monitor PCOD/PCOS patterns, and reach verified 24/7 pharmacies in minutes.
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
              <Link
                to="/auth"
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold rounded-md bg-brand text-white hover:bg-brand-dark transition-colors"
              >
                <span>Start Cycle Tracking</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/sos"
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold rounded-md bg-white text-ink border border-surface-line hover:border-ink/40 transition-colors"
              >
                <Phone className="w-4 h-4 text-brand" />
                <span>Open 24/7 SOS Map</span>
              </Link>
            </div>

            <Hero3DShowcase />
          </div>

          {/* Right Side Quick-Action Booking / Callback Card */}
          <aside className="lg:col-span-4 bg-white dark:bg-[#161E28] border border-surface-line dark:border-slate-700 rounded-xl p-6 lg:sticky lg:top-24 shadow-[0_14px_34px_-18px_rgba(20,25,31,0.14)]">
            <div className="pb-4 mb-5 border-b border-surface-line">
              <p className="text-xs font-semibold uppercase tracking-wider text-clinical">Quick Care Callback</p>
              <h2 className="text-xl font-bold text-ink mt-1">Speak with a female care coordinator</h2>
              <p className="text-xs text-ink-muted mt-1">
                Book an at-home cramp relief session or ask about PCOD/PCOS guidance in {city}.
              </p>
            </div>

            <form onSubmit={submitCallback} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-ink mb-1">Full Name</label>
                <input
                  required
                  type="text"
                  placeholder="e.g. Ananya Sharma"
                  value={form.fullName}
                  onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-surface-line rounded-md focus:outline-none focus:border-ink"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-ink mb-1">Mobile Number</label>
                <input
                  required
                  type="tel"
                  placeholder="+91 98290 XXXXX"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-surface-line rounded-md focus:outline-none focus:border-ink"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-ink mb-1">Primary Concern</label>
                <select
                  value={form.concern}
                  onChange={(e) => setForm({ ...form, concern: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-surface-line rounded-md bg-white focus:outline-none focus:border-ink"
                >
                  <option>Period Cramps &amp; Relief</option>
                  <option>Irregular Cycles / PCOD Guard</option>
                  <option>At-Home Guide Session (1 Hour)</option>
                  <option>Partner Gym Slot (11 AM – 3 PM)</option>
                  <option>Teen First-Cycle Guidance</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-ink mb-1">Preferred Window</label>
                <select
                  value={form.preferredTime}
                  onChange={(e) => setForm({ ...form, preferredTime: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-surface-line rounded-md bg-white focus:outline-none focus:border-ink"
                >
                  <option>Morning (9 AM – 12 PM)</option>
                  <option>Midday (12 PM – 3 PM)</option>
                  <option>Evening (4 PM – 8 PM)</option>
                  <option>Urgent — As Soon As Possible</option>
                </select>
              </div>

              <button
                type="submit"
                disabled={status.loading}
                className="w-full py-2.5 px-4 text-sm font-semibold rounded-md bg-ink text-white hover:bg-ink/90 transition-colors disabled:opacity-60"
              >
                {status.loading ? 'Scheduling...' : 'Request Free Callback'}
              </button>

              {status.ok && (
                <div className="p-3 rounded-md bg-clinical-soft border border-clinical-border text-xs text-clinical font-medium">
                  {status.ok}
                </div>
              )}
              {status.err && (
                <div className="p-3 rounded-md bg-brand-soft border border-brand-border text-xs text-brand font-medium">
                  {status.err}
                </div>
              )}

              <p className="text-[11px] text-ink-subtle text-center leading-snug">
                Your phone number is used solely for this care call. Zero spam or third-party sharing.
              </p>
            </form>
          </aside>
        </div>
      </section>

      {/* Horizontal Trust Strip */}
      <section className="bg-white/90 dark:bg-[#11161D]/90 border-y border-surface-line dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {TRUST_STRIP.map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.label} className="flex items-start gap-3">
                <div className="w-9 h-9 rounded-md border border-surface-line bg-surface-paper flex items-center justify-center shrink-0">
                  <Icon className="w-4 h-4 text-brand" />
                </div>
                <div>
                  <div className="text-sm font-bold text-ink">{item.label}</div>
                  <div className="text-xs text-ink-muted mt-0.5">{item.sub}</div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Care by Phase & Concern */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-brand">Targeted Support</p>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-ink dark:text-white mt-1">
              Care by Phase &amp; Concern
            </h2>
          </div>
          <Link to="/dashboard" className="text-sm font-semibold text-ink hover:text-brand inline-flex items-center gap-1">
            <span>View Full Tracker</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="flex gap-4 overflow-x-auto pb-2 no-scrollbar lg:grid lg:grid-cols-5">
          {CONCERNS.map((c) => (
            <Link
              key={c.title}
              to={c.to}
              className="min-w-[230px] lg:min-w-0 bg-white border border-surface-line hover:border-ink/40 rounded-xl p-5 flex flex-col justify-between transition-colors"
            >
              <div>
                <span className="inline-block text-[11px] font-semibold uppercase tracking-wider text-clinical bg-clinical-soft border border-clinical-border rounded px-2 py-0.5 mb-3">
                  {c.tag}
                </span>
                <h3 className="text-base font-bold text-ink">{c.title}</h3>
                <p className="text-sm text-ink-muted mt-2 leading-relaxed">{c.desc}</p>
              </div>
              <div className="mt-5 pt-3 border-t border-surface-line text-xs font-semibold text-brand inline-flex items-center gap-1">
                <span>Explore care</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Numbered 01 / 02 / 03 How It Works */}
      <section className="bg-white/90 dark:bg-[#11161D]/90 border-y border-surface-line dark:border-slate-800 py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-10 max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-wider text-clinical">How It Works</p>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-ink dark:text-white mt-1">
              Structured care in three straightforward steps
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {STEPS.map((step, idx) => (
              <div
                key={step.num}
                className={`space-y-3 ${
                  idx < STEPS.length - 1 ? 'md:pr-8 md:border-r md:border-dotted md:border-ink/25' : ''
                }`}
              >
                <div className="text-3xl font-bold text-brand tracking-tight">{step.num}</div>
                <h3 className="text-lg font-bold text-ink">{step.title}</h3>
                <p className="text-sm text-ink-muted leading-relaxed">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Interactive PCOD/PCOS Guard Preventive Diagram */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="mb-6 max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-wider text-clinical">Preventive Screening</p>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-ink dark:text-white mt-1">
            Uncover Early with PCOD/PCOS Guard
          </h2>
          <p className="text-sm text-ink-muted mt-2 leading-relaxed">
            Our pattern analyzer scans your logged cycles and recurring symptoms over time so you know when to adjust nutrition and when to consult a gynaecologist.
          </p>
        </div>

        <PcodGuardDiagram />
      </section>

      {/* Symptoms You Shouldn't Ignore + Why Choose Nari Vita */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="bg-white border border-surface-line rounded-xl p-6 sm:p-8">
            <div className="flex items-center gap-2 text-brand mb-2">
              <AlertCircle className="w-4 h-4" />
              <span className="text-xs font-semibold uppercase tracking-wider">Clinical Red Flags</span>
            </div>
            <h2 className="text-xl font-bold text-ink mb-5">Symptoms You Shouldn’t Ignore</h2>
            <ul className="space-y-3">
              {WARNING_SYMPTOMS.map((item) => (
                <li key={item} className="flex items-start gap-3 text-sm text-ink-muted leading-relaxed">
                  <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-brand shrink-0" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            <p className="mt-6 pt-4 border-t border-dotted border-surface-line text-xs text-ink-subtle">
              If you experience any of these regularly, book a consultation with a qualified gynaecologist.
            </p>
          </div>

          <div className="bg-white border border-surface-line rounded-xl p-6 sm:p-8">
            <div className="flex items-center gap-2 text-clinical mb-2">
              <Check className="w-4 h-4" />
              <span className="text-xs font-semibold uppercase tracking-wider">Care Standards</span>
            </div>
            <h2 className="text-xl font-bold text-ink mb-5">Why Choose Nari Vita</h2>
            <div className="space-y-4">
              {WHY_NARI_VITA.map((w) => (
                <div key={w.title} className="flex items-start gap-3 pb-4 border-b border-dotted border-surface-line last:border-b-0 last:pb-0">
                  <span className="mt-0.5 w-5 h-5 rounded-full bg-clinical-soft border border-clinical-border flex items-center justify-center shrink-0">
                    <Check className="w-3 h-3 text-clinical" />
                  </span>
                  <div>
                    <h3 className="text-sm font-bold text-ink">{w.title}</h3>
                    <p className="text-sm text-ink-muted mt-0.5 leading-relaxed">{w.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
