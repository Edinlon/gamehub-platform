import { create } from 'zustand'
import { User } from '@/lib/types'
import { mockUsers } from '@/mock/users'

interface AuthState {
  currentUser: User | null
  login: (username: string, password: string) => boolean
  logout: () => void
  updateUserPoints: (userId: string, amount: number) => void
}

export const useAuthStore = create<AuthState>((set) => ({
  currentUser: null,
  login: (username, password) => {
    const user = mockUsers.find(u => u.name === username && u.password === password)
    if (user) { set({ currentUser: user }); return true }
    return false
  },
  logout: () => set({ currentUser: null }),
  updateUserPoints: (userId, amount) => {
    const user = mockUsers.find(u => u.id === userId)
    if (user) {
      user.points += amount
      if (amount > 0) user.totalPointsEarned += amount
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
          },
        }
      }
      return state
    })
  },
}))
