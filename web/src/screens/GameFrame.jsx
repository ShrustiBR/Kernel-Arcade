import { useEffect, useRef, useState } from 'react';
import { PixelButton, Tag } from '../components/PixelUI';
import { saveScore } from '../lib/db';
import { algoName, modeName } from '../lib/catalog';
import { useTheme } from '../context/Theme';
import { sfx } from '../lib/sfx';

// Hosts the game floor (/game) in an iframe. The server grades every round; this component forwards the graded
// result to Firestore (explorers only). Contest runs are locked to ONE scored attempt. Mentor runs are never saved.
export default function GameFrame({ profile, game, onExit }) {
  const { theme } = useTheme();
  const frame = useRef(null);
  const savedContest = useRef(false);
  const isMentor = profile.role === 'mentor';
  const [status, setStatus] = useState(isMentor ? 'TEST RUN — NOT SAVED' : game.contest ? 'CONTEST RUN — YOUR SCORE COUNTS' : 'PRACTICE — ONLY YOU CAN SEE THIS SCORE');
  const [tone, setTone] = useState('info');

  const src = `/game/index.html?embed=1&mode=${game.mode}&algo=${game.algorithm}&name=${encodeURIComponent(profile.name)}&usn=${encodeURIComponent(profile.usn || '')}&theme=${theme}`;

  useEffect(() => { frame.current?.contentWindow?.postMessage({ type: 'ka:theme', theme }, window.location.origin); }, [theme]);

  useEffect(() => {
    const onMsg = async e => {
      if (e.origin !== window.location.origin || e.source !== frame.current?.contentWindow) return;
      const d = e.data || {};
      if (d.type === 'ka:exit') { onExit(); return; }
      if (d.type !== 'ka:result' || isMentor) return;
      if (game.contest) {
        if (savedContest.current) { setTone('warn'); setStatus('CONTEST ALREADY SCORED — EXTRA RUNS DO NOT COUNT'); return; }
        savedContest.current = true;
      }
      try {
        await saveScore(profile, d.result, game.contest);
        sfx.win(); setTone('good');
        setStatus(game.contest ? `SCORE LOCKED IN: ${d.result.score} — YOUR MENTOR CAN SEE IT` : `SAVED: ${d.result.score} PTS`);
      } catch (ex) {
        console.error(ex); sfx.error(); setTone('bad');
        if (game.contest) savedContest.current = false;
        setStatus(ex?.code === 'permission-denied' ? 'NOT SAVED — CONTEST CLOSED OR ALREADY SCORED' : 'NOT SAVED — CHECK CONNECTION');
      }
    };
    window.addEventListener('message', onMsg);
    return () => window.removeEventListener('message', onMsg);
  }, [game, profile, onExit, isMentor]);

  const color = { info: 'var(--ink)', good: '#6E8B6B', warn: '#D4A359', bad: '#B85D43' }[tone];
  return (
    <div className="flex-1 flex flex-col gap-3">
      <div className="flex flex-wrap items-center gap-3 justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <PixelButton size="sm" variant="ghost" sound="back" onClick={onExit}>◀ EXIT</PixelButton>
          {game.contest ? <Tag color="#B85D43">CONTEST {game.contest.id}</Tag> : <Tag color={isMentor ? '#A67B5B' : '#6E8B6B'}>{isMentor ? 'TEST' : 'PRACTICE'}</Tag>}
          <Tag color="#D4A359">{modeName(game.mode)} · {algoName(game.mode, game.algorithm)}</Tag>
        </div>
        <p className="font-arcade text-[8px] sm:text-[9px] leading-relaxed" style={{ color }}>{status}</p>
      </div>
      <iframe ref={frame} title="Kernel Arcade game floor" src={src}
        className="w-full flex-1 min-h-[72vh] bg-bg border-4 border-shadow shadow-[5px_5px_0_var(--shadow)]" />
    </div>
  );
}
