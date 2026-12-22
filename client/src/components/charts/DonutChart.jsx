import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts'

const DEFAULT_COLORS = ['#0F6B66', '#E8871E', '#C0392B', '#98A2B3']

export default function DonutChart({ data, colors = DEFAULT_COLORS, height = 200 }) {
  const total = data.reduce((sum, d) => sum + d.value, 0)

  return (
    <div style={{ height }} className="relative">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie data={data} dataKey="value" nameKey="name" innerRadius="60%" outerRadius="90%" paddingAngle={2}>
            {data.map((_, i) => (
              <Cell key={i} fill={colors[i % colors.length]} />
            ))}
          </Pie>
          <Tooltip formatter={(value) => value.toLocaleString()} />
        </PieChart>
      </ResponsiveContainer>
      <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
        <span className="font-display text-2xl font-semibold text-ink">{total.toLocaleString()}</span>
        <span className="text-[11px] text-ink-faint">Total</span>
      </div>
    </div>
  )
}
