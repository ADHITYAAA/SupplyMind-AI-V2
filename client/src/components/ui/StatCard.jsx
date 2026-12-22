import NavIcon from '../layout/NavIcon'
import Sparkline from '../charts/Sparkline'
import { useCountUp } from '../../hooks/useCountUp'

const TONE_STYLES = {
  ink: { text: 'text-ink', badgeBg: 'bg-navy/10', badgeText: 'text-navy', line: '#17233F' },
  signal: { text: 'text-signal', badgeBg: 'bg-signal-soft', badgeText: 'text-signal', line: '#E8871E' },
  teal: { text: 'text-teal', badgeBg: 'bg-teal-soft', badgeText: 'text-teal', line: '#0F6B66' },
  brick: { text: 'text-brick', badgeBg: 'bg-brick-soft', badgeText: 'text-brick', line: '#C0392B' }
}

export default function StatCard({ label, value, hint, tone = 'ink', delta, icon }) {
  const styles = TONE_STYLES[tone] || TONE_STYLES.ink
  const animatedValue = useCountUp(value)

  return (
    <div className="group rounded-lg border border-line bg-white px-5 py-4 shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md">
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-2.5">
          {icon && (
            <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-md ${styles.badgeBg} ${styles.badgeText}`}>
              <NavIcon name={icon} className="h-4 w-4" />
            </span>
          )}
          <p className="text-xs font-medium uppercase tracking-wide text-ink-faint">{label}</p>
        </div>
        {delta && delta.percent !== null && (
          <span
            className={`shrink-0 rounded-full px-1.5 py-0.5 text-[11px] font-medium ${
              delta.percent >= 0 ? 'bg-teal-soft text-teal' : 'bg-brick-soft text-brick'
            }`}
            title={`${delta.current} this month vs ${delta.previous} last month`}
          >
            {delta.percent >= 0 ? '+' : ''}
            {delta.percent}%
          </span>
        )}
      </div>

      <div className="mt-2 flex items-end justify-between gap-2">
        <div>
          <p className={`font-display text-3xl font-semibold ${styles.text}`}>{animatedValue}</p>
          {hint && <p className="mt-1 text-xs text-ink-soft">{hint}</p>}
          {delta && delta.percent === null && delta.current > 0 && (
            <p className="mt-1 text-xs text-ink-faint">{delta.current} new this month</p>
          )}
        </div>
        {delta?.trend && <Sparkline data={delta.trend} color={styles.line} />}
      </div>
    </div>
  )
}
