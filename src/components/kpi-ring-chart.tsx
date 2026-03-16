'use client'

import { KpiRecord } from '@/lib/types'

interface KpiRingChartProps {
  records: KpiRecord[]
}

function Ring({ record }: { record: KpiRecord }) {
  const percentage = Math.min(Math.round((record.current / record.target) * 100), 100)
  const radius = 36
  const stroke = 6
  const circumference = 2 * Math.PI * radius
  const offset = circumference - (percentage / 100) * circumference

  const color =
    percentage >= 80
      ? '#22c55e'
      : percentage >= 50
        ? '#eab308'
        : '#ef4444'

  return (
    <div className="flex flex-col items-center gap-2 p-3">
      <div className="relative">
        <svg width={90} height={90} viewBox="0 0 90 90">
          {/* Background circle */}
          <circle
            cx="45"
            cy="45"
            r={radius}
            fill="none"
            stroke="#1f2937"
            strokeWidth={stroke}
          />
          {/* Progress arc */}
          <circle
            cx="45"
            cy="45"
            r={radius}
            fill="none"
            stroke={color}
            strokeWidth={stroke}
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            transform="rotate(-90 45 45)"
            style={{ transition: 'stroke-dashoffset 0.6s ease' }}
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-lg font-bold text-gray-100">{percentage}%</span>
        </div>
      </div>
      <div className="text-center">
        <p className="text-xs font-medium text-gray-300 truncate max-w-[100px]">
          {record.title}
        </p>
        <p className="text-[10px] text-gray-500">
          {record.current}/{record.target} {record.unit}
        </p>
      </div>
    </div>
  )
}

export function KpiRingChart({ records }: KpiRingChartProps) {
  if (records.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-gray-500">
        <svg width="48" height="48" viewBox="0 0 48 48" className="mb-3 opacity-30">
          <circle cx="24" cy="24" r="20" fill="none" stroke="currentColor" strokeWidth="3" strokeDasharray="8 4" />
        </svg>
        <p className="text-sm">暂无 KPI 数据</p>
        <p className="text-xs text-gray-600 mt-1">KPI 目标设定后将在此展示</p>
      </div>
    )
  }

  return (
    <div className="flex flex-wrap justify-center gap-2">
      {records.map((record) => (
        <Ring key={record.id} record={record} />
      ))}
    </div>
  )
}
