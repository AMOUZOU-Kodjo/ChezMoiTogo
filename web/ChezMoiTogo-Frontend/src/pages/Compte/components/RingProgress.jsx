// src/pages/Compte/components/RingProgress.jsx

export const RingProgress = ({ pct }) => {
  const r = 30;
  const circ = 2 * Math.PI * r;

  return (
    <svg width="72" height="72" className="absolute -inset-2 -rotate-90">
      <circle cx="36" cy="36" r={r} fill="none" stroke="#E5E7EB" strokeWidth="3" />
      <circle
        cx="36"
        cy="36"
        r={r}
        fill="none"
        stroke="url(#ringG)"
        strokeWidth="3"
        strokeLinecap="round"
        strokeDasharray={circ}
        strokeDashoffset={circ - (circ * pct) / 100}
        style={{ transition: 'stroke-dashoffset 1s cubic-bezier(.22,.61,.36,1)' }}
      />
      <defs>
        <linearGradient id="ringG" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#1A6B4A" />
          <stop offset="100%" stopColor="#2E9E6B" />
        </linearGradient>
      </defs>
    </svg>
  );
};