import { useCallback, useEffect, useRef, useState } from 'react';
import Cabinet from './components/Cabinet';
import TitleScreen from './components/TitleScreen';
import { Pixels } from './components/Sprites';
import AuthScreen from './screens/AuthScreen';
import StudentHome from './screens/StudentHome';
import MentorHome from './screens/MentorHome';
import GameFrame from './screens/GameFrame';
import SetupNeeded from './screens/SetupNeeded';
import { useAuth } from './context/Auth';
import { firebaseReady } from './lib/firebase';

const INITIAL = { started: false, authRole: null, tab: null, game: null };

function Loading() {
  return (
    <div className="flex-1 flex flex-col items-center justify-center gap-4">
      <Pixels px={5} colors={{ X: '#D4A359' }} rows={['.XXXX.', 'XXXXXX', 'XXXXXX', 'XXXXXX', '.XXXX.']} className="floaty" />
      <p className="font-arcade text-[10px] text-ochre blink">LOADING...</p>
    </div>
  );
}

export default function App() {
  const { user, profile, booting, logout } = useAuth();

  // In-app navigation lives in the browser history, so the browser's ← button (and swipe-back) steps back one screen.
  const [nav, setNav] = useState(() => window.history.state?.ka || INITIAL);
  const navRef = useRef(nav);
  useEffect(() => {
    window.history.replaceState({ ka: navRef.current }, '');
    const onPop = e => { const n = e.state?.ka || INITIAL; navRef.current = n; setNav(n); };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);
  const go = useCallback(patch => {
    const next = { ...navRef.current, ...patch };
    navRef.current = next; window.history.pushState({ ka: next }, ''); setNav(next);
  }, []);
  const replace = useCallback(patch => {
    const next = { ...navRef.current, ...patch };
    navRef.current = next; window.history.replaceState({ ka: next }, ''); setNav(next);
  }, []);
  const back = useCallback(() => {
    if (window.history.length > 1) window.history.back(); else replace({ authRole: null, game: null });
  }, [replace]);

  const [points, setPoints] = useState(0);
  const setHud = useCallback(v => setPoints(v), []);

  if (!nav.started) return <TitleScreen onStart={() => go({ started: true })} />;

  const signedIn = user && profile;
  const isMentor = profile?.role === 'mentor';
  let body;
  if (!firebaseReady) body = <SetupNeeded />;
  else if (booting) body = <Loading />;
  else if (!signedIn) body = <AuthScreen role={nav.authRole} onPick={r => go({ authRole: r })} onBack={back} />;
  else if (nav.game) body = <GameFrame key={`${nav.game.mode}-${nav.game.algorithm}-${nav.game.contest?.id || 'p'}`} profile={profile} game={nav.game} onExit={back} />;
  else if (isMentor) body = <MentorHome profile={profile} onPlay={g => go({ game: g })} setHud={setHud} tab={nav.tab || 'contests'} setTab={t => go({ tab: t })} />;
  else body = <StudentHome profile={profile} onPlay={g => go({ game: g })} setHud={setHud} tab={nav.tab || 'play'} setTab={t => go({ tab: t })} />;

  return (
    <Cabinet score={signedIn && !isMentor ? points : undefined} credit="CREDIT 01" creditBlink={false}
      who={signedIn ? profile.name.toUpperCase() : undefined}
      onLogout={signedIn ? () => { logout(); replace({ authRole: null, game: null, tab: null }); } : undefined}>
      {body}
    </Cabinet>
  );
}
