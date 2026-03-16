import { Project } from '@/lib/types'

export const mockProjects: Project[] = [
  {
    id: 'proj-1',
    name: '官网改版',
    description: '重新设计公司官网，提升品牌形象和转化率',
    status: 'active',
    members: ['u2', 'u3', 'u4'],
    createdBy: 'u1',
    createdAt: '2026-02-15T10:00:00Z',
  },
  {
    id: 'proj-2',
    name: 'API 平台搭建',
    description: '搭建统一的 API 管理平台，支持内部和外部接口管理',
    status: 'active',
    members: ['u2', 'u5', 'u7'],
    createdBy: 'u1',
    createdAt: '2026-02-20T14:00:00Z',
  },
  {
    id: 'proj-3',
    name: 'Q1 市场推广',
    description: '第一季度市场活动策划和执行',
    status: 'active',
    members: ['u3', 'u4', 'u6'],
    createdBy: 'u1',
    createdAt: '2026-01-10T09:00:00Z',
  },
  {
    id: 'proj-4',
    name: '数据库性能优化',
    description: '优化核心数据库查询性能，降低响应时间',
    status: 'active',
    members: ['u5', 'u7'],
    createdBy: 'u1',
    createdAt: '2026-03-01T08:00:00Z',
  },
]
