import { useState } from 'react';
import { Panel, PixelButton } from './PixelUI';
import { MODES, modeById } from '../lib/catalog';
import { sfx } from '../lib/sfx';

// Pick any of the nine games + algorithm. Used for explorer practice and for mentors testing a game.
export default function GamePicker({ title, accent = '#6E8B6B', cta = '▶ START PRACTICE', onStart }) {
  const [mode, setMode] = useState(MODES[0].id);
  const [algo, setAlgo] = useState(MODES[0].algos[0][0]);
  const m = modeById(mode);
  return (
    <Panel title={title} accent={accent}>
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {MODES.map(x => (
          <button key={x.id} onClick={() => { sfx.select(); setMode(x.id); setAlgo(x.algos[0][0]); }}
            className={`text-left p-3 border-4 ${mode === x.id ? 'border-ochre bg-panel2 shadow-[4px_4px_0_var(--shadow)]' : 'border-line bg-bg hover:border-ink/40'}`}>
            <div className="font-arcade text-[9px] leading-relaxed" style={{ color: mode === x.id ? '#D4A359' : 'var(--ink)' }}>{x.name}</div>
            <div className="font-body text-xl text-ink/60">{x.blurb}</div>
          </button>
        ))}
      </div>
      <div className="mt-5 flex flex-wrap items-center gap-2">
        <span className="font-arcade text-[9px] text-ink/60 mr-2">ALGORITHM</span>
        {m.algos.map(([id, label]) => (
          <button key={id} onClick={() => { sfx.click(); setAlgo(id); }}
            className={`font-arcade text-[9px] px-3 py-2 border-4 border-shadow ${algo === id ? 'bg-sage text-[#141210]' : 'bg-panel2 text-ink/70'}`}>{label}</button>
        ))}
      </div>
      <div className="mt-6"><PixelButton size="lg" variant="sage" sound="start" onClick={() => onStart({ mode, algorithm: algo })}>{cta}</PixelButton></div>
    </Panel>
  );
}
