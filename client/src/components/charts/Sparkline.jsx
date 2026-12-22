import { Line, LineChart, ResponsiveContainer } from 'recharts'

export default function Sparkline({ data, color = '#E8871E', height = 36 }) {
  if (!data || data.length < 2) return null
  return (
    <div style={{ height, width: 80 }}>
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data.map((value, i) => ({ i, value }))}>
          <Line type="monotone" dataKey="value" stroke={color} strokeWidth={2} dot={false} isAnimationActive={false} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}
