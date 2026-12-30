import { NeedItem } from '../types';

interface WestJavaMapProps {
  needs: NeedItem[];
  selectedNeedId: string | null;
  onSelectNeed: (id: string) => void;
}

const TOWNS = [
  { name: 'Cirebon', x: 56, y: 21 },
  { name: 'Majalengka', x: 24, y: 33 },
  { name: 'Indramayu', x: 42, y: 12 },
  { name: 'Kuningan', x: 46, y: 53 },
  { name: 'Luragung', x: 66, y: 60 },
  { name: 'Ciamis', x: 37, y: 81 },
];

const CORRIDORS: [[number, number], [number, number]][] = [
  [[42, 12], [56, 21]],
  [[24, 33], [56, 21]],
  [[24, 33], [46, 53]],
  [[56, 21], [46, 53]],
  [[56, 21], [66, 60]],
  [[46, 53], [66, 60]],
  [[46, 53], [37, 81]],
  [[66, 60], [37, 81]],
];

export function WestJavaMap({ needs, selectedNeedId, onSelectNeed }: WestJavaMapProps) {
  return (
    <div className="relative h-[340px] w-full overflow-hidden rounded-xl border border-cyan-500/20 bg-[#050914] sm:h-[400px]">
      <svg
        viewBox="0 0 100 100"
        preserveAspectRatio="xMidYMid meet"
        className="h-full w-full"
        role="img"
        aria-label="Interactive West Java Gotong Royong needs map"
      >
        <defs>
          <radialGradient id="wjGlow" cx="55%" cy="50%" r="52%">
            <stop offset="0%" stopColor="rgba(6, 182, 212, 0.22)" />
            <stop offset="60%" stopColor="rgba(139, 92, 246, 0.08)" />
            <stop offset="100%" stopColor="rgba(4, 6, 12, 0)" />
          </radialGradient>
          <pattern id="wjGrid" width="8" height="8" patternUnits="userSpaceOnUse">
            <path
              d="M 8 0 L 0 0 0 8"
              fill="none"
              stroke="rgba(148, 163, 184, 0.07)"
              strokeWidth="0.25"
            />
          </pattern>
        </defs>

        <rect width="100" height="100" fill="url(#wjGrid)" />
        <rect width="100" height="100" fill="url(#wjGlow)" />

        {/* Stylized West Java eastern corridor silhouette */}
        <path
          d="M 14 22 L 32 8 L 58 10 L 76 26 L 82 52 L 78 72 L 58 88 L 32 90 L 18 74 L 12 46 Z"
          fill="rgba(15, 23, 42, 0.62)"
          stroke="rgba(34, 211, 238, 0.24)"
          strokeWidth="0.45"
        />
        {/* Mount Ciremai contour ring */}
        <ellipse
          cx="41"
          cy="43"
          rx="11"
          ry="8"
          fill="rgba(139, 92, 246, 0.08)"
          stroke="rgba(167, 139, 250, 0.22)"
          strokeWidth="0.3"
          strokeDasharray="1.2 1.2"
        />
        <text
          x="41"
          y="43.5"
          textAnchor="middle"
          fill="rgba(196, 181, 253, 0.55)"
          fontSize="2.2"
          fontFamily="JetBrains Mono, monospace"
        >
          Mt. Ciremai
        </text>

        {/* Corridor links */}
        {CORRIDORS.map(([a, b], idx) => (
          <line
            key={idx}
            x1={a[0]}
            y1={a[1]}
            x2={b[0]}
            y2={b[1]}
            stroke="rgba(34, 211, 238, 0.26)"
            strokeWidth="0.4"
            strokeDasharray="1.4 1.2"
          />
        ))}

        {/* Town anchor labels */}
        {TOWNS.map((t) => (
          <g key={t.name}>
            <circle cx={t.x} cy={t.y} r="0.9" fill="rgba(148, 163, 184, 0.65)" />
            <text
              x={t.x}
              y={t.y - 2.4}
              textAnchor="middle"
              fill="#94A3B8"
              fontSize="2.6"
              fontFamily="JetBrains Mono, monospace"
            >
              {t.name}
            </text>
          </g>
        ))}

        {/* Pulsing Need pins */}
        {needs.map((need) => {
          const isSelected = selectedNeedId === need.id;
          const color =
            need.status === 'Completed'
              ? '#10B981'
              : need.status === 'Matched'
              ? '#A78BFA'
              : need.urgency === 'High'
              ? '#F59E0B'
              : '#22D3EE';

          return (
            <g
              key={need.id}
              transform={`translate(${need.coordinates.x}, ${need.coordinates.y})`}
              onClick={() => onSelectNeed(need.id)}
              className="cursor-pointer"
            >
              <circle
                r={isSelected ? 4.8 : 3.2}
                fill="none"
                stroke={color}
                strokeWidth="0.45"
                opacity="0.7"
              >
                <animate
                  attributeName="r"
                  values={isSelected ? '3.4;6.4;3.4' : '2.2;4.6;2.2'}
                  dur="2.4s"
                  repeatCount="indefinite"
                />
                <animate
                  attributeName="opacity"
                  values="0.85;0.1;0.85"
                  dur="2.4s"
                  repeatCount="indefinite"
                />
              </circle>
              <circle r={isSelected ? 2.1 : 1.55} fill={color} />
              <circle r="0.6" fill="#FFFFFF" />
            </g>
          );
        })}
      </svg>

      <div className="pointer-events-none absolute top-3 left-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] font-mono-tabular text-slate-300">
        <span>West Java Trust Corridor</span>
        <span aria-hidden="true" className="text-slate-600">·</span>
        <span className="text-amber-300">Amber: Urgent</span>
        <span className="text-cyan-300">Cyan: Open</span>
        <span className="text-violet-300">Violet: Matched</span>
      </div>
    </div>
  );
}
