import { useMemo, useState } from 'react';
import { MapPin, Star, Clock, ExternalLink, Search, AlertCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const DOCTOR_DIRECTORY = [
  {
    id: 'doc-1',
    city: 'Jaipur',
    name: 'Dr. Anjali Bhandari',
    degree: 'MBBS, MS (OB-GYN)',
    clinic: 'Bhandari Women’s Care Clinic',
    locality: 'Malviya Nagar',
    timings: 'Mon–Sat · 10:00 AM – 2:00 PM, 5:30 – 8:00 PM',
    rating: 4.9,
    tier: 'top',
    focus: ['PCOD/PCOS', 'Irregular Cycles', 'Hormonal Health'],
  },
  {
    id: 'doc-2',
    city: 'Jaipur',
    name: 'Dr. Rekha Khandelwal',
    degree: 'MBBS, MD (Gynaecology)',
    clinic: 'C-Scheme Maternity & Fertility Centre',
    locality: 'C-Scheme',
    timings: 'Mon–Sat · 9:30 AM – 1:30 PM',
    rating: 4.8,
    tier: 'top',
    focus: ['PCOS Management', 'Pain Relief', 'Preventive Care'],
  },
  {
    id: 'doc-3',
    city: 'Jaipur',
    name: 'Dr. Sunita Meena',
    degree: 'MBBS, DGO, FICOG',
    clinic: 'Vaishali Women’s Health Hub',
    locality: 'Vaishali Nagar',
    timings: 'Mon–Sat · 11:00 AM – 4:00 PM',
    rating: 4.6,
    tier: 'good',
    focus: ['Adolescent Care', 'PCOD/PCOS', 'Heavy Bleeding'],
  },
  {
    id: 'doc-4',
    city: 'Jaipur',
    name: 'Dr. Pooja Agarwal',
    degree: 'MBBS, MS (OB-GYN)',
    clinic: 'Tonk Road Care Clinic',
    locality: 'Tonk Road',
    timings: 'Tue–Sun · 5:00 PM – 8:30 PM',
    rating: 4.4,
    tier: 'good',
    focus: ['Cycle Tracking', 'Nutrition Guidance', 'PCOD'],
  },
  {
    id: 'doc-5',
    city: 'Jaipur',
    name: 'Dr. Vandana Jain',
    degree: 'MBBS, DGO',
    clinic: 'Mansarovar Gynae Consultation',
    locality: 'Mansarovar',
    timings: 'Mon–Sat · 10:00 AM – 1:00 PM',
    rating: 4.2,
    tier: 'decent',
    focus: ['General Gynaecology', 'Period Cramps', 'Follow-Up Care'],
  },
  {
    id: 'doc-6',
    city: 'Jaipur',
    name: 'Dr. Seema Sharma',
    degree: 'MBBS, MS (OB-GYN)',
    clinic: 'Raja Park Women’s Clinic',
    locality: 'Raja Park',
    timings: 'Mon–Fri · 4:30 PM – 7:30 PM',
    rating: 4.1,
    tier: 'decent',
    focus: ['Irregular Cycles', 'Menstrual Education'],
  },
];

const TIER_TABS = [
  { id: 'all', label: 'All Tiers' },
  { id: 'top', label: 'Top Rated (4.7+)' },
  { id: 'good', label: 'Good (4.3–4.6)' },
  { id: 'decent', label: 'Decent (4.0–4.2)' },
];

export default function DoctorsPage() {
  const { city } = useAuth();
  const [tier, setTier] = useState('all');
  const [search, setSearch] = useState('');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return DOCTOR_DIRECTORY
      .filter((d) => (tier === 'all' ? true : d.tier === tier))
      .filter((d) => {
        if (!q) return true;
        return (
          d.name.toLowerCase().includes(q) ||
          d.locality.toLowerCase().includes(q) ||
          d.clinic.toLowerCase().includes(q) ||
          d.focus.some((f) => f.toLowerCase().includes(q))
        );
      })
      .sort((a, b) => b.rating - a.rating);
  }, [tier, search]);

  const liveSearchUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    `best gynecologist PCOD PCOS specialist in ${city}`
  )}`;

  const tierBadge = (t) => {
    if (t === 'top') return 'bg-clinical-soft border-clinical-border text-clinical dark:bg-teal-950 dark:border-teal-700 dark:text-teal-300';
    if (t === 'good') return 'bg-amber-50 border-amber-200 text-amber-800 dark:bg-amber-950/60 dark:border-amber-700 dark:text-amber-300';
    return 'bg-surface-paper border-surface-line text-ink-muted dark:bg-slate-800 dark:border-slate-700 dark:text-slate-300';
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-clinical dark:text-teal-400">
            Regional Specialist Finder
          </p>
          <h1 className="text-3xl font-bold tracking-tight text-ink dark:text-white mt-1">
            Gynaecologists &amp; PCOD/PCOS Specialists in {city}
          </h1>
          <p className="text-sm text-ink-muted dark:text-slate-300 mt-1">
            Browse sample directory tiers sorted from Top Rated to Decent, then verify live reviews directly on Google Maps.
          </p>
        </div>

        <a
          href={liveSearchUrl}
          target="_blank"
          rel="noreferrer"
          className="shrink-0 inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold rounded-md bg-brand text-white hover:bg-brand-dark transition-colors"
        >
          <MapPin className="w-4 h-4" />
          <span>Search Live Doctors in {city}</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </a>
      </div>

      {/* Honest Verification Notice */}
      <div className="p-4 rounded-xl bg-white/90 dark:bg-[#161E28] border border-surface-line dark:border-slate-700 flex items-start gap-3 text-xs text-ink-muted dark:text-slate-300">
        <AlertCircle className="w-4 h-4 text-clinical dark:text-teal-400 shrink-0 mt-0.5" />
        <span>
          Ratings below are sample directory tiers for preview. Always click <strong>Verify Live Rating</strong> on Google Maps to check real patient reviews, current consultation fees, and clinic availability before visiting.
        </span>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex flex-wrap gap-2">
          {TIER_TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTier(t.id)}
              className={`px-3.5 py-2 text-xs sm:text-sm font-semibold rounded-md border transition-colors ${
                tier === t.id
                  ? 'bg-ink text-white border-ink dark:bg-white dark:text-ink'
                  : 'bg-white dark:bg-[#161E28] border-surface-line dark:border-slate-700 text-ink-muted dark:text-slate-300 hover:border-ink/40'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="relative w-full lg:w-72">
          <Search className="w-4 h-4 text-ink-subtle absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search locality, clinic, or focus..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-3 py-2 text-sm bg-white dark:bg-[#161E28] border border-surface-line dark:border-slate-700 rounded-md text-ink dark:text-white focus:outline-none focus:border-ink dark:focus:border-slate-400"
          />
        </div>
      </div>

      {/* Doctor Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filtered.map((doc) => {
          const mapsVerifyUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
            `${doc.name} ${doc.clinic} ${doc.locality} ${city}`
          )}`;
          return (
            <article
              key={doc.id}
              className="bg-white dark:bg-[#161E28] border border-surface-line dark:border-slate-700 rounded-xl p-5 flex flex-col justify-between transition-colors"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span className={`text-[11px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded border ${tierBadge(doc.tier)}`}>
                    {doc.tier === 'top' ? 'Top Rated' : doc.tier === 'good' ? 'Good' : 'Decent'}
                  </span>
                  <span className="inline-flex items-center gap-1 text-sm font-bold text-ink dark:text-white">
                    <Star className="w-4 h-4 fill-amber-500 text-amber-500" />
                    <span>{doc.rating.toFixed(1)}</span>
                  </span>
                </div>

                <h2 className="text-lg font-bold text-ink dark:text-white">{doc.name}</h2>
                <p className="text-xs font-medium text-clinical dark:text-teal-400 mt-0.5">{doc.degree}</p>
                <p className="text-sm text-ink-muted dark:text-slate-300 mt-2">{doc.clinic}</p>

                <div className="mt-3 space-y-1.5 text-xs text-ink-muted dark:text-slate-400">
                  <div className="flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-brand shrink-0" />
                    <span>{doc.locality}, {city}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 shrink-0" />
                    <span>{doc.timings}</span>
                  </div>
                </div>

                <div className="flex flex-wrap gap-1.5 mt-4">
                  {doc.focus.map((tag) => (
                    <span
                      key={tag}
                      className="text-[11px] font-medium px-2 py-0.5 rounded bg-surface-paper dark:bg-slate-800 border border-surface-line dark:border-slate-700 text-ink-muted dark:text-slate-300"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>

              <a
                href={mapsVerifyUrl}
                target="_blank"
                rel="noreferrer"
                className="mt-5 w-full inline-flex items-center justify-center gap-1.5 py-2 text-xs font-semibold rounded-md border border-surface-line dark:border-slate-700 text-ink dark:text-white hover:bg-surface-paper dark:hover:bg-slate-800 transition-colors"
              >
                <span>Verify Live Rating on Google Maps</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </article>
          );
        })}
      </div>

      {filtered.length === 0 && (
        <div className="p-8 text-center text-sm text-ink-muted dark:text-slate-400 bg-white dark:bg-[#161E28] border border-surface-line dark:border-slate-700 rounded-xl">
          No matching entries in the sample directory. Use <strong>Search Live Doctors in {city}</strong> above to view real local results on Google Maps.
        </div>
      )}
    </div>
  );
}
