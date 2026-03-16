'use client'

import { useEffect, useState } from 'react'
import { Coins, Sparkles } from 'lucide-react'
import { cn } from '@/lib/utils'

interface PointsToastData {
  id: string
  points: number
  onTime: boolean
  taskTitle: string
}

let toastListeners: ((toast: PointsToastData) => void)[] = []

export function showPointsToast(points: number, onTime: boolean, taskTitle: string) {
  const toast: PointsToastData = {
    id: `toast-${Date.now()}`,
    points,
    onTime,
    taskTitle,
  }
  toastListeners.forEach(fn => fn(toast))
}

export function PointsToastContainer() {
  const [toasts, setToasts] = useState<PointsToastData[]>([])

  useEffect(() => {
    const handler = (toast: PointsToastData) => {
      setToasts(prev => [...prev, toast])
      setTimeout(() => {
        setToasts(prev => prev.filter(t => t.id !== toast.id))
      }, 3500)
    }
    toastListeners.push(handler)
    return () => {
      toastListeners = toastListeners.filter(fn => fn !== handler)
    }
  }, [])

  return (
    <div className="fixed top-6 right-6 z-[100] flex flex-col gap-3 pointer-events-none">
      {toasts.map((toast) => (
        <PointsToastItem key={toast.id} toast={toast} />
      ))}
    </div>
  )
}

function PointsToastItem({ toast }: { toast: PointsToastData }) {
  const [visible, setVisible] = useState(false)
  const [exiting, setExiting] = useState(false)

  useEffect(() => {
    requestAnimationFrame(() => setVisible(true))
    const exitTimer = setTimeout(() => setExiting(true), 3000)
    return () => clearTimeout(exitTimer)
  }, [])

  return (
    <div
      className={cn(
        'pointer-events-auto rounded-xl border border-yellow-500/30 bg-gray-900/95 backdrop-blur-md px-5 py-4 shadow-2xl shadow-yellow-500/10 transition-all duration-500 min-w-[280px]',
        visible && !exiting ? 'translate-x-0 opacity-100' : 'translate-x-8 opacity-0'
      )}
    >
      <div className="flex items-center gap-3">
        {/* Animated coin icon */}
        <div className="relative">
          <div className="flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-br from-yellow-400 to-amber-600 shadow-lg shadow-yellow-500/30 animate-bounce-subtle">
            <Coins className="h-6 w-6 text-white" />
          </div>
          <Sparkles className="absolute -top-1 -right-1 h-4 w-4 text-yellow-300 animate-pulse" />
        </div>

        <div className="flex-1">
          <div className="flex items-center gap-2">
            <span className="text-2xl font-bold text-yellow-400 animate-count-up">
              +{toast.points}
            </span>
            <span className="text-sm text-gray-400">积分</span>
          </div>
          <p className="text-xs text-gray-400 truncate max-w-[180px]">
            {toast.taskTitle}
          </p>
          {toast.onTime && (
            <span className="inline-flex items-center gap-1 text-[10px] text-green-400 font-medium mt-0.5">
              <Sparkles className="h-3 w-3" />
              按时完成 +20% 加成
            </span>
          )}
        </div>
      </div>

      {/* Animated progress bar that drains over 3s */}
      <div className="mt-3 h-0.5 w-full rounded-full bg-gray-800 overflow-hidden">
        <div
          className="h-full rounded-full bg-gradient-to-r from-yellow-400 to-amber-500 transition-all ease-linear"
          style={{
            width: visible && !exiting ? '0%' : '100%',
            transitionDuration: visible && !exiting ? '3000ms' : '0ms',
          }}
        />
      </div>
    </div>
  )
}
