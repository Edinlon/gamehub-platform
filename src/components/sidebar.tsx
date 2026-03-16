'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import {
  Gamepad2,
  LayoutDashboard,
  Trophy,
  FolderKanban,
  ShoppingBag,
  Users,
  LogOut,
} from 'lucide-react'
import { useAuthStore } from '@/stores/auth-store'
import { getTier } from '@/lib/constants'
import { cn } from '@/lib/utils'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'

const navItems = [
  { href: '/dashboard', label: '工作台', icon: LayoutDashboard },
  { href: '/tasks', label: '项目看板', icon: FolderKanban },
  { href: '/leaderboard', label: '排行榜', icon: Trophy },
  { href: '/shop', label: '兑换商店', icon: ShoppingBag },
]

const adminItems = [
  { href: '/admin', label: '团队总览', icon: Users },
]

export function Sidebar({ onNavigate }: { onNavigate?: () => void } = {}) {
  const pathname = usePathname()
  const router = useRouter()
  const { currentUser, logout } = useAuthStore()

  if (!currentUser) return null

  const tier = getTier(currentUser.totalPointsEarned)
  const items = currentUser.role === 'admin' ? [...navItems, ...adminItems] : navItems

  return (
    <aside className="flex h-screen w-60 flex-col border-r border-white/10 bg-gray-900/50 backdrop-blur-sm">
      {/* Logo */}
      <div className="flex items-center gap-2 px-5 py-5">
        <Gamepad2 className="h-7 w-7 text-purple-400" />
        <span className="text-xl font-bold bg-gradient-to-r from-purple-400 to-cyan-400 bg-clip-text text-transparent">
          GameHub
        </span>
      </div>

      <Separator className="bg-white/10" />

      {/* Navigation */}
      <nav className="flex-1 space-y-1 px-3 py-4">
        {items.map((item) => {
          const isActive = pathname === item.href || pathname.startsWith(item.href + '/')
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onNavigate}
              className={cn(
                'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors',
                isActive
                  ? 'bg-purple-500/20 text-purple-300'
                  : 'text-gray-400 hover:bg-white/5 hover:text-gray-200'
              )}
            >
              <item.icon className="h-4 w-4" />
              {item.label}
            </Link>
          )
        })}
      </nav>

      <Separator className="bg-white/10" />

      {/* User Info */}
      <div className="p-4">
        <div className="flex items-center gap-3">
          <Avatar className="h-9 w-9">
            <AvatarFallback className="bg-gray-700 text-sm">
              {currentUser.name.slice(0, 1)}
            </AvatarFallback>
          </Avatar>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-gray-200 truncate">
              {currentUser.name}
            </p>
            <p className="text-xs" style={{ color: tier.color }}>
              {tier.name} · {currentUser.points} 分
            </p>
          </div>
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8 text-gray-500 hover:text-gray-300"
            onClick={() => {
              logout()
              router.push('/login')
            }}
          >
            <LogOut className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </aside>
  )
}
