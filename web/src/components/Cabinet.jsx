import { useTheme } from '../context/Theme';

const pad = n => String(Math.max(0, Math.min(99999, n))).padStart(5, '0');

function HudBtn({ onClick, children, title }) {
  return (
    <button onClick={onClick} title={title}
      className="font-arcade text-[8px] sm:text-[9px] px-2 py-2 bg-panel2 text-ink border-4 border-shadow shadow-[3px_3px_0_var(--shadow)] active:translate-x-[3px] active:translate-y-[3px] active:shadow-none hover:bg-line/40 whitespace-nowrap">
      {children}
    </button>
  );
}

// Arcade cabinet: bezel + top HUD (1UP · theme/sound/logout · CREDIT) + screen. `score` is the player's own points (omit to hide 1UP).
export default function Cabinet({ children, score, credit = 'CREDIT 00', creditBlink = true, onLogout, who }) {
  const { theme, toggleTheme, sound, toggleSound } = useTheme();
  return (
    <div className="min-h-screen bg-bg p-2 sm:p-4">
      <div className="cabinet mx-auto max-w-6xl min-h-[calc(100vh-1rem)] sm:min-h-[calc(100vh-2rem)] flex flex-col p-2 sm:p-4">
        <div className="screen flex-1 flex flex-col">
          <div className="grid grid-cols-[1fr_auto] md:grid-cols-[1fr_auto_1fr] gap-x-4 gap-y-3 items-center px-3 sm:px-5 py-3 border-b-4 border-shadow bg-panel/60 font-arcade text-[9px] sm:text-[11px]">
            <div>
              {score != null && <>
                <div className="text-terra blink-slow">1UP</div>
                <div className="mt-1 text-ink tabular-nums">{pad(score)}</div>
              </>}
            </div>
            <div className="col-span-2 md:col-span-1 flex flex-wrap justify-center gap-2 order-last md:order-none">
              <HudBtn onClick={toggleTheme} title="Switch light / dark theme">{theme === 'dark' ? '☀ LIGHT' : '☾ DARK'}</HudBtn>
              <HudBtn onClick={toggleSound} title="Toggle sound">SND {sound ? 'ON' : 'OFF'}</HudBtn>
              {onLogout && <HudBtn onClick={onLogout} title="Log out">LOGOUT ⏻</HudBtn>}
            </div>
            <div className="text-right">
              <div className={`text-ochre ${creditBlink ? 'blink' : ''}`}>{credit}</div>
              {who && <div className="mt-1 text-ink/60 text-[8px] truncate max-w-[160px] ml-auto">{who}</div>}
            </div>
          </div>
          <main className="flex-1 flex flex-col px-3 sm:px-6 py-5 sm:py-8">{children}</main>
        </div>
      </div>
    </div>
  );
}
