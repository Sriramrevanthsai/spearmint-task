export default function Sidebar({ recent }) {
  return (
    <aside className="hidden lg:block">
      <div className="rounded-3xl border border-white/10 bg-white/5 p-5">
        <div className="text-sm font-semibold text-white/80">Recent Searches</div>
        <div className="mt-3 space-y-2">
          {recent.length ? (
            recent.slice(0, 5).map((r, idx) => (
              <div key={idx} className="rounded-2xl bg-white/5 px-3 py-2 text-sm text-white/70">
                {r}
              </div>
            ))
          ) : (
            <div className="text-sm text-white/50">No recent searches</div>
          )}
        </div>
      </div>
    </aside>
  );
}

