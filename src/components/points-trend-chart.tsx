'use client'

import { useMemo } from 'react'
import { PointsRecord } from '@/lib/types'

interface PointsTrendChartProps {
  records: PointsRecord[]
  userId?: string
  days?: number
}

export function PointsTrendChart({ records, userId, days = 7 }: PointsTrendChartProps) {
  const { dataPoints, maxVal, minVal } = useMemo(() => {
    // Generate last N days of points earned per day
    const now = new Date('2026-03-16')
    const dailyPoints: { date: string; label: string; value: number }[] = []

    for (let i = days - 1; i >= 0; i--) {
      const d = new Date(now)
      d.setDate(d.getDate() - i)
      const dateStr = d.toISOString().split('T')[0]
      const label = `${d.getMonth() + 1}/${d.getDate()}`

      const dayTotal = records
        .filter((r) => {
          if (userId && r.userId !== userId) return false
          if (r.amount <= 0) return false
          return r.createdAt.startsWith(dateStr)
        })
        .reduce((sum, r) => sum + r.amount, 0)

      dailyPoints.push({ date: dateStr, label, value: dayTotal })
    }

    const values = dailyPoints.map((d) => d.value)
    const maxVal = Math.max(...values, 10)
    const minVal = 0

    return { dataPoints: dailyPoints, maxVal, minVal }
  }, [records, userId, days])

  const padding = { top: 20, right: 20, bottom: 30, left: 45 }
  const width = 460
  const height = 200
  const chartW = width - padding.left - padding.right
  const chartH = height - padding.top - padding.bottom

  const points = dataPoints.map((d, i) => ({
    x: padding.left + (i / (dataPoints.length - 1 || 1)) * chartW,
    y: padding.top + chartH - ((d.value - minVal) / (maxVal - minVal || 1)) * chartH,
    ...d,
  }))

  const linePath = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ')
  const areaPath = `${linePath} L ${points[points.length - 1]?.x ?? 0} ${padding.top + chartH} L ${points[0]?.x ?? 0} ${padding.top + chartH} Z`

  // Y-axis ticks
  const yTicks = 4
  const yTickValues = Array.from({ length: yTicks + 1 }, (_, i) =>
    Math.round(minVal + ((maxVal - minVal) / yTicks) * i)
  )

  return (
    <svg width="100%" viewBox={`0 0 ${width} ${height}`} className="max-w-full">
      <defs>
        <linearGradient id="areaTrendGradient" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#8b5cf6" stopOpacity="0.3" />
          <stop offset="100%" stopColor="#8b5cf6" stopOpacity="0.02" />
        </linearGradient>
      </defs>

      {/* Grid lines */}
      {yTickValues.map((val) => {
        const y = padding.top + chartH - ((val - minVal) / (maxVal - minVal || 1)) * chartH
        return (
          <g key={val}>
            <line
              x1={padding.left}
              y1={y}
              x2={padding.left + chartW}
              y2={y}
              stroke="#1f2937"
              strokeWidth="1"
            />
            <text
              x={padding.left - 8}
              y={y + 3}
              textAnchor="end"
              className="fill-gray-500"
              fontSize="10"
            >
              {val}
            </text>
          </g>
        )
      })}

      {/* Area fill */}
      {points.length > 0 && <path d={areaPath} fill="url(#areaTrendGradient)" />}

      {/* Line */}
      {points.length > 0 && (
        <path d={linePath} fill="none" stroke="#8b5cf6" strokeWidth="2.5" strokeLinejoin="round" />
      )}

      {/* Data points */}
      {points.map((p) => (
        <g key={p.date}>
          <circle cx={p.x} cy={p.y} r="4" fill="#1e1b4b" stroke="#8b5cf6" strokeWidth="2" />
          {p.value > 0 && (
            <text
              x={p.x}
              y={p.y - 10}
              textAnchor="middle"
              className="fill-purple-300"
              fontSize="9"
              fontWeight="600"
            >
              +{p.value}
            </text>
          )}
        </g>
      ))}

      {/* X-axis labels */}
      {points.map((p) => (
        <text
          key={p.date}
          x={p.x}
          y={height - 6}
          textAnchor="middle"
          className="fill-gray-500"
          fontSize="10"
        >
          {p.label}
        </text>
      ))}
    </svg>
  )
}
