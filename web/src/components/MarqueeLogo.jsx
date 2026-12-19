function Bulbs({ n = 26, rev }) {
  return (
    <div className={`flex justify-between px-1 ${rev ? 'bulbs-rev' : ''}`} aria-hidden="true">
      {Array.from({ length: n }, (_, i) => <span key={i} className="bulb" style={{ '--i': i }} />)}
    </div>
  );
}

function Word({ text, offset = 0 }) {
  return (
    <div className="flex gap-[0.08em]">
      {[...text].map((ch, i) => (
        <span key={i} className="letter" style={{ '--i': i + offset }}>{ch}</span>
      ))}
    </div>
  );
}

// KERNEL ARCADE sign: counter-chasing pixel lights, amber glow pulse, diagonal sheen, bouncing/flickering letters.
export default function MarqueeLogo() {
  return (
    <div className="relative mx-auto w-full max-w-3xl bg-panel border-4 border-shadow shadow-[8px_8px_0_var(--shadow)] glow-pulse overflow-hidden">
      <div className="border-4 border-line m-1 p-3 sm:p-4 flex flex-col gap-3 bg-panel2">
        <Bulbs />
        <div className="relative overflow-hidden px-2 py-5 sm:py-8 bg-bg border-4 border-shadow">
          <h1 className="font-arcade text-ochre flex flex-wrap justify-center items-center gap-x-[0.6em] gap-y-3 leading-none
                         text-[clamp(22px,6.4vw,58px)] [text-shadow:4px_4px_0_#B85D43] sm:[text-shadow:5px_5px_0_#B85D43]"
              aria-label="Kernel Arcade">
            <Word text="KERNEL" />
            <Word text="ARCADE" offset={6} />
          </h1>
          <div className="sheen" />
        </div>
        <Bulbs rev />
      </div>
    </div>
  );
}
