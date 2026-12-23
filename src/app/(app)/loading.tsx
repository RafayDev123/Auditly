export default function AppLoading() {
  return (
    <div className="space-y-6" role="status" aria-label="Loading">
      <div className="space-y-2">
        <div className="h-8 w-56 max-w-full animate-pulse rounded-lg bg-[var(--muted)]" />
        <div className="h-4 w-80 max-w-full animate-pulse rounded bg-[var(--muted)]" />
      </div>
      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <div key={index} className="surface h-28 animate-pulse p-5" />
        ))}
      </div>
      <div className="surface h-72 animate-pulse" />
      <span className="sr-only">Loading your workspace…</span>
    </div>
  );
}
