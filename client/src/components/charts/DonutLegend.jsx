export default function DonutLegend({ data, colors }) {
  return (
    <div className="mt-3 flex flex-col gap-1.5">
      {data.map((d, i) => (
        <div key={d.name} className="flex items-center justify-between text-xs">
          <span className="flex items-center gap-1.5 text-ink-soft">
            <span className="h-2.5 w-2.5 rounded-full" style={{ background: colors[i % colors.length] }} />
            {d.name}
          </span>
          <span className="font-medium text-ink">{d.value.toLocaleString()}</span>
        </div>
      ))}
    </div>
  )
}
