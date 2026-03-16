'use client'

import { useMemo, useState } from 'react'
import { ActivityRecord, PointsRecord } from '@/lib/types'

interface ContributionHeatmapProps {
  activities: ActivityRecord[]
  pointsRecords: PointsRecord[]
  userId?: string
}

export function ContributionHeatmap({ activities, pointsRecords, userId }: ContributionHeatmapProps) {
  const [tooltip, setTooltip] = useState<{ x: number; y: number; date: string; count: number } | null>(null)

  const { weeks, maxCount } = useMemo(() => {
    // Aggregate contributions by date for the last 16 weeks
    const counts: Record<string, number> = {}
    const now = new Date('2026-03-16')
    const startDate = new Date(now)
    startDate.setDate(startDate.getDate() - 16 * 7 + 1)

    // Count activities
    activities
      .filter((a) => !userId || a.userId === userId)
      .forEach((a) => {
        const date = a.createdAt.split('T')[0]
        counts[date] = (counts[date] || 0) + 1
      })

    // Count positive points records
    pointsRecords
      .filter((r) => (!userId || r.userId === userId) && r.amount > 0)
      .forEach((r) => {
        const date = r.createdAt.split('T')[0]
        counts[date] = (counts[date] || 0) + 1
      })

    // Build weeks grid (columns = weeks, rows = days of week)
    const weeks: { date: string; count: number; dayOfWeek: number }[][] = []
    const current = new Date(startDate)
    // Align to Monday
    const dayOffset = (current.getDay() + 6) % 7
    current.setDate(current.getDate() - dayOffset)

    let maxCount = 0
    while (current <= now) {
      const week: { date: string; count: number; dayOfWeek: number }[] = []
      for (let d = 0; d < 7; d++) {
        const dateStr = current.toISOString().split('T')[0]
        const count = counts[dateStr] || 0
        if (count > maxCount) maxCount = count
        week.push({ date: dateStr, count, dayOfWeek: d })
        current.setDate(current.getDate() + 1)
      }
      weeks.push(week)
    }

    return { weeks, maxCount }
  }, [activities, pointsRecords, userId])

  const getColor = (count: number) => {
    if (count === 0) return '#1a1a2e'
    if (maxCount === 0) return '#1a1a2e'
    const intensity = count / maxCount
    if (intensity <= 0.25) return '#064e3b'
    if (intensity <= 0.5) return '#047857'
    if (intensity <= 0.75) return '#10b981'
    return '#34d399'
  }

  const cellSize = 13
  const cellGap = 3
  const labelWidth = 28
  const totalHeight = 7 * (cellSize + cellGap) - cellGap
  const totalWidth = labelWidth + weeks.length * (cellSize + cellGap) - cellGap

  const dayLabels = ['一', '', '三', '', '五', '', '日']

  return (
    <div className="relative">
      <svg
        width="100%"
        viewBox={`0 0 ${totalWidth} ${totalHeight + 20}`}
        className="max-w-full"
      >
        {/* Day labels */}
        {dayLabels.map((label, i) =>
          label ? (
            <text
              key={i}
              x={labelWidth - 6}
              y={i * (cellSize + cellGap) + cellSize / 2 + 4}
              textAnchor="end"
              className="fill-gray-500"
              fontSize="9"
            >
              {label}
            </text>
          ) : null
        )}

        {/* Cells */}
        {weeks.map((week, wi) =>
          week.map((day) => (
            <rect
              key={day.date}
              x={labelWidth + wi * (cellSize + cellGap)}
              y={day.dayOfWeek * (cellSize + cellGap)}
              width={cellSize}
              height={cellSize}
              rx={2}
              fill={getColor(day.count)}
              className="transition-colors duration-150 cursor-pointer"
              onMouseEnter={(e) => {
                const rect = e.currentTarget.getBoundingClientRect()
                const parent = e.currentTarget.closest('.relative')?.getBoundingClientRect()
                if (parent) {
                  setTooltip({
                    x: rect.left - parent.left + rect.width / 2,
                    y: rect.top - parent.top - 8,
                    date: day.date,
                    count: day.count,
                  })
                }
              }}
              onMouseLeave={() => setTooltip(null)}
            />
          ))
        )}

        {/* Legend */}
        <text x={labelWidth} y={totalHeight + 16} className="fill-gray-500" fontSize="9">
          少
        </text>
        {[0, 0.25, 0.5, 0.75, 1].map((v, i) => (
          <rect
            key={i}
            x={labelWidth + 18 + i * (cellSize + 2)}
            y={totalHeight + 7}
            width={cellSize}
            height={cellSize}
            rx={2}
            fill={v === 0 ? '#1a1a2e' : getColor(Math.ceil(v * (maxCount || 1)))}
          />
        ))}
        <text
          x={labelWidth + 18 + 5 * (cellSize + 2) + 2}
          y={totalHeight + 16}
          className="fill-gray-500"
          fontSize="9"
        >
          多
        </text>
      </svg>

      {/* Tooltip */}
      {tooltip && (
        <div
          className="absolute pointer-events-none z-10 rounded-md bg-gray-800 border border-gray-700 px-2.5 py-1.5 text-xs text-gray-200 shadow-lg whitespace-nowrap"
          style={{
            left: tooltip.x,
            top: tooltip.y,
            transform: 'translate(-50%, -100%)',
          }}
        >
          <span className="font-medium">{tooltip.date}</span>
          <span className="text-gray-400 ml-1.5">
            {tooltip.count > 0 ? `${tooltip.count} 次贡献` : '无贡献'}
          </span>
        </div>
      )}
    </div>
  )
}
