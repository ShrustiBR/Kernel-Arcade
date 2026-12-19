import { useState } from 'react';
import { sfx } from '../lib/sfx';

const base = 'font-arcade uppercase border-4 border-shadow select-none transition-transform active:translate-x-1 active:translate-y-1 active:!shadow-none disabled:opacity-45 disabled:pointer-events-none';
const VARIANT = {
  primary: 'bg-ochre text-[#141210] shadow-[4px_4px_0_var(--shadow)] hover:brightness-110',
  danger: 'bg-terra text-[#F7F2E7] shadow-[4px_4px_0_var(--shadow)] hover:brightness-110',
  sage: 'bg-sage text-[#141210] shadow-[4px_4px_0_var(--shadow)] hover:brightness-110',
  clay: 'bg-clay text-[#141210] shadow-[4px_4px_0_var(--shadow)] hover:brightness-110',
  ghost: 'bg-panel2 text-ink shadow-[4px_4px_0_var(--shadow)] hover:bg-line/40'
};
const SIZE = { sm: 'text-[9px] px-3 py-2', md: 'text-[10px] sm:text-xs px-4 py-3', lg: 'text-xs sm:text-sm px-6 py-4' };

export function PixelButton({ variant = 'primary', size = 'md', className = '', onClick, sound = 'click', ...p }) {
  return (
    <button {...p} className={`${base} ${VARIANT[variant]} ${SIZE[size]} ${className}`}
      onClick={e => { sfx[sound]?.(); onClick?.(e); }} />
  );
}

export function Panel({ title, accent, right, children, className = '' }) {
  return (
    <section className={`bg-panel border-4 border-line shadow-[5px_5px_0_var(--shadow)] ${className}`}>
      {(title || right) && (
        <header className="flex items-center justify-between gap-3 px-4 py-3 border-b-4 border-line bg-panel2">
          <h2 className="font-arcade text-[10px] sm:text-xs leading-relaxed" style={{ color: accent || 'var(--ink)' }}>{title}</h2>
          {right}
        </header>
      )}
      <div className="p-4">{children}</div>
    </section>
  );
}

export function Field({ label, ...p }) {
  return (
    <label className="block">
      <span className="font-arcade text-[9px] text-ink/70 uppercase">{label}</span>
      <input {...p} className="mt-2 w-full bg-bg text-ink font-body text-2xl px-3 py-2 border-4 border-line focus:border-ochre outline-none placeholder:text-ink/30" />
    </label>
  );
}

export function SelectField({ label, children, ...p }) {
  return (
    <label className="block">
      <span className="font-arcade text-[9px] text-ink/70 uppercase">{label}</span>
      <select {...p} className="mt-2 w-full bg-bg text-ink font-body text-2xl px-3 py-2 border-4 border-line focus:border-ochre outline-none">{children}</select>
    </label>
  );
}

export function Stat({ label, value, accent = 'var(--ochre)' }) {
  return (
    <div className="bg-panel2 border-4 border-line p-3 shadow-[4px_4px_0_var(--shadow)]">
      <div className="font-arcade text-[8px] sm:text-[9px] text-ink/60 uppercase">{label}</div>
      <div className="font-arcade text-base sm:text-xl mt-2" style={{ color: accent }}>{value}</div>
    </div>
  );
}

export function Tabs({ tabs, value, onChange }) {
  return (
    <div className="flex flex-wrap gap-2 mb-4">
      {tabs.map(([id, label]) => (
        <button key={id} onClick={() => { sfx.select(); onChange(id); }}
          className={`font-arcade text-[9px] sm:text-[10px] px-3 py-3 border-4 border-shadow uppercase ${value === id ? 'bg-ochre text-[#141210] shadow-[3px_3px_0_var(--shadow)]' : 'bg-panel2 text-ink/70 hover:text-ink'}`}>
          {label}
        </button>
      ))}
    </div>
  );
}

export function Tag({ children, color = 'var(--clay)' }) {
  return <span className="font-arcade text-[8px] px-2 py-1 border-2 border-shadow text-[#141210] whitespace-nowrap" style={{ background: color }}>{children}</span>;
}

export function ErrorBox({ children }) {
  if (!children) return null;
  return <div role="alert" className="font-arcade text-[9px] leading-relaxed text-[#F7F2E7] bg-terra border-4 border-shadow p-3">{children}</div>;
}

export function Empty({ children }) {
  return <p className="font-body text-2xl text-ink/60 py-6 text-center">{children}</p>;
}

export function CopyButton({ text, label = 'COPY' }) {
  const [done, setDone] = useState(false);
  return (
    <PixelButton size="sm" variant="ghost" onClick={async () => {
      try { await navigator.clipboard.writeText(text); setDone(true); setTimeout(() => setDone(false), 1500); } catch { /* */ }
    }}>{done ? 'COPIED ✓' : label}</PixelButton>
  );
}

export function PasswordField({ label, ...p }) {
  const [show, setShow] = useState(false);
  return (
    <label className="block">
      <span className="font-arcade text-[9px] text-ink/70 uppercase">{label}</span>
      <div className="mt-2 relative">
        <input {...p} type={show ? 'text' : 'password'}
          className="w-full bg-bg text-ink font-body text-2xl pl-3 pr-14 py-2 border-4 border-line focus:border-ochre outline-none placeholder:text-ink/30" />
        <button type="button" onClick={() => { sfx.click(); setShow(v => !v); }} aria-label={show ? 'Hide password' : 'Show password'} title={show ? 'Hide password' : 'Show password'}
          className="absolute right-0 top-0 h-full w-12 grid place-items-center text-ink/80 hover:text-ochre border-l-4 border-line bg-panel2">
          <svg width="24" height="24" viewBox="0 0 12 12" shapeRendering="crispEdges" fill="currentColor" aria-hidden="true">
            <path d="M3 4h6v1H3zM2 5h1v2H2zM9 5h1v2H9zM3 7h6v1H3zM5 5h2v2H5z" />
            {!show && <path d="M2 10h1v-1h1V8h1V7h1V6h1V5h1V4h1V3h1V2h-1v1H9v1H8v1H7v1H6v1H5v1H4v1H3z" />}
          </svg>
        </button>
      </div>
    </label>
  );
}
