import { create } from 'zustand'
import { Task, Project, ActivityRecord } from '@/lib/types'
import { mockTasks } from '@/mock/tasks'
import { mockProjects } from '@/mock/projects'
import { mockActivities } from '@/mock/activities'
import { getTaskPoints } from '@/lib/constants'
import { useAuthStore } from '@/stores/auth-store'
import { usePointsStore } from '@/stores/points-store'

interface TaskState {
  tasks: Task[]
  projects: Project[]
  activities: ActivityRecord[]

  // Task actions
  addTask: (task: Task) => void
  updateTask: (taskId: string, updates: Partial<Task>) => void
  startTask: (taskId: string) => void
  completeTask: (taskId: string) => { points: number; onTime: boolean }
  deleteTask: (taskId: string) => void

  // Project actions
  addProject: (project: Project) => void
  updateProject: (projectId: string, updates: Partial<Project>) => void

  // Activity
  addActivity: (activity: ActivityRecord) => void
}

export const useTaskStore = create<TaskState>((set, get) => ({
  tasks: mockTasks,
  projects: mockProjects,
  activities: mockActivities,

  addTask: (task) => set(state => ({ tasks: [...state.tasks, task] })),

  updateTask: (taskId, updates) => set(state => ({
    tasks: state.tasks.map(t => t.id === taskId ? { ...t, ...updates } : t)
  })),

  startTask: (taskId) => {
    const task = get().tasks.find(t => t.id === taskId)
    if (!task) return
    const users = useAuthStore.getState().users
    const user = users.find(u => u.id === task.assigneeId)
    set(state => ({
      tasks: state.tasks.map(t => t.id === taskId ? { ...t, status: 'in_progress' as const } : t),
      activities: [{
        id: `a-${Date.now()}`,
        userId: task.assigneeId,
        userName: user?.name ?? '未知',
        action: '开始了任务',
        targetTitle: task.title,
        createdAt: new Date().toISOString(),
      }, ...state.activities],
    }))
  },

  completeTask: (taskId) => {
    const task = get().tasks.find(t => t.id === taskId)
    if (!task) return { points: 0, onTime: false }

    const now = new Date()
    const deadline = new Date(task.deadline + 'T23:59:59')
    const onTime = now <= deadline
    const points = getTaskPoints(task.difficulty, onTime)
    const users = useAuthStore.getState().users
    const user = users.find(u => u.id === task.assigneeId)

    // Update user points via auth store (no direct mutation)
    useAuthStore.getState().updateUserPoints(task.assigneeId, points)

    // Add points record to points store
    usePointsStore.getState().addRecord({
      id: `pr-${Date.now()}`,
      userId: task.assigneeId,
      amount: points,
      reason: `完成任务「${task.title}」${onTime ? '（按时完成+20%）' : ''}`,
      createdAt: now.toISOString(),
    })

    set(state => ({
      tasks: state.tasks.map(t => t.id === taskId ? {
        ...t,
        status: 'done' as const,
        completedAt: now.toISOString(),
      } : t),
      activities: [{
        id: `a-${Date.now()}`,
        userId: task.assigneeId,
        userName: user?.name ?? '未知',
        action: '完成了任务',
        targetTitle: task.title,
        points,
        createdAt: now.toISOString(),
      }, ...state.activities],
    }))

    return { points, onTime }
  },

  deleteTask: (taskId) => set(state => ({
    tasks: state.tasks.filter(t => t.id !== taskId)
  })),

  addProject: (project) => set(state => ({ projects: [...state.projects, project] })),

  updateProject: (projectId, updates) => set(state => ({
    projects: state.projects.map(p => p.id === projectId ? { ...p, ...updates } : p)
  })),

  addActivity: (activity) => set(state => ({
    activities: [activity, ...state.activities]
  })),
}))
