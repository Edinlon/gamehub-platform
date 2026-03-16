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
  users: mockUsers,
  login: (username, password) => {
    const user = mockUsers.find(u => u.name === username && u.password === password)
    if (user) { set({ currentUser: { ...user } }); return true }
    return false
  },
  logout: () => set({ currentUser: null }),
  updateUserPoints: (userId, amount) => {
    const user = mockUsers.find(u => u.id === userId)
    if (user) {
      user.points += amount
      if (amount > 0) {
        user.totalPointsEarned += amount
        user.weeklyPoints += amount
      }
    }
    set(state => {
      if (state.currentUser?.id === userId) {
        return {
          currentUser: {
            ...state.currentUser,
            points: state.currentUser.points + amount,
            totalPointsEarned: amount > 0
              ? state.currentUser.totalPointsEarned + amount
              : state.currentUser.totalPointsEarned,
            weeklyPoints: amount > 0
              ? state.currentUser.weeklyPoints + amount
              : state.currentUser.weeklyPoints,
          },
        }
      }
      return state
    })
  },
  refreshCurrentUser: () => {
    const current = get().currentUser
    if (!current) return
    const user = mockUsers.find(u => u.id === current.id)
    if (user) set({ currentUser: { ...user } })
  },
}))
