import { Fragment, useEffect, useMemo, useState } from 'react';
import { Panel, PixelButton, Field, SelectField, Stat, Tabs, Tag, ErrorBox, Empty, CopyButton } from '../components/PixelUI';
import GamePicker from '../components/GamePicker';
import { MODES, ROLES, algoName, modeById, modeName } from '../lib/catalog';
import { createContest, endContest, watchContestMembers, watchContestScores, watchMyContests } from '../lib/db';
import { acc, fmtDate, fmtTime, rankScores, when } from '../lib/stats';
import { sfx } from '../lib/sfx';

function downloadCsv(contest, rows) {
  const head = ['Rank', 'Name', 'USN', 'Score', 'Correct', 'Total', 'Accuracy %', 'Time (s)', 'Hints', 'Submitted'];
  const body = rows.map((s, i) => [i + 1, s.name, s.usn, s.score, s.correct, s.total, acc(s), s.elapsed, s.hints || 0, new Date(when(s)).toISOString()]);
  const csv = [head, ...body].map(r => r.map(v => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\n');
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
  a.download = `kernel-arcade-${contest.id}.csv`; a.click(); URL.revokeObjectURL(a.href);
}

function ContestBoard({ contest, onRelaunch }) {
  const [scores, setScores] = useState([]); const [members, setMembers] = useState([]);
  useEffect(() => {
    const a = watchContestScores(contest.id, setScores); const b = watchContestMembers(contest.id, setMembers);
    return () => { a(); b(); };
  }, [contest.id]);
  const ranked = useMemo(() => rankScores(scores), [scores]);
  const waiting = members.filter(m => !scores.some(s => s.uid === m.uid));
  const live = contest.status === 'live';
  const avg = ranked.length ? Math.round(ranked.reduce((a, s) => a + s.score, 0) / ranked.length) : '—';
  const share = `Kernel Arcade contest "${contest.title}" — log in as an Arcade Explorer, open JOIN CONTEST and enter code ${contest.id}`;

  return (
    <Panel title={contest.title} accent="#B85D43" right={<Tag color={live ? '#6E8B6B' : '#5C5346'}>{live ? 'LIVE' : 'ENDED'}</Tag>}>
      <div className="flex flex-wrap items-center gap-4">
        <div className="bg-bg border-4 border-ochre px-5 py-3 shadow-[4px_4px_0_var(--shadow)]">
          <div className="font-arcade text-[8px] text-ink/60">JOIN CODE</div>
          <div className="font-arcade text-2xl sm:text-3xl text-ochre tracking-[0.2em] mt-1">{contest.id}</div>
        </div>
        <div className="flex flex-col gap-2"><CopyButton text={contest.id} label="COPY CODE" /><CopyButton text={share} label="COPY INVITE" /></div>
        <div className="grid grid-cols-4 gap-2 flex-1 min-w-[280px]">
          <Stat label="JOINED" value={members.length} /><Stat label="DONE" value={scores.length} accent="#6E8B6B" />
          <Stat label="AVG" value={avg} accent="#A67B5B" /><Stat label="TOP" value={ranked[0]?.score ?? '—'} accent="#B85D43" />
        </div>
      </div>
      <div className="mt-3 flex flex-wrap gap-2"><Tag color="#D4A359">{modeName(contest.mode)}</Tag><Tag color="#A67B5B">{algoName(contest.mode, contest.algorithm)}</Tag></div>

      <h3 className="font-arcade text-[10px] mt-6 mb-3 text-ink">CONTEST SCOREBOARD</h3>
      {ranked.length === 0 ? <Empty>Waiting for explorers to finish…</Empty> : (
        <div className="overflow-x-auto pixel-scroll"><table className="w-full font-body text-xl">
          <thead><tr className="font-arcade text-[8px] text-ink/60 text-left"><th className="p-2">#</th><th>EXPLORER</th><th>USN</th><th>SCORE</th><th>CORRECT</th><th>TIME</th><th>HINTS</th></tr></thead>
          <tbody>{ranked.map((s, i) => (
            <tr key={s.id} className="border-t-2 border-line/50">
              <td className="p-2 font-arcade text-[10px]" style={{ color: i === 0 ? '#D4A359' : 'var(--ink)' }}>{i === 0 ? '★' : i + 1}</td>
              <td>{s.name}</td><td className="text-ink/70">{s.usn}</td><td className="text-ochre">{s.score}</td>
              <td>{s.correct}/{s.total} <span className="text-ink/50">({acc(s)}%)</span></td><td>{fmtTime(s.elapsed)}</td><td>{s.hints || 0}</td>
            </tr>))}</tbody>
        </table></div>
      )}
      {waiting.length > 0 && <p className="font-body text-xl text-ink/60 mt-3">Joined, still playing: {waiting.map(w => w.name).join(', ')}</p>}
      <div className="mt-5 flex flex-wrap gap-3">
        {live && <PixelButton variant="danger" size="sm" onClick={() => { if (window.confirm('End this contest? Students will no longer be able to score.')) endContest(contest.id); }}>■ END CONTEST</PixelButton>}
        <PixelButton variant="ghost" size="sm" onClick={() => onRelaunch(contest)}>↻ RELAUNCH (NEW CODE)</PixelButton>
        <PixelButton variant="ghost" size="sm" disabled={!ranked.length} onClick={() => downloadCsv(contest, ranked)}>⇩ EXPORT CSV</PixelButton>
      </div>
    </Panel>
  );
}

// Everyone who took part in any of this mentor's contests — contest data only, never practice runs.
function StudentsTab({ contests, byContest }) {
  const [q, setQ] = useState(''); const [open, setOpen] = useState(null);
  const title = id => contests.find(c => c.id === id)?.title || id;
  const rows = useMemo(() => {
    const m = {};
    Object.values(byContest).flat().forEach(s => { (m[s.uid] ||= { uid: s.uid, name: s.name, usn: s.usn, runs: [] }).runs.push(s); });
    return Object.values(m).map(x => ({
      ...x, total: x.runs.reduce((a, s) => a + s.score, 0), best: Math.max(...x.runs.map(s => s.score)),
      acc: Math.round(x.runs.reduce((a, s) => a + acc(s), 0) / x.runs.length), avg: Math.round(x.runs.reduce((a, s) => a + s.score, 0) / x.runs.length)
    })).sort((a, b) => b.total - a.total);
  }, [byContest]);
  const shown = rows.filter(r => !q || `${r.name} ${r.usn}`.toLowerCase().includes(q.toLowerCase()));
  return (
    <Panel title="EXPLORERS IN YOUR CONTESTS" accent="#6E8B6B" right={<span className="font-arcade text-[8px] text-ink/60">CONTEST RESULTS ONLY</span>}>
      <div className="max-w-sm mb-4"><Field label="Search name / USN" value={q} onChange={e => setQ(e.target.value)} placeholder="ada…" autoComplete="off" /></div>
      {shown.length === 0 ? <Empty>{rows.length ? 'No match.' : 'Nobody has finished one of your contests yet.'}</Empty> : (
        <div className="overflow-x-auto pixel-scroll"><table className="w-full font-body text-xl">
          <thead><tr className="font-arcade text-[8px] text-ink/60 text-left"><th className="p-2">EXPLORER</th><th>USN</th><th>CONTESTS</th><th>AVG</th><th>BEST</th><th>ACC</th><th>TOTAL</th></tr></thead>
          <tbody>{shown.map(r => (
            <Fragment key={r.uid}>
              <tr className="border-t-2 border-line/50 cursor-pointer hover:bg-panel2" onClick={() => { sfx.click(); setOpen(open === r.uid ? null : r.uid); }}>
                <td className="p-2">{open === r.uid ? '▼' : '▶'} {r.name}</td><td className="text-ink/70">{r.usn}</td><td>{r.runs.length}</td>
                <td>{r.avg}</td><td className="text-ochre">{r.best}</td><td>{r.acc}%</td><td>{r.total}</td>
              </tr>
              {open === r.uid && <tr><td colSpan={7} className="bg-bg p-3"><ul className="font-body text-lg flex flex-col gap-1">
                {r.runs.sort((a, b) => when(b) - when(a)).map(s => (
                  <li key={s.id} className="flex flex-wrap justify-between gap-2"><span>{title(s.contestId)} · {modeName(s.mode)}</span>
                    <span><span className="text-ochre">{s.score}</span> <span className="text-ink/60">{s.correct}/{s.total} · {fmtTime(s.elapsed)} · {s.hints || 0} hints · {fmtDate(when(s))}</span></span></li>))}
              </ul></td></tr>}
            </Fragment>))}</tbody>
        </table></div>
      )}
    </Panel>
  );
}

export default function MentorHome({ profile, onPlay, setHud, tab = 'contests', setTab }) {
  const [contests, setContests] = useState([]); const [byContest, setByContest] = useState({}); const [sel, setSel] = useState(null);
  const [title, setTitle] = useState(''); const [mode, setMode] = useState(MODES[0].id); const [algo, setAlgo] = useState(MODES[0].algos[0][0]);
  const [err, setErr] = useState(''); const [busy, setBusy] = useState(false);

  useEffect(() => { setHud(null); }, [setHud]);
  useEffect(() => watchMyContests(profile.uid, setContests), [profile.uid]);
  const ids = contests.map(c => c.id).sort().join(',');
  useEffect(() => { // one live listener per contest feeds the Explorers tab
    const offs = ids ? ids.split(',').map(id => watchContestScores(id, rows => setByContest(p => ({ ...p, [id]: rows })))) : [];
    return () => offs.forEach(f => f());
  }, [ids]);

  const sorted = useMemo(() => [...contests].sort((a, b) => when(b) - when(a)), [contests]);
  const current = sorted.find(c => c.id === sel) || sorted[0];
  const all = Object.values(byContest).flat();
  const explorers = new Set(all.map(s => s.uid)).size;
  const avg = all.length ? Math.round(all.reduce((a, s) => a + s.score, 0) / all.length) : 0;

  const launch = async (t, m, a) => {
    setErr(''); setBusy(true);
    try { const code = await createContest(profile, { title: t, mode: m, algorithm: a }); sfx.coin(); setSel(code); setTitle(''); setTab('contests'); }
    catch { sfx.error(); setErr('COULD NOT START CONTEST — CHECK YOUR CONNECTION AND RULES'); }
    setBusy(false);
  };

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <Tag color={ROLES.mentor.accent}>ARCADE MENTOR</Tag>
          <h2 className="font-arcade text-sm sm:text-lg text-ochre mt-3 [text-shadow:3px_3px_0_#B85D43]">{profile.name.toUpperCase()}</h2>
        </div>
        <div className="grid grid-cols-4 gap-2 sm:gap-3 min-w-[min(100%,460px)]">
          <Stat label="CONTESTS" value={contests.length} /><Stat label="LIVE" value={contests.filter(c => c.status === 'live').length} accent="#6E8B6B" />
          <Stat label="EXPLORERS" value={explorers} accent="#A67B5B" /><Stat label="AVG PTS" value={avg} accent="#B85D43" />
        </div>
      </div>

      <Tabs tabs={[['contests', 'CONTESTS'], ['students', 'EXPLORERS'], ['play', 'PLAY / TEST GAMES']]} value={tab} onChange={setTab} />

      {tab === 'contests' && (
        <div className="grid lg:grid-cols-[380px_1fr] gap-5 items-start">
          <div className="flex flex-col gap-5">
            <Panel title="START A CONTEST" accent="#A67B5B">
              <form onSubmit={e => { e.preventDefault(); launch(title, mode, algo); }} className="flex flex-col gap-4">
                <Field label="Contest title" value={title} onChange={e => setTitle(e.target.value)} maxLength={40} placeholder="Unit 2 · Scheduling Showdown" autoComplete="off" />
                <SelectField label="Game" value={mode} onChange={e => { setMode(e.target.value); setAlgo(modeById(e.target.value).algos[0][0]); }}>
                  {MODES.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
                </SelectField>
                <SelectField label="Algorithm" value={algo} onChange={e => setAlgo(e.target.value)}>
                  {modeById(mode).algos.map(([id, l]) => <option key={id} value={id}>{l}</option>)}
                </SelectField>
                <ErrorBox>{err}</ErrorBox>
                <PixelButton type="submit" variant="clay" disabled={busy}>{busy ? 'LOADING...' : '▶ LAUNCH & GET CODE'}</PixelButton>
                <p className="font-body text-xl text-ink/60">You get a 6-character join code to send to your students. You only see the scores of explorers who join with it — never their practice runs.</p>
              </form>
            </Panel>
            <Panel title="MY CONTESTS" accent="#D4A359">
              {sorted.length === 0 ? <Empty>No contests yet.</Empty> : (
                <ul className="flex flex-col gap-2">{sorted.map(c => (
                  <li key={c.id}><button onClick={() => { sfx.select(); setSel(c.id); }}
                    className={`w-full text-left p-3 border-4 flex items-center justify-between gap-2 ${current?.id === c.id ? 'border-ochre bg-panel2' : 'border-line bg-bg hover:border-ink/40'}`}>
                    <span><span className="font-arcade text-[9px] text-ink leading-relaxed block">{c.title}</span><span className="font-body text-lg text-ink/60">{c.id} · {modeName(c.mode)}</span></span>
                    <Tag color={c.status === 'live' ? '#6E8B6B' : '#5C5346'}>{c.status === 'live' ? 'LIVE' : 'END'}</Tag>
                  </button></li>))}</ul>
              )}
            </Panel>
          </div>
          {current ? <ContestBoard key={current.id} contest={current} onRelaunch={c => launch(c.title, c.mode, c.algorithm)} />
            : <Panel title="SCOREBOARD"><Empty>Launch a contest to see scores here.</Empty></Panel>}
        </div>
      )}

      {tab === 'students' && <StudentsTab contests={contests} byContest={byContest} />}

      {tab === 'play' && (
        <>
          <GamePicker title="PLAY ANY GAME — TEST IT YOURSELF" accent="#A67B5B" cta="▶ START TEST RUN" onStart={g => onPlay({ ...g, contest: null })} />
          <p className="font-body text-xl text-ink/60">Test runs are not saved and never appear on any scoreboard.</p>
        </>
      )}
    </div>
  );
}
