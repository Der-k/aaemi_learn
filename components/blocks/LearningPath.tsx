/**
 * Hero graphic: the AAEMI logo's rising steps, redrawn as the learner's path
 * (Enrol → Learn → Practise → Certify). Bars grow in once on load; the
 * animation is switched off for people who prefer reduced motion (globals.css).
 * The SVG is decorative; the steps are also given as a visually hidden list.
 */
const STEPS = [
  { label: 'Enrol', fill: 'var(--color-sky-light)', text: 'var(--color-indigo)' },
  { label: 'Learn', fill: 'var(--color-sky)', text: 'var(--color-indigo)' },
  { label: 'Practise', fill: 'var(--color-ocean)', text: '#ffffff' },
  { label: 'Certify', fill: 'var(--color-indigo)', text: '#ffffff' },
];

const W = 520;
const BAR_H = 58;
const GAP = 16;
const TOP = 52;
const STEP_X = 104; // each step starts this much further right, like the logo

export function LearningPath({ className = '' }: { className?: string }) {
  // Bars from the bottom (step 1, widest) to the top (step 4, narrowest), right-aligned,
  // so the left ends climb to the right like the logo.
  const bars = STEPS.map((step, i) => {
    const row = STEPS.length - 1 - i; // 0 = top row
    const x = STEP_X * i;
    const y = TOP + row * (BAR_H + GAP);
    return { ...step, i, x, y, w: W - x, cx: x + 24, cy: y + BAR_H / 2 };
  });
  const first = bars[0]!;
  const last = bars[bars.length - 1]!;
  // Extend the connecting line past the last node towards the flag, on the same slope.
  const dx = last.cx - first.cx;
  const dy = last.cy - first.cy;
  const t = 0.2;
  const tip = { x: last.cx + dx * t, y: last.cy + dy * t };

  return (
    <div className={className}>
      <svg viewBox={`0 0 ${W} ${TOP + 4 * BAR_H + 3 * GAP}`} className="h-auto w-full" aria-hidden="true" focusable="false">
        {bars.map((b) => (
          <rect
            key={b.label}
            x={b.x}
            y={b.y}
            width={b.w}
            height={BAR_H}
            fill={b.fill}
            className="path-bar"
            style={{ transformBox: 'fill-box', transformOrigin: 'right center', animationDelay: `${b.i * 110}ms` }}
          />
        ))}

        <g className="path-fade" style={{ animationDelay: '520ms' }}>
          <line
            x1={first.cx}
            y1={first.cy}
            x2={tip.x}
            y2={tip.y}
            stroke="var(--color-indigo)"
            strokeWidth={3}
            strokeLinecap="round"
          />
          {/* Flag at the top of the path, as in the logo */}
          <polygon
            points={`${tip.x - 10},${tip.y + 4} ${tip.x + 14},${tip.y - 16} ${tip.x + 6},${tip.y + 12}`}
            fill="var(--color-indigo)"
          />
          {bars.map((b) => (
            <g key={b.label}>
              <circle cx={b.cx} cy={b.cy} r={9} fill="#ffffff" stroke="var(--color-indigo)" strokeWidth={3} />
              <text
                x={b.cx + 22}
                y={b.cy + 7}
                fill={b.text}
                style={{ font: '650 20px var(--font-sans)', fontStretch: '108%' }}
              >
                {b.i + 1}. {b.label}
              </text>
            </g>
          ))}
        </g>
      </svg>
      <ol className="sr-only">
        {STEPS.map((s) => (
          <li key={s.label}>{s.label}</li>
        ))}
      </ol>
    </div>
  );
}
