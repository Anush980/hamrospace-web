import { shortRs } from '@/lib/format';

const PINS = [
  { x: 24, y: 30, price: 7500, d: 0.5 },
  { x: 62, y: 24, price: 18000, d: 0.7, selected: true },
  { x: 71, y: 58, price: 12000, d: 0.9 },
  { x: 33, y: 66, price: 9000, d: 1.1 },
  { x: 48, y: 44, price: 15000, d: 1.3 },
];

/** Decorative stylised map for the hero: a search radius with price pins. Not real listings. */
export function HeroMap() {
  return (
    <div aria-hidden="true" className="relative aspect-[5/4] w-full overflow-hidden rounded-card border border-line bg-subtle">
      <svg viewBox="0 0 500 400" className="absolute inset-0 h-full w-full" preserveAspectRatio="xMidYMid slice">
        <path d="M-10 120 C 120 90, 200 190, 320 150 S 470 60, 520 90" className="fill-none stroke-info-soft" strokeWidth="26" />
        <rect x="360" y="250" width="110" height="90" rx="18" className="fill-success-soft" />
        <rect x="30" y="250" width="80" height="60" rx="14" className="fill-success-soft" />
        <g className="fill-none stroke-surface" strokeLinecap="round">
          <path d="M-10 300 L 520 230" strokeWidth="12" />
          <path d="M120 -10 L 190 410" strokeWidth="12" />
          <path d="M330 -10 L 300 410" strokeWidth="10" />
          <path d="M-10 60 L 520 190" strokeWidth="8" />
          <path d="M60 410 L 460 -10" strokeWidth="7" />
          <path d="M-10 200 L 520 330" strokeWidth="6" />
        </g>
        <g className="fill-none stroke-line" strokeWidth="1.5">
          <path d="M-10 300 L 520 230" /><path d="M120 -10 L 190 410" /><path d="M330 -10 L 300 410" />
        </g>
      </svg>
      <div className="anim-ring absolute left-1/2 top-1/2 aspect-square w-[68%] -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-brand/60 bg-brand/10" />
      <div className="absolute left-1/2 top-1/2 h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white bg-[#4285F4] shadow" />
      {PINS.map((p) => (
        <span
          key={p.price}
          className={`anim-pin absolute -translate-x-1/2 -translate-y-1/2 rounded-full border px-3 py-1.5 text-xs font-extrabold shadow-card ${
            p.selected ? 'scale-110 border-brand bg-brand text-white' : 'border-edge bg-surface text-ink'
          }`}
          style={{ left: `${p.x}%`, top: `${p.y}%`, animationDelay: `${p.d}s` }}
        >
          {shortRs(p.price)}
        </span>
      ))}
    </div>
  );
}
