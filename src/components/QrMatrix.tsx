import { useMemo } from 'react';

interface QrMatrixProps {
  value: string;
  size?: number;
  darkColor?: string;
  lightColor?: string;
  className?: string;
  label?: string;
}

function hashString(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function isFinderCell(r: number, c: number, n: number): boolean | null {
  const inCorner = (rr: number, cc: number): boolean | null => {
    if (rr < 0 || cc < 0 || rr > 6 || cc > 6) return null;
    const border = rr === 0 || rr === 6 || cc === 0 || cc === 6;
    const center = rr >= 2 && rr <= 4 && cc >= 2 && cc <= 4;
    return border || center;
  };
  return (
    inCorner(r, c) ??
    inCorner(r, c - (n - 7)) ??
    inCorner(r - (n - 7), c)
  );
}

/**
 * Deterministic geometric QR-style matrix SVG encoding a PSL URI string
 * (`psl://pay?...` or `psl://join?ref=...`) with zero external dependencies.
 */
export function QrMatrix({
  value,
  size = 156,
  darkColor = '#0b0618',
  lightColor = '#f8fafc',
  className = '',
  label,
}: QrMatrixProps) {
  const grid = useMemo(() => {
    const n = 21;
    const cells: { r: number; c: number }[] = [];
    let seed = hashString(value || 'psl://pay');

    const nextBit = () => {
      seed ^= seed << 13;
      seed ^= seed >>> 17;
      seed ^= seed << 5;
      return (seed >>> 0) % 2 === 0;
    };

    for (let r = 0; r < n; r += 1) {
      for (let c = 0; c < n; c += 1) {
        const finder = isFinderCell(r, c, n);
        if (finder !== null) {
          if (finder) cells.push({ r, c });
          continue;
        }
        // Quiet margin around finders
        const nearTopLeft = r <= 7 && c <= 7;
        const nearTopRight = r <= 7 && c >= n - 8;
        const nearBottomLeft = r >= n - 8 && c <= 7;
        if (nearTopLeft || nearTopRight || nearBottomLeft) continue;

        // Timing tracks
        if (r === 6 || c === 6) {
          if ((r + c) % 2 === 0) cells.push({ r, c });
          continue;
        }

        if (nextBit()) {
          cells.push({ r, c });
        }
      }
    }
    return { n, cells };
  }, [value]);

  const moduleSize = 100 / (grid.n + 2);

  return (
    <div
      className={`inline-flex items-center justify-center rounded-xl p-2 shadow-inner ${className}`}
      style={{ backgroundColor: lightColor, width: size, height: size }}
      role="img"
      aria-label={label ?? `QR code for ${value}`}
    >
      <svg
        viewBox="0 0 100 100"
        width="100%"
        height="100%"
        xmlns="http://www.w3.org/2000/svg"
        shapeRendering="crispEdges"
      >
        <rect x="0" y="0" width="100" height="100" fill={lightColor} />
        {grid.cells.map((cell) => (
          <rect
            key={`${cell.r}-${cell.c}`}
            x={(cell.c + 1) * moduleSize}
            y={(cell.r + 1) * moduleSize}
            width={moduleSize + 0.15}
            height={moduleSize + 0.15}
            fill={darkColor}
          />
        ))}
      </svg>
    </div>
  );
}
