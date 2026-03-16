export type Role = 'employee' | 'admin'
export type TaskStatus = 'todo' | 'in_progress' | 'done'
export type TaskDifficulty = 'easy' | 'medium' | 'hard' | 'legendary'
export type TaskPriority = 'P0' | 'P1' | 'P2' | 'P3'
export type ProjectStatus = 'active' | 'completed' | 'paused'
export type ShopItemCategory = 'physical' | 'virtual'
export type RedeemStatus = 'pending' | 'fulfilled'

export interface User {
  id: string
  name: string
  avatar: string
  role: Role
  department: string
  skills: string[]
  points: number
  totalPointsEarned: number
  weeklyPoints: number
  password: string // mock only
}

export interface Project {
  id: string
  name: string
  description: string
  status: ProjectStatus
  members: string[] // user ids
  createdBy: string
  createdAt: string
}

export interface Task {
  id: string
  title: string
  description: string
  difficulty: TaskDifficulty
  priority: TaskPriority
  status: TaskStatus
  projectId?: string
  assigneeId: string // required — who's responsible
  createdBy: string
  deadline: string
  completedAt?: string
  createdAt: string
}

export interface PointsRecord {
  id: string
  userId: string
  amount: number // positive = earn, negative = spend
  reason: string
  createdAt: string
}

export interface ActivityRecord {
  id: string
  userId: string
  userName: string
  action: string // e.g. "完成了任务", "开始了任务"
  targetTitle: string
  points?: number
  createdAt: string
}

export interface ShopItem {
  id: string
  name: string
  description: string
  image: string
  pointsCost: number
  stock: number
  category: ShopItemCategory
  isActive: boolean
}

export interface RedeemRecord {
  id: string
  userId: string
  itemId: string
  itemName: string
  pointsCost: number
  status: RedeemStatus
  createdAt: string
}

export interface KpiRecord {
  id: string
  userId: string
  title: string
  target: number
  current: number
  unit: string
  period: string // e.g. '2026-Q1'
  score: number
  pointsAwarded: number
  createdAt: string
}
