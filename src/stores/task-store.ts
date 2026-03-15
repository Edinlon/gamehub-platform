import { create } from 'zustand'
import { Task } from '@/lib/types'
import { mockTasks } from '@/mock/tasks'

interface TaskState {
  tasks: Task[]
  claimTask: (taskId: string, userId: string) => void
  submitTask: (taskId: string, note: string) => void
  reviewTask: (taskId: string, approved: boolean, note: string) => void
  addTask: (task: Task) => void
  updateTask: (taskId: string, updates: Partial<Task>) => void
}

export const useTaskStore = create<TaskState>((set) => ({
  tasks: mockTasks,
  claimTask: (taskId, userId) => set(state => ({
    tasks: state.tasks.map(t => t.id === taskId ? { ...t, status: 'claimed' as const, claimedBy: userId } : t)
  })),
  submitTask: (taskId, note) => set(state => ({
    tasks: state.tasks.map(t => t.id === taskId ? { ...t, status: 'submitted' as const, submissionNote: note } : t)
  })),
  reviewTask: (taskId, approved, note) => set(state => ({
    tasks: state.tasks.map(t => t.id === taskId ? { ...t, status: approved ? 'approved' as const : 'rejected' as const, reviewNote: note } : t)
  })),
  addTask: (task) => set(state => ({ tasks: [...state.tasks, task] })),
  updateTask: (taskId, updates) => set(state => ({
    tasks: state.tasks.map(t => t.id === taskId ? { ...t, ...updates } : t)
  })),
}))
