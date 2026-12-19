import { useState } from 'react';
import { motion } from 'framer-motion';
import { Panel, PixelButton, Field, PasswordField, ErrorBox, Tabs } from '../components/PixelUI';
import { Pixels, PacMan, Ghost } from '../components/Sprites';
import { ROLES } from '../lib/catalog';
import { useAuth, niceError } from '../context/Auth';
import { sfx } from '../lib/sfx';

const ICON = {
  student: <PacMan frame={1} px={4} />,
  mentor: <Ghost color="#A67B5B" px={4} />,
};

function RoleCard({ role, i, onPick }) {
  const r = ROLES[role];
  return (
    <motion.button initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.12, type: 'spring', stiffness: 220, damping: 20 }}
      whileHover={{ y: -6 }} onClick={() => { sfx.select(); onPick(role); }}
      className="text-left bg-panel border-4 border-line shadow-[6px_6px_0_var(--shadow)] hover:border-ochre p-5 flex flex-col gap-4 active:translate-x-1 active:translate-y-1 active:shadow-none">
      <div className="flex items-center justify-between">
        <span className="font-arcade text-[8px] px-2 py-1 text-[#141210] border-2 border-shadow" style={{ background: r.accent }}>{r.tag}</span>
        <div className="floaty">{ICON[role]}</div>
      </div>
      <h3 className="font-arcade text-[11px] sm:text-xs leading-relaxed" style={{ color: r.accent }}>{r.title}</h3>
      <p className="font-body text-2xl leading-6 text-ink/80">{r.blurb}</p>
      <span className="font-arcade text-[9px] text-ochre mt-auto blink-slow">▶ PRESS TO ENTER</span>
    </motion.button>
  );
}

function AuthForm({ role, onBack }) {
  const { login, register, resetPassword } = useAuth();
  const r = ROLES[role];
  const [tab, setTab] = useState('login');
  const empty = { name: '', usn: '', email: '', password: '' };
  const [f, setF] = useState(empty);
  const [err, setErr] = useState(''); const [info, setInfo] = useState(''); const [busy, setBusy] = useState(false);
  const set = k => e => setF(s => ({ ...s, [k]: e.target.value }));
  const reg = tab === 'register';

  const submit = async e => {
    e.preventDefault(); setErr(''); setInfo(''); setBusy(true);
    try {
      if (reg) await register({ ...f, role }); else await login(f.email, f.password, role);
      sfx.start();
    } catch (ex) { sfx.error(); setErr(niceError(ex)); } finally { setBusy(false); }
  };

  const forgot = async () => {
    setErr(''); setInfo('');
    if (!f.email.trim()) { sfx.error(); setErr('TYPE YOUR EMAIL FIRST, THEN PRESS FORGOT PASSWORD'); return; }
    try { await resetPassword(f.email); sfx.coin(); setInfo('RESET LINK SENT — CHECK YOUR INBOX (AND SPAM)'); }
    catch (ex) { sfx.error(); setErr(niceError(ex)); }
  };

  return (
    <motion.div initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} className="w-full max-w-lg mx-auto">
      <Panel title={r.title} accent={r.accent} right={<span className="font-arcade text-[8px] text-ink/60">{r.tag}</span>}>
        <Tabs tabs={[['login', 'LOGIN'], ['register', 'REGISTER']]} value={tab} onChange={t => { setTab(t); setF(empty); setErr(''); }} />
        {/* key → a fresh form (no leftover values) every time the tab changes; autocomplete is off on register so the browser can't pre-fill saved logins */}
        <form key={tab} onSubmit={submit} autoComplete={reg ? 'off' : 'on'} className="flex flex-col gap-4">
          {reg && <Field label="Your name" name="ka-name" autoComplete="off" value={f.name} onChange={set('name')} required maxLength={30} placeholder="Ada Lin" />}
          {reg && role === 'student' && <Field label="USN" name="ka-usn" autoComplete="off" value={f.usn} onChange={set('usn')} required maxLength={20} placeholder="1DS23CS001" />}
          <Field label="Email" type="email" name={reg ? 'ka-new-email' : 'email'} autoComplete={reg ? 'off' : 'username'} value={f.email} onChange={set('email')} required autoCapitalize="none" autoCorrect="off" spellCheck={false} placeholder="you@college.edu" />
          <PasswordField label={reg ? 'Create a password' : 'Password'} name={reg ? 'ka-new-password' : 'password'} autoComplete={reg ? 'new-password' : 'current-password'}
            value={f.password} onChange={set('password')} required minLength={6} autoCapitalize="none" autoCorrect="off" spellCheck={false} placeholder="6+ characters" />
          {!reg && <button type="button" onClick={forgot} className="self-start font-arcade text-[8px] text-ochre underline underline-offset-4 hover:text-ink">FORGOT PASSWORD?</button>}
          <ErrorBox>{err}</ErrorBox>
          {info && <div className="font-arcade text-[9px] leading-relaxed text-[#141210] bg-sage border-4 border-shadow p-3">{info}</div>}
          <div className="flex gap-3 pt-1">
            <PixelButton type="button" variant="ghost" sound="back" onClick={onBack}>◀ BACK</PixelButton>
            <PixelButton type="submit" disabled={busy} className="flex-1">{busy ? 'LOADING...' : reg ? 'CREATE PLAYER ▶' : 'PLAYER LOGIN ▶'}</PixelButton>
          </div>
        </form>
      </Panel>
    </motion.div>
  );
}

export default function AuthScreen({ role, onPick, onBack }) {
  return (
    <div className="flex-1 flex flex-col justify-center gap-8">
      <div className="text-center">
        <h2 className="font-arcade text-sm sm:text-xl text-ochre [text-shadow:3px_3px_0_#B85D43]">{role ? ROLES[role].title : 'SELECT YOUR PLAYER'}</h2>
        {!role && <p className="font-body text-2xl text-ink/70 mt-3">Credit accepted — choose a panel to log in</p>}
      </div>
      {role ? <AuthForm role={role} onBack={onBack} /> : (
        <div className="grid md:grid-cols-2 gap-5 max-w-3xl mx-auto w-full">
          {['student', 'mentor'].map((r, i) => <RoleCard key={r} role={r} i={i} onPick={onPick} />)}
        </div>
      )}
    </div>
  );
}
