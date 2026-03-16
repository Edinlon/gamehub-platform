import { create } from 'zustand'
import { User } from '@/lib/types'
import { mockUsers } from '@/mock/users'

interface AuthState {
  currentUser: User | null
  users: User[]
  login: (username: string, password: string) => boolean
  logout: () => void
  updateUserPoints: (userId: string, amount: number) => void
  refreshCurrentUser: () => void
}

export const useAuthStore = create<AuthState>((set, get) => ({
  currentUser: null,
  users: mockUsers.map(u => ({ ...u })),
  login: (username, password) => {
    const users = get().users
    const user = users.find(u => u.name === username && u.password === password)
    if (user) { set({ currentUser: { ...user } }); return true }
    return false
  },
  logout: () => set({ currentUser: null }),
  updateUserPoints: (userId, amount) => {
    set(state => {
      const updatedUsers = state.users.map(u => {
        if (u.id !== userId) return u
        return {
          ...u,
          points: u.points + amount,
          totalPointsEarned: amount > 0 ? u.totalPointsEarned + amount : u.totalPointsEarned,
          weeklyPoints: amount > 0 ? u.weeklyPoints + amount : u.weeklyPoints,
        }
      })
      const updatedCurrent = state.currentUser?.id === userId
        ? {
            ...state.currentUser,
            points: state.currentUser.points + amount,
            totalPointsEarned: amount > 0
              ? state.currentUser.totalPointsEarned + amount
              : state.currentUser.totalPointsEarned,
            weeklyPoints: amount > 0
              ? state.currentUser.weeklyPoints + amount
              : state.currentUser.weeklyPoints,
          }
        : state.currentUser
      return { users: updatedUsers, currentUser: updatedCurrent }
    })
  },
  refreshCurrentUser: () => {
    const state = get()
    if (!state.currentUser) return
    const user = state.users.find(u => u.id === state.currentUser!.id)
    if (user) set({ currentUser: { ...user } })
  },
}))
