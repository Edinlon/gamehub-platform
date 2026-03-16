'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Menu } from 'lucide-react'
import { Sidebar } from '@/components/sidebar'
import { useAuthStore } from '@/stores/auth-store'
import { PointsToastContainer } from '@/components/points-toast'
import { Button } from '@/components/ui/button'
import {
  Sheet,
  SheetContent,
  SheetTitle,
} from '@/components/ui/sheet'

export default function MainLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const router = useRouter()
  const currentUser = useAuthStore((s) => s.currentUser)
  const [mobileOpen, setMobileOpen] = useState(false)

  useEffect(() => {
    if (!currentUser) {
      router.push('/login')
    }
  }, [currentUser, router])

  if (!currentUser) return null

  return (
    <div className="flex h-screen">
      {/* Desktop sidebar — hidden on small screens */}
      <div className="hidden md:block">
        <Sidebar />
      </div>

      {/* Mobile hamburger button */}
      <Button
        variant="ghost"
        size="icon"
        className="fixed top-4 left-4 z-50 md:hidden h-10 w-10 bg-gray-900/80 backdrop-blur border border-white/10 text-gray-300 hover:text-white"
        onClick={() => setMobileOpen(true)}
      >
        <Menu className="h-5 w-5" />
      </Button>

      {/* Mobile sidebar in Sheet */}
      <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
        <SheetContent side="left" className="w-60 p-0 bg-gray-900 border-white/10" showCloseButton={false}>
          <SheetTitle className="sr-only">导航菜单</SheetTitle>
          <Sidebar onNavigate={() => setMobileOpen(false)} />
        </SheetContent>
      </Sheet>

      <main className="flex-1 overflow-auto p-6 pt-16 md:pt-6">
        {children}
      </main>
      <PointsToastContainer />
    </div>
  )
}
