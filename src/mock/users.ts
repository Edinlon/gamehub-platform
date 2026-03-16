import { User } from '@/lib/types'

export const mockUsers: User[] = [
  { id: 'u1', name: 'admin', avatar: '/avatars/admin.png', role: 'admin', department: '管理部', skills: ['管理', '战略'], points: 5000, totalPointsEarned: 5000, weeklyPoints: 0, password: 'admin123' },
  { id: 'u2', name: '张三', avatar: '/avatars/u2.png', role: 'employee', department: '技术部', skills: ['前端', 'React', 'TypeScript'], points: 7500, totalPointsEarned: 8200, weeklyPoints: 520, password: '123456' },
  { id: 'u3', name: '李四', avatar: '/avatars/u3.png', role: 'employee', department: '产品部', skills: ['产品设计', '需求分析', '文档'], points: 4200, totalPointsEarned: 5100, weeklyPoints: 310, password: '123456' },
  { id: 'u4', name: '王五', avatar: '/avatars/u4.png', role: 'employee', department: '设计部', skills: ['UI设计', '视觉设计', 'Figma'], points: 2100, totalPointsEarned: 3000, weeklyPoints: 150, password: '123456' },
  { id: 'u5', name: '赵六', avatar: '/avatars/u5.png', role: 'employee', department: '技术部', skills: ['后端', 'Python', '数据库'], points: 800, totalPointsEarned: 1200, weeklyPoints: 80, password: '123456' },
  { id: 'u6', name: '钱七', avatar: '/avatars/u6.png', role: 'employee', department: '市场部', skills: ['市场推广', '内容运营', '活动策划'], points: 3500, totalPointsEarned: 4000, weeklyPoints: 200, password: '123456' },
  { id: 'u7', name: '孙八', avatar: '/avatars/u7.png', role: 'employee', department: '技术部', skills: ['后端', '架构', 'DevOps'], points: 6100, totalPointsEarned: 7000, weeklyPoints: 450, password: '123456' },
  { id: 'u8', name: 'superadmin', avatar: '/avatars/admin2.png', role: 'admin', department: '管理部', skills: ['管理'], points: 9999, totalPointsEarned: 9999, weeklyPoints: 0, password: 'admin123' },
]
