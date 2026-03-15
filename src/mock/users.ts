import { User } from '@/lib/types'

export const mockUsers: User[] = [
  { id: 'u1', name: 'admin', avatar: '/avatars/admin.png', role: 'admin', department: '管理部', points: 5000, totalPointsEarned: 5000, password: 'admin123' },
  { id: 'u2', name: '张三', avatar: '/avatars/u2.png', role: 'employee', department: '技术部', points: 7500, totalPointsEarned: 8200, password: '123456' },
  { id: 'u3', name: '李四', avatar: '/avatars/u3.png', role: 'employee', department: '产品部', points: 4200, totalPointsEarned: 5100, password: '123456' },
  { id: 'u4', name: '王五', avatar: '/avatars/u4.png', role: 'employee', department: '设计部', points: 2100, totalPointsEarned: 3000, password: '123456' },
  { id: 'u5', name: '赵六', avatar: '/avatars/u5.png', role: 'employee', department: '技术部', points: 800, totalPointsEarned: 1200, password: '123456' },
  { id: 'u6', name: '钱七', avatar: '/avatars/u6.png', role: 'employee', department: '市场部', points: 3500, totalPointsEarned: 4000, password: '123456' },
  { id: 'u7', name: '孙八', avatar: '/avatars/u7.png', role: 'employee', department: '技术部', points: 6100, totalPointsEarned: 7000, password: '123456' },
  { id: 'u8', name: 'superadmin', avatar: '/avatars/admin2.png', role: 'admin', department: '管理部', points: 9999, totalPointsEarned: 9999, password: 'admin123' },
]
