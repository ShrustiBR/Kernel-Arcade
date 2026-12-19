import { useEffect, useRef, useState } from 'react';
import Cabinet from './Cabinet';
import MarqueeLogo from './MarqueeLogo';
import ChaseTrack from './ChaseTrack';
import ChampionMarquee from './ChampionMarquee';
import { sfx } from '../lib/sfx';

// Title / attract screen. INSERT COIN (click, Enter or Space) → coin sound → CREDIT 01 — STARTING! → onStart().
export default function TitleScreen({ onStart }) {
  const [starting, setStarting] = useState(false);
  const busy = useRef(false);

  const insertCoin = () => {
    if (busy.current) return; busy.current = true;
    sfx.coin(); setStarting(true);
    setTimeout(() => { sfx.start(); onStart(); }, 1250);
  };
  useEffect(() => {
    const onKey = e => {
      if (e.key === 'Enter' || e.code === 'Space') { e.preventDefault(); insertCoin(); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }); // eslint-disable-line

  return (
    <Cabinet score={0} credit={starting ? 'CREDIT 01 — STARTING!' : 'CREDIT 00'} creditBlink={!starting}>
      <div className="flex-1 flex flex-col justify-center gap-8 sm:gap-10 py-2">
        <MarqueeLogo />
        <ChaseTrack />
        <ChampionMarquee />
        <div className="flex justify-center pt-2">
          <button onClick={insertCoin} disabled={starting}
            className={`font-arcade text-[11px] sm:text-sm px-6 sm:px-10 py-5 bg-terra text-[#F7F2E7] border-4 border-shadow shadow-[6px_6px_0_var(--shadow)]
                        active:translate-x-1.5 active:translate-y-1.5 active:shadow-none hover:brightness-110 ${starting ? '' : 'blink'}`}>
            {starting ? 'STARTING...' : 'INSERT COIN • PRESS START'}
          </button>
        </div>
        <p className="text-center font-body text-xl text-ink/50 -mt-4">press ENTER or SPACE</p>
      </div>
    </Cabinet>
  );
}
