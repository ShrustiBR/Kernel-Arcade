import { memo } from 'react';

// Tiny pixel-art renderer: rows of characters → merged <rect>s, crisp edges, any colour via a palette.
export const Pixels = memo(function Pixels({ rows, colors, px = 3, style, className }) {
  const h = rows.length, w = rows[0].length, rects = [];
  rows.forEach((row, y) => {
    let x = 0;
    while (x < w) {
      const ch = row[x];
      if (ch === '.' || !colors[ch]) { x++; continue; }
      let n = 1; while (x + n < w && row[x + n] === ch) n++;
      rects.push(<rect key={`${x}-${y}`} x={x} y={y} width={n} height={1} fill={colors[ch]} />);
      x += n;
    }
  });
  return (
    <svg width={w * px} height={h * px} viewBox={`0 0 ${w} ${h}`} shapeRendering="crispEdges" style={style} className={className} aria-hidden="true">
      {rects}
    </svg>
  );
});

/* ---------- Pac-Man (3 mouth frames, generated from a pixel circle) ---------- */
const OPEN = [0, 0.38, 0.8];
function pacRows(open) {
  const N = 15, c = 7, R = 7.3, out = [];
  for (let y = 0; y < N; y++) {
    let r = '';
    for (let x = 0; x < N; x++) {
      const dx = x - c, dy = y - c;
      const inside = dx * dx + dy * dy <= R * R;
      const mouth = open > 0 && dx > 0 && Math.abs(dy) <= dx * Math.tan(open);
      r += inside && !mouth ? (x === 8 && y === 3 ? 'E' : 'X') : '.';
    }
    out.push(r);
  }
  return out;
}
const PAC_FRAMES = OPEN.map(pacRows);

export function PacMan({ frame = 0, px = 3, flip = false }) {
  return (
    <Pixels rows={PAC_FRAMES[frame % 3]} px={px} colors={{ X: '#D4A359', E: '#141210' }}
      style={{ transform: flip ? 'scaleX(-1)' : undefined, display: 'block' }} />
  );
}

/* ---------- ghosts ---------- */
const BODY = [
  '....XXXXXX....', '..XXXXXXXXXX..', '.XXXXXXXXXXXX.', '.XXXXXXXXXXXX.', '.XXXXXXXXXXXX.',
  'XXXXXXXXXXXXXX', 'XXXXXXXXXXXXXX', 'XXXXXXXXXXXXXX', 'XXXXXXXXXXXXXX', 'XXXXXXXXXXXXXX',
  'XXXXXXXXXXXXXX', 'XXXXXXXXXXXXXX'
];
const FEET = [
  ['XX.XXX..XXX.XX', 'X...XX..XX...X'],
  ['.XXX..XX..XXX.', '..X...XX...X..']
];
function ghostRows(frame, look, scared) {
  const g = [...BODY, ...FEET[frame % 2]].map(r => r.split(''));
  const set = (x, y, ch) => { if (g[y] && g[y][x] === 'X') g[y][x] = ch; };
  if (scared) {
    [[4, 5], [5, 5], [4, 6], [5, 6], [9, 5], [10, 5], [9, 6], [10, 6]].forEach(([x, y]) => set(x, y, 'W'));
    for (let x = 2; x <= 11; x++) set(x, x % 2 ? 9 : 10, 'W');
  } else {
    const dx = look > 0 ? 1 : 0; // eyes glance right (+) or left (−)
    [[3, 4], [4, 4], [5, 4], [3, 5], [4, 5], [5, 5], [3, 6], [4, 6], [5, 6], [3, 7], [4, 7], [5, 7],
     [8, 4], [9, 4], [10, 4], [8, 5], [9, 5], [10, 5], [8, 6], [9, 6], [10, 6], [8, 7], [9, 7], [10, 7]].forEach(([x, y]) => set(x, y, 'W'));
    [[3 + dx, 5], [4 + dx, 5], [3 + dx, 6], [4 + dx, 6], [8 + dx, 5], [9 + dx, 5], [8 + dx, 6], [9 + dx, 6]].forEach(([x, y]) => { if (g[y][x] === 'W') g[y][x] = 'P'; });
  }
  return g.map(r => r.join(''));
}

export function Ghost({ color, frame = 0, look = 1, scared = false, flash = false, px = 3 }) {
  const body = scared ? (flash ? '#E6DFD3' : '#5C5346') : color;
  const face = scared ? (flash ? '#B85D43' : '#E6DFD3') : '#E6DFD3';
  return <Pixels rows={ghostRows(frame, look, scared)} px={px} colors={{ X: body, W: face, P: '#141210' }} style={{ display: 'block' }} />;
}
