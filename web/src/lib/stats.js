const ms = s => (s?.createdAt?.toMillis ? s.createdAt.toMillis() : s?.createdAt || Date.now());
export const when = s => ms(s);
export const acc = s => (s.total ? Math.round((s.correct / s.total) * 100) : 0);
export const fmtTime = sec => `${String(Math.floor((sec || 0) / 60)).padStart(2, '0')}:${String(Math.floor((sec || 0) % 60)).padStart(2, '0')}`;
export const fmtDate = t => new Date(t).toLocaleString([], { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' });

export function summarize(list) {
  const n = list.length;
  const modes = new Set(list.map(s => s.mode));
  return {
    games: n,
    total: list.reduce((a, s) => a + (s.score || 0), 0),
    best: list.reduce((a, s) => Math.max(a, s.score || 0), 0),
    accuracy: n ? Math.round(list.reduce((a, s) => a + acc(s), 0) / n) : 0,
    modes: modes.size,
    last: n ? Math.max(...list.map(when)) : 0
  };
}
export const rankScores = list => [...list].sort((a, b) => (b.score - a.score) || (a.elapsed - b.elapsed));
