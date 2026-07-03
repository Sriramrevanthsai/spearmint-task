export default function ProductCard({ title, price, rating, why, best, onBuy }) {
  return (
    <div className="group relative overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-b from-white/5 to-white/0 p-5 shadow-sm">
      <div className="absolute -right-16 -top-16 h-32 w-32 rounded-full bg-fuchsia-500/10 blur-2xl" />
      <div className="relative">
        {best ? (
          <div className="inline-flex items-center gap-2 rounded-full bg-fuchsia-500/15 px-3 py-1 text-xs font-semibold text-fuchsia-200">
            <span className="h-2 w-2 rounded-full bg-fuchsia-400" />
            ⭐ Best Match
          </div>
        ) : (
          <div className="inline-flex items-center gap-2 rounded-full bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-200">
            <span className="h-2 w-2 rounded-full bg-emerald-400" />
            Alternative
          </div>
        )}

        <h3 className="mt-3 text-lg font-bold text-white">{title}</h3>

        <div className="mt-2 flex items-center justify-between text-sm text-white/80">
          <div className="flex items-center gap-2">
            <span className="text-amber-300">★</span>
            <span>{rating?.toFixed ? rating.toFixed(1) : rating}</span>
          </div>
          <div className="font-semibold text-white">${price}</div>
        </div>

        <ul className="mt-4 space-y-2 text-sm text-white/70">
          {why?.slice(0, 4).map((w, idx) => (
            <li key={idx} className="flex gap-2">
              <span className="mt-1 h-1.5 w-1.5 rounded-full bg-fuchsia-300/80" />
              <span>{w}</span>
            </li>
          ))}
        </ul>

        <div className="mt-5 flex items-center justify-between">
          <button
            onClick={onBuy}
            className="rounded-xl bg-fuchsia-500 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-fuchsia-400"
          >
            Buy
          </button>
          <div className="text-xs text-white/50">AI Confidence: 95% match</div>
        </div>
      </div>
    </div>
  );
}

