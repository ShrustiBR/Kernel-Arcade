import { useEffect, useRef, useState } from 'react';
import { Ghost, PacMan } from './Sprites';

const GHOSTS = ['#B85D43', '#6E8B6B', '#A67B5B', '#9E6B6B']; // terracotta, sage, clay, dusty rose
const PAC = 45, GH = 42, GAP = 54;

// One horizontal corridor. Pac-Man eats the pellets left→right with 4 ghosts in single file behind him,
// hits the power pellet, then turns around on the SAME path and chases the (now scared, blinking) ghosts back.
export default function ChaseTrack() {
  const track = useRef(null), pac = useRef(null), power = useRef(null);
  const ghostEls = useRef([]), pelletEls = useRef([]);
  const [pellets, setPellets] = useState(14);
  const [tick, setTick] = useState(0);
  const [phase, setPhase] = useState('fwd'); // fwd | back
  const [eaten, setEaten] = useState([false, false, false, false]);
  const phaseRef = useRef('fwd');

  // size the pellet row to the corridor
  useEffect(() => {
    const fit = () => setPellets(Math.max(6, Math.floor(((track.current?.clientWidth || 700) - 150) / 34)));
    fit(); const ro = new ResizeObserver(fit); ro.observe(track.current); return () => ro.disconnect();
  }, []);

  // sprite animation clock (mouth chomp, ghost feet, scared flashing)
  useEffect(() => { const t = setInterval(() => setTick(n => n + 1), 120); return () => clearInterval(t); }, []);

  // movement loop — positions are written straight to the DOM (no per-frame React renders)
  useEffect(() => {
    let raf, last = performance.now(), mode = 'fwd', turn = 0;
    let x = 0; const gx = [0, 0, 0, 0]; const gone = [false, false, false, false];
    const frame = now => {
      const dt = Math.min((now - last) / 1000, 0.05); last = now;
      const W = track.current?.clientWidth || 700;
      const v = W / 6.5, maxX = W - PAC - 34;
      if (mode === 'fwd') {
        x += v * dt; gx.forEach((_, i) => { gx[i] = x - (i + 1) * GAP; });
        if (x >= maxX) { x = maxX; mode = 'turn'; turn = 0.55; phaseRef.current = 'back'; setPhase('back'); }
      } else if (mode === 'turn') {
        turn -= dt; if (turn <= 0) mode = 'back';
      } else {
        x -= v * dt;
        gx.forEach((_, i) => {
          if (gone[i]) return; gx[i] -= v * 0.55 * dt;
          if (x <= gx[i] + 26) { gone[i] = true; setEaten(e => e.map((b, k) => (k === i ? true : b))); }
        });
        if (x <= 0) { // lap complete → reset
          mode = 'fwd'; x = 0; gone.fill(false); phaseRef.current = 'fwd'; setPhase('fwd'); setEaten([false, false, false, false]);
        }
      }
      if (pac.current) pac.current.style.transform = `translateX(${x}px)`;
      ghostEls.current.forEach((el, i) => { if (el) el.style.transform = `translateX(${gx[i]}px)`; });
      const center = x + PAC / 2;
      pelletEls.current.forEach(el => { if (el) el.style.visibility = (mode === 'fwd' && Number(el.dataset.x) > center) ? 'visible' : 'hidden'; });
      if (power.current) power.current.style.visibility = mode === 'fwd' ? 'visible' : 'hidden';
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, []);

  const scared = phase === 'back';
  const flash = tick % 4 < 2;
  return (
    <div className="w-full max-w-4xl mx-auto">
      <div ref={track} className="relative h-[84px] sm:h-[92px] overflow-hidden border-y-[6px] border-rail bg-bg"
           style={{ boxShadow: 'inset 0 6px 0 var(--shadow), inset 0 -6px 0 var(--shadow)' }}>
        {/* double olive rails */}
        <div className="absolute inset-x-0 top-[6px] h-[3px] bg-rail/70" /><div className="absolute inset-x-0 bottom-[6px] h-[3px] bg-rail/70" />

        {/* pellets (cream) + golden power pellet at the right end */}
        {Array.from({ length: pellets }, (_, i) => {
          const px = 44 + i * 34;
          return <span key={i} ref={el => { pelletEls.current[i] = el; }} data-x={px}
            className="absolute top-1/2 w-[6px] h-[6px] -mt-[3px] bg-ink" style={{ left: px - 3 }} />;
        })}
        <span ref={power} className="absolute top-1/2 right-[12px] w-4 h-4 -mt-2 bg-ochre border-2 border-shadow blink" />

        {/* ghosts, single file */}
        {GHOSTS.map((c, i) => (
          <div key={c} ref={el => { ghostEls.current[i] = el; }} className="absolute top-1/2 -mt-[22px] left-0 will-change-transform"
               style={{ width: GH, visibility: eaten[i] ? 'hidden' : 'visible' }}>
            <Ghost color={c} frame={tick} look={scared ? -1 : 1} scared={scared} flash={flash} />
          </div>
        ))}
        {/* Pac-Man */}
        <div ref={pac} className="absolute top-1/2 -mt-[23px] left-0 will-change-transform" style={{ width: PAC }}>
          <PacMan frame={[0, 1, 2, 1][tick % 4]} flip={scared} />
        </div>
      </div>
    </div>
  );
}
