import { create } from 'zustand'
import { User } from '@/lib/types'
import { mockUsers } from '@/mock/users'

interface AuthState {
  currentUser: User | null
  login: (username: string, password: string) => boolean
  logout: () => void
}

export const useAuthStore = create<AuthState>((set) => ({
  currentUser: null,
  login: (username, password) => {
    const user = mockUsers.find(u => u.name === username && u.password === password)
    if (user) { set({ currentUser: user }); return true }
    return false
  },
  logout: () => set({ currentUser: null }),
}))
