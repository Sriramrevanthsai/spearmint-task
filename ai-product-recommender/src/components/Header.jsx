export default function Header({ dark, onToggleDark }) {
  return (
    <header className="sticky top-0 z-10 border-b border-white/10 bg-[#0b0b12]/70 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-2xl bg-fuchsia-500/20 ring-1 ring-fuchsia-400/30" />
          <div>
            <div className="text-sm text-white/60">AI Product</div>
            <div className="text-lg font-bold text-white">Recommender</div>
          </div>
        </div>

        <button
          onClick={onToggleDark}
          className="rounded-2xl border border-white/10 bg-white/5 px-4 py-2 text-sm font-semibold text-white/80 transition hover:bg-white/10"
        >
          {dark ? '☀️ Light' : '🌙 Dark'}
        </button>
      </div>
    </header>
  );
}

