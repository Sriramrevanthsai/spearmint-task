export default function LoadingSkeleton() {
  return (
    <div className="space-y-4" aria-live="polite">
      <div className="h-10 w-full rounded-xl bg-slate-800/60 animate-pulse" />
      <div className="h-24 w-full rounded-xl bg-slate-800/60 animate-pulse" />
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="h-28 rounded-xl bg-slate-800/60 animate-pulse" />
        <div className="h-28 rounded-xl bg-slate-800/60 animate-pulse" />
      </div>
      <div className="mt-4 text-sm text-slate-300/80">Finding products…</div>
      <div className="text-sm text-slate-300/60">Comparing specifications…</div>
    </div>
  );
}

