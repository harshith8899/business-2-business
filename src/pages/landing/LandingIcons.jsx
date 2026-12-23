// Inline icons for the landing page (Lucide shapes, as in the design files).
// The app draws icons as inline SVG rather than pulling in an icon package.

const PATHS = {
  search: ['m21 21-4.34-4.34', { circle: [11, 11, 8] }],
  plus: ['M5 12h14', 'M12 5v14'],
  message: ['M22 17a2 2 0 0 1-2 2H6.828a2 2 0 0 0-1.414.586l-2.202 2.202A.71.71 0 0 1 2 21.286V5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2z'],
  arrow: ['M5 12h14', 'm12 5 7 7-7 7'],
  cart: [
    'm2.05 2.05 1.099-.028a1 1 0 0 1 1.008.815l2.69 14.347A1 1 0 0 0 7.83 18H18',
    'M4.563 5h16.435a1 1 0 0 1 .981 1.204l-1.026 6.226A2 2 0 0 1 18.962 14H6.25',
    { circle: [18, 20, 2] }, { circle: [8, 20, 2] }
  ],
  cog: [
    'M11 10.27 7 3.34', 'm11 13.73-4 6.93', 'M12 22v-2', 'M12 2v2', 'M14 12h8', 'm17 20.66-1-1.73',
    'm17 3.34-1 1.73', 'M2 12h2', 'm20.66 17-1.73-1', 'm20.66 7-1.73 1', 'm3.34 17 1.73-1', 'm3.34 7 1.73 1',
    { circle: [12, 12, 2] }, { circle: [12, 12, 8] }
  ],
  wrench: ['M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.106-3.105c.32-.322.863-.22.983.218a6 6 0 0 1-8.259 7.057l-7.91 7.91a1 1 0 0 1-2.999-3l7.91-7.91a6 6 0 0 1 7.057-8.259c.438.12.54.662.219.984z'],
  users: ['M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2', 'M16 3.128a4 4 0 0 1 0 7.744', 'M22 21v-2a4 4 0 0 0-3-3.87', { circle: [9, 7, 4] }],
  truck: ['M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2', 'M15 18H9', 'M19 18h2a1 1 0 0 0 1-1v-3.65a1 1 0 0 0-.22-.624l-3.48-4.35A1 1 0 0 0 17.52 8H14', { circle: [17, 18, 2] }, { circle: [7, 18, 2] }],
  forklift: ['M12 12H5a2 2 0 0 0-2 2v5', 'M15 19h7', 'M16 19V2', 'M6 12V7a2 2 0 0 1 2-2h2.172a2 2 0 0 1 1.414.586l3.828 3.828A2 2 0 0 1 16 10.828', 'M7 19h4', { circle: [13, 19, 2] }, { circle: [5, 19, 2] }],
  hardhat: ['M10 10V5a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1v5', 'M14 6a6 6 0 0 1 6 6v3', 'M4 15v-3a6 6 0 0 1 6-6', { rect: [2, 15, 20, 4, 1] }],
  pin: ['M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0', { circle: [12, 10, 3] }],
  chevronDown: ['m6 9 6 6 6-6'],
  check: ['M20 6 9 17l-5-5'],
  x: ['M18 6 6 18', 'm6 6 12 12']
}

export function Icon({ name, size = 22, className = '' }) {
  const parts = PATHS[name] || []
  return (
    <svg
      className={`lp-icon ${className}`}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {parts.map((part, i) => {
        if (typeof part === 'string') return <path key={i} d={part} />
        if (part.circle) {
          const [cx, cy, r] = part.circle
          return <circle key={i} cx={cx} cy={cy} r={r} />
        }
        const [x, y, width, height, rx] = part.rect
        return <rect key={i} x={x} y={y} width={width} height={height} rx={rx} />
      })}
    </svg>
  )
}

// Decorative hero illustration: a skyline, a CNC machine and a truck.
export function HeroIllustration() {
  return (
    <svg className="lp-hero__art" viewBox="0 0 390 220" aria-hidden="true">
      <path d="M0 120l52-30v30l52-30v30l52-30v30h40V60h18v60h38l52-30v30l52-30v30h34v100H0z" fill="#1A2657" />
      {[20, 50, 80, 270, 300, 330].map(x => (
        <rect key={x} x={x} y="140" width="18" height="12" rx="2" fill="#FFB02055" />
      ))}
      <circle cx="352" cy="22" r="12" fill="#FFB020" />
      <rect x="0" y="204" width="390" height="16" fill="#26356E" />
      <g transform="translate(6 82)">
        <ellipse cx="100" cy="118" rx="88" ry="7" fill="#0B1330" opacity=".16" />
        <rect x="22" y="34" width="156" height="78" rx="10" fill="#FFFFFF" />
        <rect x="22" y="88" width="156" height="24" fill="#C7D2EE" />
        <rect x="22" y="100" width="156" height="12" rx="4" fill="#1E3A8A" />
        <rect x="34" y="44" width="88" height="46" rx="6" fill="#0B1330" />
        <rect x="40" y="50" width="76" height="34" rx="3" fill="#31457F" />
        <circle cx="56" cy="67" r="13" fill="#C7D2EE" />
        <circle cx="56" cy="67" r="5" fill="#44558F" />
        <rect x="68" y="63" width="28" height="8" rx="2" fill="#FFFFFF" />
        <path d="M96 61l12 6-12 6z" fill="#FFB020" />
        <path d="M44 80L74 52h10L54 80z" fill="#FFFFFF22" />
        <rect x="132" y="42" width="36" height="52" rx="6" fill="#1E3A8A" />
        <rect x="138" y="48" width="24" height="16" rx="2" fill="#8FE3C8" />
        <circle cx="142" cy="73" r="3" fill="#FFFFFF" />
        <circle cx="151" cy="73" r="3" fill="#FFFFFF" />
        <circle cx="160" cy="73" r="3" fill="#FFB020" />
        <rect x="138" y="81" width="24" height="5" rx="2" fill="#44558F" />
        <rect x="150" y="22" width="6" height="14" fill="#44558F" />
        <rect x="146" y="16" width="14" height="8" rx="4" fill="#FFB020" />
        <rect x="32" y="112" width="14" height="6" rx="2" fill="#0B1330" />
        <rect x="154" y="112" width="14" height="6" rx="2" fill="#0B1330" />
      </g>
      <g transform="translate(196 100) scale(.92)">
        <ellipse cx="100" cy="118" rx="88" ry="7" fill="#0B1330" opacity=".16" />
        <rect x="20" y="42" width="104" height="56" rx="6" fill="#FFFFFF" />
        <rect x="32" y="52" width="34" height="36" rx="3" fill="#FFB020" />
        <rect x="70" y="62" width="40" height="26" rx="3" fill="#1E3A8A" />
        <path d="M128 56h30l20 24v26h-50z" fill="#1E3A8A" />
        <path d="M136 64h18l13 16h-31z" fill="#BFE6F5" />
        <rect x="18" y="96" width="162" height="10" rx="3" fill="#0B1330" />
        {[46, 150].map(cx => (
          <g key={cx}>
            <circle cx={cx} cy="108" r="14" fill="#C7D2EE" />
            <circle cx={cx} cy="108" r="11" fill="#0B1330" />
            <circle cx={cx} cy="108" r="5" fill="#C7D2EE" />
          </g>
        ))}
      </g>
    </svg>
  )
}
