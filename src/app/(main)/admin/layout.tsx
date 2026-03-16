'use client'

import { useEffect } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { cn } from '@/lib/utils'
import { useAuthStore } from '@/stores/auth-store'
import { Users, ShoppingBag, ClipboardList, Target, Coins } from 'lucide-react'
import { Separator } from '@/components/ui/separator'

const adminNavItems = [
  { href: '/admin', label: '团队总览', icon: Users, exact: true },
  { href: '/admin/shop', label: '商品管理', icon: ShoppingBag },
  { href: '/admin/orders', label: '订单管理', icon: ClipboardList },
  { href: '/admin/kpi', label: 'KPI 录入', icon: Target },
  { href: '/admin/points', label: '积分调整', icon: Coins },
]

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const pathname = usePathname()
  const router = useRouter()
  const currentUser = useAuthStore((s) => s.currentUser)

  useEffect(() => {
    if (currentUser && currentUser.role !== 'admin') {
      router.push('/dashboard')
    }
  }, [currentUser, router])

  if (!currentUser || currentUser.role !== 'admin') return null

  return (
    <div className="flex h-full gap-0">
      {/* Sub Navigation */}
      <nav className="w-48 shrink-0 border-r border-white/10 bg-gray-900/30 py-4 px-2 space-y-1">
        <p className="px-3 pb-2 text-[10px] font-semibold uppercase tracking-wider text-gray-500">
          管理后台
        </p>
        <Separator className="bg-white/5 mb-2" />
        {adminNavItems.map((item) => {
          const isActive = item.exact
            ? pathname === item.href
            : pathname.startsWith(item.href)
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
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

      {/* Content */}
      <div className="flex-1 overflow-auto p-6">
        {children}
      </div>
    </div>
  )
}
