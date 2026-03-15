'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Gamepad2, Lock, User } from 'lucide-react'
import { useAuthStore } from '@/stores/auth-store'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'

export default function LoginPage() {
  const router = useRouter()
  const login = useAuthStore((s) => s.login)
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleLogin = () => {
    setError('')
    if (!username || !password) {
      setError('请输入用户名和密码')
      return
    }
    setLoading(true)
    setTimeout(() => {
      const success = login(username, password)
      if (success) {
        const user = useAuthStore.getState().currentUser!
        router.push(user.role === 'admin' ? '/admin' : '/dashboard')
      } else {
        setError('用户名或密码错误')
      }
      setLoading(false)
    }, 300)
  }

  return (
    <div className="relative flex min-h-screen items-center justify-center bg-gray-950 overflow-hidden">
      {/* Background grid */}
      <div
        className="absolute inset-0 opacity-[0.03]"
        style={{
          backgroundImage:
            'linear-gradient(rgba(255,255,255,.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.1) 1px, transparent 1px)',
          backgroundSize: '60px 60px',
        }}
      />

      {/* Glow effects */}
      <div className="absolute top-1/4 left-1/3 h-72 w-72 rounded-full bg-purple-600/20 blur-[120px]" />
      <div className="absolute bottom-1/4 right-1/3 h-64 w-64 rounded-full bg-cyan-500/15 blur-[100px]" />

      {/* Login card */}
      <div className="relative z-10 w-full max-w-sm mx-4">
        <div className="rounded-2xl border border-gray-800 bg-gray-900/80 backdrop-blur-xl p-8 shadow-2xl">
          {/* Logo */}
          <div className="mb-8 text-center">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-purple-500 to-cyan-500 shadow-lg shadow-purple-500/25">
              <Gamepad2 className="h-8 w-8 text-white" />
            </div>
            <h1 className="text-3xl font-bold bg-gradient-to-r from-purple-400 to-cyan-400 bg-clip-text text-transparent">
              GameHub
            </h1>
            <p className="mt-1 text-sm text-gray-500">游戏化激励平台</p>
          </div>

          {/* Form */}
          <div className="space-y-4">
            <div className="relative">
              <User className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-500" />
              <Input
                className="h-10 bg-gray-800/50 border-gray-700 pl-10 text-gray-200 placeholder:text-gray-500 focus-visible:border-purple-500 focus-visible:ring-purple-500/20"
                placeholder="请输入用户名"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleLogin()}
              />
            </div>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-500" />
              <Input
                className="h-10 bg-gray-800/50 border-gray-700 pl-10 text-gray-200 placeholder:text-gray-500 focus-visible:border-purple-500 focus-visible:ring-purple-500/20"
                type="password"
                placeholder="请输入密码"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleLogin()}
              />
            </div>

            {error && (
              <p className="text-sm text-red-400 text-center">{error}</p>
            )}

            <Button
              className="h-10 w-full bg-gradient-to-r from-purple-600 to-cyan-600 text-white font-semibold hover:from-purple-500 hover:to-cyan-500 border-0 shadow-lg shadow-purple-500/20"
              onClick={handleLogin}
              disabled={loading}
            >
              {loading ? '登录中...' : '登 录'}
            </Button>
          </div>

          {/* Test accounts hint */}
          <div className="mt-6 rounded-lg bg-gray-800/40 border border-gray-700/50 p-3">
            <p className="text-xs text-gray-500 mb-1.5">测试账号：</p>
            <div className="space-y-1 text-xs text-gray-400">
              <p>管理员：<span className="text-purple-400">admin</span> / <span className="text-purple-400">admin123</span></p>
              <p>员　工：<span className="text-cyan-400">张三</span> / <span className="text-cyan-400">123456</span></p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
