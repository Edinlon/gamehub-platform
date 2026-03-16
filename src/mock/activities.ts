import { ActivityRecord } from '@/lib/types'

export const mockActivities: ActivityRecord[] = [
  { id: 'a1', userId: 'u2', userName: '张三', action: '完成了任务', targetTitle: '修复登录页移动端适配', points: 60, createdAt: '2026-03-11T14:00:00Z' },
  { id: 'a2', userId: 'u5', userName: '赵六', action: '完成了任务', targetTitle: '分析慢查询日志', points: 150, createdAt: '2026-03-10T18:00:00Z' },
  { id: 'a3', userId: 'u4', userName: '王五', action: '完成了任务', targetTitle: '设计新版首页原型', points: 420, createdAt: '2026-03-09T15:00:00Z' },
  { id: 'a4', userId: 'u6', userName: '钱七', action: '完成了任务', targetTitle: '编写推广软文', points: 60, createdAt: '2026-03-14T11:00:00Z' },
  { id: 'a5', userId: 'u7', userName: '孙八', action: '完成了任务', targetTitle: '设计 API 网关架构', points: 900, createdAt: '2026-03-04T17:00:00Z' },
  { id: 'a6', userId: 'u6', userName: '钱七', action: '完成了任务', targetTitle: '策划线上活动方案', points: 180, createdAt: '2026-02-27T16:00:00Z' },
  { id: 'a7', userId: 'u2', userName: '张三', action: '开始了任务', targetTitle: '首页前端开发', createdAt: '2026-03-12T09:00:00Z' },
  { id: 'a8', userId: 'u7', userName: '孙八', action: '开始了任务', targetTitle: '实现用户鉴权模块', createdAt: '2026-03-06T09:00:00Z' },
  { id: 'a9', userId: 'u3', userName: '李四', action: '开始了任务', targetTitle: '撰写官网文案', createdAt: '2026-03-05T10:00:00Z' },
  { id: 'a10', userId: 'u4', userName: '王五', action: '开始了任务', targetTitle: '制作产品宣传视频', createdAt: '2026-03-01T09:00:00Z' },
  { id: 'a11', userId: 'u7', userName: '孙八', action: '开始了任务', targetTitle: '优化核心查询索引', createdAt: '2026-03-11T09:00:00Z' },
]
