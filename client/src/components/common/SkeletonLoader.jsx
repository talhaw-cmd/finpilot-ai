export function SkeletonCard() {
  return (
    <div className="p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-3">
      <div className="h-3.5 w-24 rounded bg-slate-200 dark:bg-slate-800 animate-pulse" />
      <div className="h-7 w-36 rounded bg-slate-200 dark:bg-slate-800 animate-pulse" />
      <div className="h-3 w-28 rounded bg-slate-100 dark:bg-slate-800/70 animate-pulse" />
    </div>
  );
}

export function SkeletonTableRows({ rows = 5 }) {
  return (
    <div className="space-y-3 p-4">
      {Array.from({ length: rows }).map((_, idx) => (
        <div key={idx} className="flex items-center justify-between gap-4 py-2">
          <div className="h-4 w-1/3 rounded bg-slate-200 dark:bg-slate-800 animate-pulse" />
          <div className="h-4 w-1/5 rounded bg-slate-100 dark:bg-slate-800/70 animate-pulse" />
          <div className="h-4 w-1/6 rounded bg-slate-200 dark:bg-slate-800 animate-pulse" />
        </div>
      ))}
    </div>
  );
}
