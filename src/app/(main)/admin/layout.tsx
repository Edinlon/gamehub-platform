'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Target, BarChart3, Coins, ShoppingBag } from 'lucide-react'
import { cn } from '@/lib/utils'

const adminNav = [
  { href: '/admin/tasks', label: '任务管理', icon: Target },
  { href: '/admin/kpi', label: 'KPI 录入', icon: BarChart3 },
  { href: '/admin/points', label: '积分调整', icon: Coins },
  { href: '/admin/shop', label: '商品管理', icon: ShoppingBag },
]

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const pathname = usePathname()

  return (
    <div className="flex h-full gap-6">
      {/* Sub Navigation */}
      <nav className="w-48 shrink-0 space-y-1 border-r border-white/10 pr-4">
        <h2 className="mb-4 text-xs font-semibold uppercase tracking-wider text-gray-500">
          管理后台
        </h2>
        {adminNav.map((item) => {
          const isActive = pathname === item.href || pathname.startsWith(item.href + '/')
          return (
            <Link
              key={item.href}
              href={item.href}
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

      {/* Content Area */}
      <div className="flex-1 min-w-0">
        {children}
      </div>
    </div>
  )
}
