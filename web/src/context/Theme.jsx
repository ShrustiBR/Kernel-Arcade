import { createContext, useContext, useEffect, useState } from 'react';
import { sfx } from '../lib/sfx';

const Ctx = createContext(null);
export const useTheme = () => useContext(Ctx);
const read = (k, d) => { try { return localStorage.getItem(k) || d; } catch { return d; } };

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(() => read('ka-theme', 'dark'));
  const [sound, setSound] = useState(() => sfx.isOn());

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try { localStorage.setItem('ka-theme', theme); } catch { /* */ }
  }, [theme]);

  const value = {
    theme, sound,
    toggleTheme: () => { sfx.click(); setTheme(t => (t === 'dark' ? 'light' : 'dark')); },
    toggleSound: () => { const v = !sound; sfx.setOn(v); setSound(v); if (v) sfx.click(); }
  };
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
