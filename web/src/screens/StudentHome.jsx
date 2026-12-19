import { useEffect, useMemo, useState } from 'react';
import { Panel, PixelButton, Field, Stat, Tabs, Tag, ErrorBox, Empty } from '../components/PixelUI';
import GamePicker from '../components/GamePicker';
import { ROLES, algoName, modeName } from '../lib/catalog';
import { findContest, joinContest, myContestScore, watchMyScores } from '../lib/db';
import { acc, fmtDate, fmtTime, summarize, when } from '../lib/stats';
import { sfx } from '../lib/sfx';

export default function StudentHome({ profile, onPlay, setHud, tab = 'play', setTab }) {
  const [scores, setScores] = useState([]);
  const [code, setCode] = useState(''); const [contest, setContest] = useState(null);
  const [existing, setExisting] = useState(null); const [err, setErr] = useState(''); const [busy, setBusy] = useState(false);

  useEffect(() => watchMyScores(profile.uid, setScores), [profile.uid]);
  const sum = useMemo(() => summarize(scores), [scores]);
  const recent = useMemo(() => [...scores].sort((a, b) => when(b) - when(a)), [scores]);
  useEffect(() => { setHud(sum.total); }, [sum.total, setHud]);

  const lookup = async e => {
    e.preventDefault(); setErr(''); setContest(null); setExisting(null); setBusy(true);
    const c = await findContest(code);
    setBusy(false);
    if (!c || c.status !== 'live') { sfx.error(); setErr('INVALID OR CLOSED CODE — ASK YOUR MENTOR'); return; }
    sfx.coin(); setContest(c); setExisting(await myContestScore(profile, c.id));
  };
  const startContest = async () => {
    setBusy(true);
    try {
      await joinContest(profile, contest);
      onPlay({ mode: contest.mode, algorithm: contest.algorithm, contest: { id: contest.id, title: contest.title, mentorName: contest.mentorName } });
    } catch { sfx.error(); setErr('COULD NOT JOIN — CONTEST MAY HAVE ENDED'); }
    setBusy(false);
  };

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <Tag color={ROLES.student.accent}>ARCADE EXPLORER</Tag>
          <h2 className="font-arcade text-sm sm:text-lg text-ochre mt-3 [text-shadow:3px_3px_0_#B85D43]">READY, {profile.name.split(' ')[0].toUpperCase()}?</h2>
          <p className="font-body text-2xl text-ink/70">{profile.usn}</p>
        </div>
        <div className="grid grid-cols-4 gap-2 sm:gap-3 min-w-[min(100%,420px)]">
          <Stat label="POINTS" value={sum.total} /><Stat label="GAMES" value={sum.games} accent="var(--sage)" />
          <Stat label="BEST" value={sum.best} accent="#B85D43" /><Stat label="ACC" value={`${sum.accuracy}%`} accent="#A67B5B" />
        </div>
      </div>

      <Tabs tabs={[['play', 'PRACTICE'], ['contest', 'JOIN CONTEST'], ['scores', 'MY SCORES']]} value={tab} onChange={setTab} />

      {tab === 'play' && <GamePicker title="FREE PLAY — PICK A GAME" onStart={g => onPlay({ ...g, contest: null })} />}

      {tab === 'contest' && (
        <Panel title="ENTER A MENTOR’S JOIN CODE" accent="#B85D43">
          <form onSubmit={lookup} className="flex flex-wrap items-end gap-3 max-w-xl">
            <div className="flex-1 min-w-[200px]"><Field label="Join code" value={code} onChange={e => setCode(e.target.value.toUpperCase())} maxLength={6} placeholder="K7M2QX" required autoComplete="off" /></div>
            <PixelButton type="submit" disabled={busy || code.length < 6}>FIND ▶</PixelButton>
          </form>
          <div className="mt-4"><ErrorBox>{err}</ErrorBox></div>
          {contest && (
            <div className="mt-5 bg-panel2 border-4 border-ochre p-4 flex flex-col gap-3 max-w-xl">
              <div className="font-arcade text-xs text-ochre leading-relaxed">{contest.title}</div>
              <div className="flex flex-wrap gap-2"><Tag color="#D4A359">{modeName(contest.mode)}</Tag><Tag color="#A67B5B">{algoName(contest.mode, contest.algorithm)}</Tag></div>
              <p className="font-body text-2xl text-ink/80">Hosted by {contest.mentorName}. You get <b>one</b> scored attempt — your mentor sees the result.</p>
              {existing
                ? <p className="font-arcade text-[10px] text-sage leading-relaxed">YOU ALREADY PLAYED THIS: {existing.score} PTS</p>
                : <PixelButton variant="danger" size="lg" sound="start" disabled={busy} onClick={startContest}>▶ START CONTEST</PixelButton>}
            </div>
          )}
          <p className="font-body text-xl text-ink/60 mt-5">You only need a code when you want to join a contest. Only contest runs are visible to your mentor — practice stays private.</p>
        </Panel>
      )}

      {tab === 'scores' && (
        <Panel title="SCORE HISTORY" accent="#D4A359">
          {recent.length === 0 ? <Empty>No runs yet — INSERT A GAME!</Empty> : (
            <div className="overflow-x-auto pixel-scroll">
              <table className="w-full font-body text-xl">
                <thead><tr className="font-arcade text-[8px] text-ink/60 text-left"><th className="p-2">WHEN</th><th>GAME</th><th>TYPE</th><th>SCORE</th><th>ACC</th><th>TIME</th></tr></thead>
                <tbody>{recent.slice(0, 40).map(s => (
                  <tr key={s.id} className="border-t-2 border-line/50">
                    <td className="p-2 whitespace-nowrap">{fmtDate(when(s))}</td>
                    <td>{modeName(s.mode)} · {algoName(s.mode, s.algorithm)}</td>
                    <td><Tag color={s.type === 'contest' ? '#B85D43' : '#6E8B6B'}>{s.type === 'contest' ? 'CONTEST' : 'PRACTICE'}</Tag></td>
                    <td className="text-ochre">{s.score}</td><td>{acc(s)}%</td><td>{fmtTime(s.elapsed)}</td>
                  </tr>))}</tbody>
              </table>
            </div>
          )}
        </Panel>
      )}
    </div>
  );
}
