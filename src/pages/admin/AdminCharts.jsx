import { useEffect, useRef, useState } from 'react'
import { formatDayKey, formatNumber } from './adminFormat'

/** Headline number with a label and an optional supporting line. */
export function StatTile({ label, value, hint }) {
  return (
    <div className="admin-stat">
      <span className="admin-stat__label">{label}</span>
      <span className="admin-stat__value num">{value}</span>
      {hint && <span className="admin-stat__hint">{hint}</span>}
    </div>
  )
}

function useElementWidth() {
  const ref = useRef(null)
  const [width, setWidth] = useState(0)

  useEffect(() => {
    const el = ref.current
    if (!el) return undefined
    setWidth(el.clientWidth)
    if (typeof ResizeObserver === 'undefined') return undefined
    const observer = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width))
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  return [ref, width]
}

// Bar with only its data-end (top) corners rounded, anchored flat to the baseline.
function barPath(x, y, w, h, r) {
  const radius = Math.min(r, w / 2, h)
  return `M${x},${y + h}V${y + radius}Q${x},${y} ${x + radius},${y}H${x + w - radius}Q${x + w},${y} ${x + w},${y + radius}V${y + h}Z`
}

const CHART_HEIGHT = 140
const AXIS_GAP = 22
const TOP_PAD = 18

/**
 * Single-series daily column chart (one per measure — never a dual axis).
 * Hover/focus any day for its exact count; a table view sits underneath.
 */
export function DailyBarChart({ title, unit, unitOne = unit, data, valueKey }) {
  const [ref, width] = useElementWidth()
  const [hovered, setHovered] = useState(null)

  const values = data.map(d => Number(d[valueKey] || 0))
  const total = values.reduce((sum, v) => sum + v, 0)
  const max = Math.max(...values, 1)
  const plotHeight = CHART_HEIGHT - AXIS_GAP
  const slot = data.length ? width / data.length : 0
  const gap = Math.min(2, slot * 0.3)
  const barWidth = Math.max(slot - gap, 1)
  const labelIndexes = data.length > 1 ? [0, Math.floor((data.length - 1) / 2), data.length - 1] : [0]
  const active = hovered != null ? data[hovered] : null
  const unitFor = value => (Number(value) === 1 ? unitOne : unit)

  return (
    <figure className="admin-chart">
      <figcaption className="admin-chart__head">
        <span className="admin-chart__title">{title}</span>
        <span className="admin-chart__total num">{formatNumber(total)}</span>
      </figcaption>

      <div className="admin-chart__plot" ref={ref} onMouseLeave={() => setHovered(null)}>
        {width > 0 && (
          <svg
            width={width}
            height={CHART_HEIGHT}
            role="img"
            aria-label={`${title}: ${formatNumber(total)} ${unit} over ${data.length} days`}
          >
            <line className="admin-chart__grid" x1="0" x2={width} y1={TOP_PAD + 0.5} y2={TOP_PAD + 0.5} />
            <line className="admin-chart__baseline" x1="0" x2={width} y1={plotHeight + 0.5} y2={plotHeight + 0.5} />

            {values.map((value, i) => {
              const h = (value / max) * (plotHeight - TOP_PAD)
              const x = i * slot + gap / 2
              return (
                <g key={data[i].day}>
                  {h > 0 && (
                    <path
                      className={`admin-chart__bar ${hovered === i ? 'admin-chart__bar--on' : ''}`}
                      d={barPath(x, plotHeight - h, barWidth, h, 4)}
                    />
                  )}
                  <rect
                    className="admin-chart__hit"
                    x={i * slot}
                    y="0"
                    width={slot}
                    height={plotHeight}
                    tabIndex={0}
                    aria-label={`${formatDayKey(data[i].day)}: ${value} ${unitFor(value)}`}
                    onMouseEnter={() => setHovered(i)}
                    onFocus={() => setHovered(i)}
                    onBlur={() => setHovered(null)}
                  />
                </g>
              )
            })}

            {labelIndexes.map((i, n) => {
              // First/last labels hug the plot edges so they never clip.
              const isFirst = n === 0 && labelIndexes.length > 1
              const isLast = n === labelIndexes.length - 1 && labelIndexes.length > 1
              const x = isFirst ? 0 : isLast ? width : i * slot + slot / 2
              return (
                <text
                  key={i}
                  className="admin-chart__axis"
                  x={x}
                  y={CHART_HEIGHT - 6}
                  textAnchor={isFirst ? 'start' : isLast ? 'end' : 'middle'}
                >
                  {formatDayKey(data[i].day)}
                </text>
              )
            })}
            <text className="admin-chart__axis" x={width} y={TOP_PAD - 6} textAnchor="end">{formatNumber(max)}</text>
          </svg>
        )}

        {active && (
          <div
            className="admin-chart__tooltip"
            style={{ left: Math.min(Math.max(hovered * slot + slot / 2, 60), width - 60) }}
          >
            <strong className="num">{formatNumber(active[valueKey])}</strong> {unitFor(active[valueKey])}
            <span>{formatDayKey(active.day)}</span>
          </div>
        )}
      </div>

      <details className="admin-chart__table">
        <summary>Show table</summary>
        <table>
          <thead>
            <tr><th>Day</th><th>{unit.charAt(0).toUpperCase() + unit.slice(1)}</th></tr>
          </thead>
          <tbody>
            {data.map(d => (
              <tr key={d.day}><td>{formatDayKey(d.day)}</td><td className="num">{formatNumber(d[valueKey])}</td></tr>
            ))}
          </tbody>
        </table>
      </details>
    </figure>
  )
}

/** Ranked horizontal bars (single hue) with the value printed beside each. */
export function BreakdownBars({ title, items, emptyLabel = 'No data yet.' }) {
  const max = Math.max(...items.map(item => Number(item.count) || 0), 1)

  return (
    <div className="admin-card">
      <h3 className="admin-card__title">{title}</h3>
      {items.length === 0 ? (
        <p className="admin-card__empty">{emptyLabel}</p>
      ) : (
        <ul className="admin-breakdown">
          {items.map(item => (
            <li key={item.label} className="admin-breakdown__row">
              <span className="admin-breakdown__label">{item.label}</span>
              <span className="admin-breakdown__track" aria-hidden="true">
                <span
                  className="admin-breakdown__bar"
                  style={{ width: `${Math.max((Number(item.count) / max) * 100, 2)}%` }}
                />
              </span>
              <span className="admin-breakdown__value num">{formatNumber(item.count)}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
