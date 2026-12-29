/**
 * Original custom SVG wordmark for "Nari Vita".
 * Clean rounded-sans lettering paired with a single-line heart/care motif.
 */
export default function Logo({ compact = false, onDark = false }) {
  const inkColor = onDark ? '#FFFFFF' : '#14191F';
  const accentColor = onDark ? '#F3A8B2' : '#B53D4D';
  const subColor = onDark ? '#CBD5E1' : '#525C68';

  return (
    <div className="inline-flex items-center gap-2.5 select-none" aria-label="Nari Vita — Period Care First">
      <svg
        width={compact ? 28 : 34}
        height={compact ? 28 : 34}
        viewBox="0 0 40 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="shrink-0"
        aria-hidden="true"
      >
        <rect
          x="1"
          y="1"
          width="38"
          height="38"
          rx="10"
          fill={onDark ? 'rgba(255,255,255,0.12)' : '#FBF1F2'}
          stroke={onDark ? 'rgba(255,255,255,0.28)' : '#E9C6CB'}
          strokeWidth="1.2"
        />
        {/* Single-line open care-heart + gentle crescent pulse */}
        <path
          d="M20 29.5C20 29.5 10.2 23.4 10.2 16.5C10.2 13.3 12.7 11 15.6 11C17.6 11 19.2 12.1 20 13.6C20.8 12.1 22.4 11 24.4 11C27.3 11 29.8 13.3 29.8 16.5C29.8 20.6 25.9 24.6 22.4 27.5"
          stroke={accentColor}
          strokeWidth="2.1"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M15.8 19.2C17.2 21.1 18.6 22 20 22C21.4 22 22.8 21.1 24.2 19.2"
          stroke={inkColor}
          strokeWidth="1.8"
          strokeLinecap="round"
        />
      </svg>

      <div className="flex flex-col leading-none">
        <span
          className="font-bold tracking-tight"
          style={{
            color: inkColor,
            fontSize: compact ? '17px' : '20px',
            letterSpacing: '-0.025em',
          }}
        >
          Nari <span style={{ color: accentColor }}>Vita</span>
        </span>
        {!compact && (
          <span
            className="text-[10px] font-medium uppercase tracking-[0.14em] mt-0.5"
            style={{ color: subColor }}
          >
            Period Care First
          </span>
        )}
      </div>
    </div>
  );
}
