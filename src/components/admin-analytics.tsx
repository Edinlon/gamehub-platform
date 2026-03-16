'use client'

import { useMemo } from 'react'
import { Task, User, Project } from '@/lib/types'

// ─── Team Points Bar Chart ───────────────────────────────────────────

interface TeamPointsBarProps {
  users: User[]
}

export function TeamPointsBar({ users }: TeamPointsBarProps) {
  const employees = users.filter((u) => u.role === 'employee')
  const maxPoints = Math.max(...employees.map((u) => u.totalPointsEarned), 1)

  const padding = { top: 10, right: 20, bottom: 40, left: 50 }
  const barHeight = 28
  const barGap = 10
  const width = 460
  const chartH = employees.length * (barHeight + barGap)
  const height = chartH + padding.top + padding.bottom

  const colors = ['#8b5cf6', '#6366f1', '#3b82f6', '#06b6d4', '#10b981', '#eab308']

  return (
    <svg width="100%" viewBox={`0 0 ${width} ${height}`} className="max-w-full">
      {employees.map((user, i) => {
        const barW = ((width - padding.left - padding.right) * user.totalPointsEarned) / maxPoints
        const y = padding.top + i * (barHeight + barGap)
        const color = colors[i % colors.length]

        return (
          <g key={user.id}>
            {/* Name label */}
            <text
              x={padding.left - 8}
              y={y + barHeight / 2 + 4}
              textAnchor="end"
              className="fill-gray-300"
              fontSize="11"
              fontWeight="500"
            >
              {user.name}
            </text>

            {/* Background bar */}
            <rect
              x={padding.left}
              y={y}
              width={width - padding.left - padding.right}
              height={barHeight}
              rx={4}
              fill="#111827"
            />

            {/* Value bar */}
            <rect
              x={padding.left}
              y={y}
              width={Math.max(barW, 2)}
              height={barHeight}
              rx={4}
              fill={color}
              opacity={0.8}
            />

            {/* Value text */}
            <text
              x={padding.left + barW + 8}
              y={y + barHeight / 2 + 4}
              className="fill-gray-400"
              fontSize="10"
              fontWeight="600"
            >
              {user.totalPointsEarned.toLocaleString()}
            </text>
          </g>
        )
      })}
    </svg>
  )
}

// ─── Task Completion Donut ───────────────────────────────────────────

interface TaskStatusDonutProps {
  tasks: Task[]
}

export function TaskStatusDonut({ tasks }: TaskStatusDonutProps) {
  const stats = useMemo(() => {
    const todo = tasks.filter((t) => t.status === 'todo').length
    const inProgress = tasks.filter((t) => t.status === 'in_progress').length
    const done = tasks.filter((t) => t.status === 'done').length
    return [
      { label: '已完成', count: done, color: '#22c55e' },
      { label: '进行中', count: inProgress, color: '#3b82f6' },
      { label: '待办', count: todo, color: '#6b7280' },
    ]
  }, [tasks])

  const total = tasks.length || 1
  const donePercent = Math.round((stats[0].count / total) * 100)
  const radius = 50
  const stroke = 12
  const circumference = 2 * Math.PI * radius

  let accumulated = 0
  const arcs = stats.map((s) => {
    const ratio = s.count / total
    const arc = {
      ...s,
      offset: circumference * (1 - accumulated),
      dash: circumference * ratio,
    }
    accumulated += ratio
    return arc
  })

  return (
    <div className="flex items-center gap-6">
      <div className="relative shrink-0">
        <svg width={140} height={140} viewBox="0 0 140 140">
          {/* Background */}
          <circle cx="70" cy="70" r={radius} fill="none" stroke="#111827" strokeWidth={stroke} />

          {/* Arcs */}
          {arcs.map((arc) => (
            <circle
              key={arc.label}
              cx="70"
              cy="70"
              r={radius}
              fill="none"
              stroke={arc.color}
              strokeWidth={stroke}
              strokeLinecap="round"
              strokeDasharray={`${arc.dash} ${circumference - arc.dash}`}
              strokeDashoffset={arc.offset}
              transform="rotate(-90 70 70)"
            />
          ))}
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-2xl font-bold text-gray-100">{donePercent}%</span>
          <span className="text-[10px] text-gray-500">完成率</span>
        </div>
      </div>
      <div className="space-y-2">
        {stats.map((s) => (
          <div key={s.label} className="flex items-center gap-2">
            <div className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: s.color }} />
            <span className="text-xs text-gray-400">{s.label}</span>
            <span className="text-xs font-semibold text-gray-200">{s.count}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

// ─── Project Progress Bars ───────────────────────────────────────────

interface ProjectProgressBarsProps {
  projects: Project[]
  tasks: Task[]
}

export function ProjectProgressBars({ projects, tasks }: ProjectProgressBarsProps) {
  const data = useMemo(() => {
    return projects.map((p) => {
      const pTasks = tasks.filter((t) => t.projectId === p.id)
      const total = pTasks.length
      const done = pTasks.filter((t) => t.status === 'done').length
      const inProgress = pTasks.filter((t) => t.status === 'in_progress').length
      const progress = total > 0 ? Math.round((done / total) * 100) : 0
      return { name: p.name, total, done, inProgress, todo: total - done - inProgress, progress }
    })
  }, [projects, tasks])

  const padding = { top: 10, right: 80, bottom: 10, left: 90 }
  const rowHeight = 36
  const barHeight = 14
  const width = 460
  const height = padding.top + data.length * rowHeight + padding.bottom

  return (
    <svg width="100%" viewBox={`0 0 ${width} ${height}`} className="max-w-full">
      {data.map((p, i) => {
        const y = padding.top + i * rowHeight
        const barW = width - padding.left - padding.right
        const doneW = barW * (p.done / (p.total || 1))
        const ipW = barW * (p.inProgress / (p.total || 1))

        return (
          <g key={p.name}>
            <text
              x={padding.left - 8}
              y={y + rowHeight / 2 + 4}
              textAnchor="end"
              className="fill-gray-300"
              fontSize="11"
            >
              {p.name}
            </text>

            {/* Background */}
            <rect x={padding.left} y={y + (rowHeight - barHeight) / 2} width={barW} height={barHeight} rx={3} fill="#111827" />

            {/* Done segment */}
            <rect x={padding.left} y={y + (rowHeight - barHeight) / 2} width={Math.max(doneW, 0)} height={barHeight} rx={3} fill="#22c55e" opacity={0.8} />

            {/* In progress segment */}
            <rect x={padding.left + doneW} y={y + (rowHeight - barHeight) / 2} width={Math.max(ipW, 0)} height={barHeight} fill="#3b82f6" opacity={0.6} />

            {/* Percentage */}
            <text
              x={width - padding.right + 8}
              y={y + rowHeight / 2 + 4}
              className="fill-gray-400"
              fontSize="11"
              fontWeight="600"
            >
              {p.progress}%
            </text>
          </g>
        )
      })}
    </svg>
  )
}
