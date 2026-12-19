const MSG = 'TOP CHAMPION: Ada Lin — 3420 POINTS ★ CAN YOU BEAT IT?';
export default function ChampionMarquee() {
  const row = (k) => (
    <div key={k} className="flex shrink-0 items-center gap-10 pr-10" aria-hidden={k > 0}>
      {[0, 1, 2].map(i => <span key={i}>{MSG}</span>)}
    </div>
  );
  return (
    <div className="w-full max-w-4xl mx-auto bg-panel2 border-4 border-shadow shadow-[5px_5px_0_var(--shadow)] overflow-hidden py-3 font-arcade text-[9px] sm:text-[11px] text-ochre" role="marquee" aria-label={MSG}>
      <div className="ticker">{row(0)}{row(1)}</div>
    </div>
  );
}
