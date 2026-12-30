export function LoadingShimmer() {
  return (
    <div className="min-h-screen w-full psl-nebula-bg px-6 py-8">
      <div className="mx-auto max-w-7xl space-y-6">
        <div className="flex items-center justify-between border-b border-slate-800/80 pb-5">
          <div className="h-8 w-36 rounded-lg psl-shimmer" />
          <div className="flex gap-3">
            <div className="h-9 w-28 rounded-lg psl-shimmer" />
            <div className="h-9 w-36 rounded-lg psl-shimmer" />
          </div>
        </div>
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-7">
            <div className="h-12 w-4/5 rounded-xl psl-shimmer" />
            <div className="h-6 w-2/3 rounded-lg psl-shimmer" />
            <div className="h-24 w-full rounded-xl psl-shimmer" />
          </div>
          <div className="h-80 rounded-2xl psl-shimmer lg:col-span-5" />
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="h-24 rounded-xl psl-shimmer" />
          ))}
        </div>
      </div>
    </div>
  );
}
