export type Role = 'employee' | 'admin'
export type TaskStatus = 'open' | 'claimed' | 'submitted' | 'approved' | 'rejected'
export type TaskDifficulty = 'easy' | 'medium' | 'hard' | 'legendary'
export type ShopItemCategory = 'physical' | 'virtual'
export type RedeemStatus = 'pending' | 'fulfilled'

export interface User {
  id: string
  name: string
  avatar: string
  role: Role
  department: string
  points: number
  totalPointsEarned: number
  password: string // mock only
}

export interface Task {
  id: string
  title: string
  description: string
  points: number
  difficulty: TaskDifficulty
  status: TaskStatus
  createdBy: string // admin user id
  claimedBy?: string // employee user id
  deadline: string
  category: string
  submissionNote?: string
  reviewNote?: string
}

export interface KPIRecord {
  id: string
  userId: string
  metric: string
  target: number
  actual: number
  score: number // 0-100
  period: string // e.g. "2026-Q1"
  createdAt: string
}

export interface PointsRecord {
  id: string
  userId: string
  amount: number // positive = earn, negative = spend
  reason: string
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
