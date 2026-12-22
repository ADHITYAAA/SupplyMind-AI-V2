export function StatCardSkeleton() {
  return (
    <div className="animate-pulse rounded-lg border border-line bg-white px-5 py-4">
      <div className="flex items-center gap-2.5">
        <div className="h-8 w-8 rounded-md bg-line" />
        <div className="h-3 w-16 rounded bg-line" />
      </div>
      <div className="mt-3 h-8 w-20 rounded bg-line" />
    </div>
  )
}

export function DashboardSkeleton({ statCards = 4 }) {
  return (
    <div className="flex flex-col gap-6">
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        {Array.from({ length: statCards }).map((_, i) => (
          <StatCardSkeleton key={i} />
        ))}
      </div>
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {[0, 1].map((i) => (
          <div key={i} className="animate-pulse rounded-lg border border-line bg-white p-5">
            <div className="mb-4 h-3 w-24 rounded bg-line" />
            <div className="h-40 rounded bg-line/60" />
          </div>
        ))}
      </div>
    </div>
  )
}
