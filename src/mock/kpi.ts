import { KpiRecord } from '@/lib/types'

export const mockKpiRecords: KpiRecord[] = [
  { id: 'kpi1', userId: 'u2', title: '代码提交量', target: 200, current: 156, unit: '次', period: '2026-Q1', score: 78, pointsAwarded: 120, createdAt: '2026-01-01T00:00:00Z' },
  { id: 'kpi2', userId: 'u2', title: '任务完成率', target: 100, current: 85, unit: '%', period: '2026-Q1', score: 85, pointsAwarded: 150, createdAt: '2026-01-01T00:00:00Z' },
  { id: 'kpi3', userId: 'u2', title: 'Bug 修复数', target: 30, current: 22, unit: '个', period: '2026-Q1', score: 73, pointsAwarded: 100, createdAt: '2026-01-01T00:00:00Z' },
  { id: 'kpi4', userId: 'u3', title: '需求文档', target: 15, current: 12, unit: '篇', period: '2026-Q1', score: 80, pointsAwarded: 130, createdAt: '2026-01-01T00:00:00Z' },
  { id: 'kpi5', userId: 'u3', title: '需求评审通过率', target: 100, current: 92, unit: '%', period: '2026-Q1', score: 92, pointsAwarded: 160, createdAt: '2026-01-01T00:00:00Z' },
  { id: 'kpi6', userId: 'u4', title: '设计稿交付', target: 20, current: 14, unit: '份', period: '2026-Q1', score: 70, pointsAwarded: 100, createdAt: '2026-01-01T00:00:00Z' },
  { id: 'kpi7', userId: 'u4', title: '设计满意度', target: 100, current: 95, unit: '%', period: '2026-Q1', score: 95, pointsAwarded: 170, createdAt: '2026-01-01T00:00:00Z' },
  { id: 'kpi8', userId: 'u5', title: '性能优化', target: 10, current: 6, unit: '项', period: '2026-Q1', score: 60, pointsAwarded: 80, createdAt: '2026-01-01T00:00:00Z' },
  { id: 'kpi9', userId: 'u6', title: '活动策划', target: 8, current: 7, unit: '场', period: '2026-Q1', score: 88, pointsAwarded: 140, createdAt: '2026-01-01T00:00:00Z' },
  { id: 'kpi10', userId: 'u7', title: '架构设计', target: 5, current: 4, unit: '份', period: '2026-Q1', score: 80, pointsAwarded: 130, createdAt: '2026-01-01T00:00:00Z' },
  { id: 'kpi11', userId: 'u7', title: '代码Review', target: 50, current: 38, unit: '次', period: '2026-Q1', score: 76, pointsAwarded: 110, createdAt: '2026-01-01T00:00:00Z' },
]
