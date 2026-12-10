import type { ImpulseResult } from '../physics/types'

const W = 520
const H = 168
const PAD = { l: 42, r: 12, t: 10, b: 28 }
const T_MAX_MS = 110
const F_MAX = 420

const x = (ms: number) => PAD.l + (ms / T_MAX_MS) * (W - PAD.l - PAD.r)
const y = (n: number) => H - PAD.b - (n / F_MAX) * (H - PAD.t - PAD.b)

/** Fixed axes (0–110 ms, 0–420 N) so changing Δt visibly reshapes the pulse rather than rescaling the chart. */
export function PulseChart({ pulse, compare }: { pulse: ImpulseResult; compare?: ImpulseResult }) {
  const path = (p: ImpulseResult) => {
    const pts = p.samples.map((s) => `${x(s.t * 1000).toFixed(1)},${y(s.F).toFixed(1)}`)
    const end = x(p.deltaT * 1000)
    return `M${x(0)},${y(0)} L${pts.join(' L')} L${end},${y(0)} Z`
  }
  const yTicks = [0, 100, 200, 300, 400]
  const xTicks = [0, 20, 40, 60, 80, 100]

  return (
    <svg className="pulse-chart" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Force versus time. Duration ${(pulse.deltaT * 1000).toFixed(0)} milliseconds, average force ${pulse.Favg.toFixed(0)} newtons, peak ${pulse.Fpeak.toFixed(0)} newtons, area ${pulse.area.toFixed(2)} newton seconds.`}>
      <defs>
        <linearGradient id="pulseFill" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor="#a8322c" stopOpacity="0.22" />
          <stop offset="100%" stopColor="#a8322c" stopOpacity="0.04" />
        </linearGradient>
      </defs>
      {yTicks.map((v) => (
        <g key={v}>
          <line x1={PAD.l} x2={W - PAD.r} y1={y(v)} y2={y(v)} className="grid" />
          <text x={PAD.l - 8} y={y(v) + 4} textAnchor="end" className="tick">{v}</text>
        </g>
      ))}
      {xTicks.map((v) => (
        <text key={v} x={x(v)} y={H - PAD.b + 18} textAnchor="middle" className="tick">{v}</text>
      ))}
      <text x={W - PAD.r} y={H - 4} textAnchor="end" className="axis">t (ms)</text>
      <text x={10} y={PAD.t + 4} className="axis">F (N)</text>

      {compare && <path d={path(compare)} className="ghost" />}
      <path d={path(pulse)} fill="url(#pulseFill)" className="curve" />

      <line x1={x(0)} x2={x(pulse.deltaT * 1000)} y1={y(pulse.Favg)} y2={y(pulse.Favg)} className="avg" />
      <text x={x(pulse.deltaT * 1000) + 6} y={y(pulse.Favg) + 4} className="avg-label">
        F̄ {pulse.Favg.toFixed(0)} N
      </text>
      {pulse.Fpeak > pulse.Favg * 1.01 && (
        <text x={x((pulse.deltaT * 1000) / 2)} y={Math.max(PAD.t + 10, y(pulse.Fpeak) - 6)} textAnchor="middle" className="peak-label">
          peak {pulse.Fpeak.toFixed(0)} N
        </text>
      )}
    </svg>
  )
}
