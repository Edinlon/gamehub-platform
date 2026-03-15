'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import {
  Trophy,
  TrendingUp,
  TrendingDown,
  Calendar,
  Send,
  Zap,
} from 'lucide-react'
import { useAuthStore } from '@/stores/auth-store'
import { useTaskStore } from '@/stores/task-store'
import { usePointsStore } from '@/stores/points-store'
import { getTier, TIERS, DIFFICULTY_CONFIG } from '@/lib/constants'
import { formatDate, formatPoints } from '@/lib/utils'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog'
import { Textarea } from '@/components/ui/textarea'

export default function DashboardPage() {
  const router = useRouter()
  const currentUser = useAuthStore((s) => s.currentUser)
  const { tasks, submitTask } = useTaskStore()
  const records = usePointsStore((s) => s.records)
  const kpiRecords = usePointsStore((s) => s.kpiRecords)

  const [submitDialogOpen, setSubmitDialogOpen] = useState(false)
  const [submitTaskId, setSubmitTaskId] = useState('')
  const [submitNote, setSubmitNote] = useState('')

  if (!currentUser) {
    router.push('/login')
    return null
  }

  const tier = getTier(currentUser.totalPointsEarned)
  const nextTier = TIERS.find((t) => t.minPoints > tier.minPoints)
  const tierProgress = nextTier
    ? ((currentUser.totalPointsEarned - tier.minPoints) /
        (nextTier.minPoints - tier.minPoints)) *
      100
    : 100

  // Points records for current user
  const userRecords = records
    .filter((r) => r.userId === currentUser.id)
    .slice(0, 8)

  // This month's earned points
  const now = new Date()
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1)
  const monthPoints = records
    .filter(
      (r) =>
        r.userId === currentUser.id &&
        r.amount > 0 &&
        new Date(r.createdAt) >= monthStart
    )
    .reduce((sum, r) => sum + r.amount, 0)

  // User's tasks
  const myTasks = tasks.filter((t) => t.claimedBy === currentUser.id)
  const inProgressTasks = myTasks.filter(
    (t) => t.status === 'claimed' || t.status === 'rejected'
  )
  const submittedTasks = myTasks.filter((t) => t.status === 'submitted')
  const completedTasks = myTasks.filter((t) => t.status === 'approved')

  // KPI for current user
  const userKPIs = kpiRecords.filter((k) => k.userId === currentUser.id)

  const handleSubmit = () => {
    if (submitTaskId && submitNote.trim()) {
      submitTask(submitTaskId, submitNote.trim())
      setSubmitDialogOpen(false)
      setSubmitNote('')
      setSubmitTaskId('')
    }
  }

  return (
    <div className="space-y-6">
      {/* Header Overview */}
      <div className="rounded-xl border border-gray-800 bg-gray-900/60 p-6">
        <div className="flex flex-wrap items-center gap-6">
          {/* User info */}
          <div className="flex items-center gap-4">
            <Avatar className="h-14 w-14">
              <AvatarFallback className="bg-gray-700 text-lg font-bold">
                {currentUser.name.slice(0, 1)}
              </AvatarFallback>
            </Avatar>
            <div>
              <h2 className="text-xl font-bold text-gray-100">
                {currentUser.name}
              </h2>
              <p className="text-sm text-gray-400">{currentUser.department}</p>
            </div>
          </div>

          {/* Points & Tier */}
          <div className="flex-1 min-w-[260px]">
            <div className="flex items-center gap-3 mb-2">
              <span className="text-3xl font-bold text-white">
                {formatPoints(currentUser.points)}
              </span>
              <span className="text-sm text-gray-400">积分</span>
              <span
                className="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-bold"
                style={{
                  color: tier.color,
                  backgroundColor: `${tier.color}20`,
                  border: `1px solid ${tier.color}40`,
                }}
              >
                <Trophy className="h-3 w-3" />
                {tier.name}
              </span>
            </div>
            {/* Tier progress bar */}
            <div className="flex items-center gap-2">
              <div className="flex-1 h-2 rounded-full bg-gray-800 overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-500"
                  style={{
                    width: `${tierProgress}%`,
                    background: `linear-gradient(90deg, ${tier.color}, ${nextTier ? nextTier.color : tier.color})`,
                  }}
                />
              </div>
              <span className="text-xs text-gray-500 whitespace-nowrap">
                {nextTier
                  ? `距 ${nextTier.name} 还需 ${nextTier.minPoints - currentUser.totalPointsEarned} 分`
                  : '最高段位'}
              </span>
            </div>
          </div>

          {/* Monthly points */}
          <div className="text-center px-6 py-3 rounded-lg bg-gray-800/50 border border-gray-700/50">
            <div className="flex items-center gap-1 text-2xl font-bold text-green-400">
              <TrendingUp className="h-5 w-5" />
              {formatPoints(monthPoints)}
            </div>
            <p className="text-xs text-gray-500 mt-1">本月获得</p>
          </div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* KPI Dashboard */}
        <Card className="bg-gray-900/60 border-gray-800">
          <CardHeader>
            <CardTitle className="text-gray-200 flex items-center gap-2">
              <Zap className="h-4 w-4 text-yellow-400" />
              KPI 完成度
            </CardTitle>
          </CardHeader>
          <CardContent>
            {userKPIs.length > 0 ? (
              <div className="grid grid-cols-2 gap-4">
                {userKPIs.map((kpi) => (
                  <div key={kpi.id} className="flex flex-col items-center gap-2">
                    {/* CSS circular progress */}
                    <div className="relative h-20 w-20">
                      <svg className="h-20 w-20 -rotate-90" viewBox="0 0 80 80">
                        <circle
                          cx="40"
                          cy="40"
                          r="34"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="6"
                          className="text-gray-800"
                        />
                        <circle
                          cx="40"
                          cy="40"
                          r="34"
                          fill="none"
                          stroke="url(#kpiGrad)"
                          strokeWidth="6"
                          strokeLinecap="round"
                          strokeDasharray={`${(kpi.score / 100) * 213.6} 213.6`}
                        />
                        <defs>
                          <linearGradient id="kpiGrad" x1="0" y1="0" x2="1" y2="1">
                            <stop offset="0%" stopColor="#a855f7" />
                            <stop offset="100%" stopColor="#06b6d4" />
                          </linearGradient>
                        </defs>
                      </svg>
                      <span className="absolute inset-0 flex items-center justify-center text-sm font-bold text-gray-200">
                        {kpi.score}%
                      </span>
                    </div>
                    <span className="text-xs text-gray-400 text-center">
                      {kpi.metric}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-8 text-gray-500">
                <Zap className="h-8 w-8 mb-2 opacity-30" />
                <p className="text-sm">暂无 KPI 记录</p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Points History */}
        <Card className="bg-gray-900/60 border-gray-800">
          <CardHeader>
            <CardTitle className="text-gray-200 flex items-center gap-2">
              <TrendingUp className="h-4 w-4 text-cyan-400" />
              最近积分变动
            </CardTitle>
          </CardHeader>
          <CardContent>
            {userRecords.length > 0 ? (
              <div className="space-y-3">
                {userRecords.map((record) => (
                  <div
                    key={record.id}
                    className="flex items-center justify-between py-2 border-b border-gray-800 last:border-0"
                  >
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-gray-300 truncate">
                        {record.reason}
                      </p>
                      <p className="text-xs text-gray-500">
                        {formatDate(record.createdAt)}
                      </p>
                    </div>
                    <span
                      className={`text-sm font-bold ml-3 ${
                        record.amount > 0 ? 'text-green-400' : 'text-red-400'
                      }`}
                    >
                      {record.amount > 0 ? '+' : ''}
                      {record.amount}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-8 text-gray-500">
                <TrendingDown className="h-8 w-8 mb-2 opacity-30" />
                <p className="text-sm">暂无积分记录</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* My Tasks */}
      <Card className="bg-gray-900/60 border-gray-800">
        <CardHeader>
          <CardTitle className="text-gray-200 flex items-center gap-2">
            <Calendar className="h-4 w-4 text-purple-400" />
            我的任务
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue={0}>
            <TabsList className="bg-gray-800/60 border border-gray-700/50">
              <TabsTrigger value={0}>进行中 ({inProgressTasks.length})</TabsTrigger>
              <TabsTrigger value={1}>已提交 ({submittedTasks.length})</TabsTrigger>
              <TabsTrigger value={2}>已完成 ({completedTasks.length})</TabsTrigger>
            </TabsList>

            <TabsContent value={0}>
              <TaskList
                tasks={inProgressTasks}
                showSubmit
                onSubmit={(id) => {
                  setSubmitTaskId(id)
                  setSubmitNote('')
                  setSubmitDialogOpen(true)
                }}
              />
            </TabsContent>
            <TabsContent value={1}>
              <TaskList tasks={submittedTasks} />
            </TabsContent>
            <TabsContent value={2}>
              <TaskList tasks={completedTasks} />
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>

      {/* Submit Dialog */}
      <Dialog open={submitDialogOpen} onOpenChange={setSubmitDialogOpen}>
        <DialogContent className="bg-gray-900 border-gray-700">
          <DialogHeader>
            <DialogTitle className="text-gray-200">提交任务</DialogTitle>
            <DialogDescription className="text-gray-400">
              请填写完成说明，提交后等待管理员审核
            </DialogDescription>
          </DialogHeader>
          <Textarea
            className="bg-gray-800/50 border-gray-700 text-gray-200 placeholder:text-gray-500 min-h-[100px]"
            placeholder="请描述你的完成情况..."
            value={submitNote}
            onChange={(e) => setSubmitNote(e.target.value)}
          />
          <DialogFooter>
            <Button
              variant="outline"
              className="border-gray-700 text-gray-300"
              onClick={() => setSubmitDialogOpen(false)}
            >
              取消
            </Button>
            <Button
              className="bg-gradient-to-r from-purple-600 to-cyan-600 text-white border-0"
              onClick={handleSubmit}
              disabled={!submitNote.trim()}
            >
              <Send className="h-4 w-4 mr-1" />
              提交
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

function TaskList({
  tasks,
  showSubmit,
  onSubmit,
}: {
  tasks: import('@/lib/types').Task[]
  showSubmit?: boolean
  onSubmit?: (id: string) => void
}) {
  if (tasks.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-8 text-gray-500">
        <Calendar className="h-8 w-8 mb-2 opacity-30" />
        <p className="text-sm">暂无任务</p>
      </div>
    )
  }

  return (
    <div className="mt-3 space-y-3">
      {tasks.map((task) => {
        const diff = DIFFICULTY_CONFIG[task.difficulty]
        return (
          <div
            key={task.id}
            className="rounded-lg border border-gray-700/50 bg-gray-800/40 p-4"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <h4 className="text-sm font-medium text-gray-200 truncate">
                    {task.title}
                  </h4>
                  <span
                    className={`text-xs font-medium ${diff.color}`}
                  >
                    {diff.label}
                  </span>
                </div>
                <div className="flex items-center gap-3 text-xs text-gray-500">
                  <span className="text-yellow-400 font-medium">
                    +{task.points} 积分
                  </span>
                  <span>截止 {formatDate(task.deadline)}</span>
                  {task.status === 'rejected' && (
                    <span className="text-red-400">已退回</span>
                  )}
                </div>
                {task.reviewNote && task.status === 'rejected' && (
                  <p className="mt-1.5 text-xs text-red-400/80 bg-red-500/10 rounded px-2 py-1">
                    退回原因：{task.reviewNote}
                  </p>
                )}
              </div>
              {showSubmit && (
                <Button
                  size="sm"
                  className="bg-purple-600/80 hover:bg-purple-600 text-white border-0 shrink-0"
                  onClick={() => onSubmit?.(task.id)}
                >
                  <Send className="h-3 w-3 mr-1" />
                  提交
                </Button>
              )}
            </div>
          </div>
        )
      })}
    </div>
  )
}
