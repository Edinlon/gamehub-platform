'use client'

import { useRouter } from 'next/navigation'
import {
  Trophy,
  TrendingUp,
  Calendar,
  CheckCircle2,
  Clock,
  AlertTriangle,
  Zap,
  ChevronRight,
} from 'lucide-react'
import { useAuthStore } from '@/stores/auth-store'
import { useTaskStore } from '@/stores/task-store'
import { usePointsStore } from '@/stores/points-store'
import { mockKpiRecords } from '@/mock/kpi'
import { getTier, TIERS, DIFFICULTY_CONFIG, PRIORITY_CONFIG } from '@/lib/constants'
import { formatDate, formatPoints, cn } from '@/lib/utils'
import { showPointsToast } from '@/components/points-toast'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { KpiRingChart } from '@/components/kpi-ring-chart'
import { ContributionHeatmap } from '@/components/contribution-heatmap'
import { PointsTrendChart } from '@/components/points-trend-chart'

export default function DashboardPage() {
  const router = useRouter()
  const currentUser = useAuthStore((s) => s.currentUser)
  const { tasks, activities, completeTask } = useTaskStore()
  const records = usePointsStore((s) => s.records)
  const refreshCurrentUser = useAuthStore((s) => s.refreshCurrentUser)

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

  // My tasks
  const myTasks = tasks.filter((t) => t.assigneeId === currentUser.id)
  const todoTasks = myTasks.filter((t) => t.status === 'todo')
  const inProgressTasks = myTasks.filter((t) => t.status === 'in_progress')
  const doneTasks = myTasks.filter((t) => t.status === 'done')
  const pendingTasks = [...todoTasks, ...inProgressTasks].sort((a, b) => {
    const priorityOrder = { P0: 0, P1: 1, P2: 2, P3: 3 }
    return priorityOrder[a.priority] - priorityOrder[b.priority]
  })

  // Overdue tasks
  const today = new Date().toISOString().split('T')[0]
  const overdueTasks = pendingTasks.filter(t => t.deadline < today)

  // Recent activity (all team)
  const recentActivities = activities.slice(0, 8)

  const handleComplete = (taskId: string) => {
    const task = tasks.find(t => t.id === taskId)
    const result = completeTask(taskId)
    refreshCurrentUser()
    if (result && task) {
      showPointsToast(result.points, result.onTime, task.title)
    }
  }

  return (
    <div className="space-y-6 animate-fade-in-up">
      {/* Header: User info + Points + Tier */}
      <div className="rounded-xl border border-gray-800 bg-gray-900/60 p-6 card-hover">
        <div className="flex flex-wrap items-center gap-6">
          <div className="flex items-center gap-4">
            <Avatar className="h-14 w-14">
              <AvatarFallback className="bg-gray-700 text-lg font-bold">
                {currentUser.name.slice(0, 1)}
              </AvatarFallback>
            </Avatar>
            <div>
              <h2 className="text-xl font-bold text-gray-100">
                {currentUser.name} 的工作台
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

          {/* Stats cards */}
          <div className="flex gap-3">
            <div className="text-center px-4 py-2 rounded-lg bg-gray-800/50 border border-gray-700/50">
              <div className="text-2xl font-bold text-green-400">
                {formatPoints(currentUser.weeklyPoints)}
              </div>
              <p className="text-xs text-gray-500 mt-0.5">本周积分</p>
            </div>
            <div className="text-center px-4 py-2 rounded-lg bg-gray-800/50 border border-gray-700/50">
              <div className="text-2xl font-bold text-blue-400">{pendingTasks.length}</div>
              <p className="text-xs text-gray-500 mt-0.5">待办任务</p>
            </div>
            <div className="text-center px-4 py-2 rounded-lg bg-gray-800/50 border border-gray-700/50">
              <div className="text-2xl font-bold text-purple-400">{doneTasks.length}</div>
              <p className="text-xs text-gray-500 mt-0.5">已完成</p>
            </div>
          </div>
        </div>
      </div>

      {/* Overdue warning */}
      {overdueTasks.length > 0 && (
        <div className="flex items-center gap-3 rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3">
          <AlertTriangle className="h-5 w-5 text-red-400 shrink-0" />
          <p className="text-sm text-red-300">
            你有 <span className="font-bold">{overdueTasks.length}</span> 个任务已逾期，请尽快处理
          </p>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-3">
        {/* My tasks — takes 2 columns */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-gray-100 flex items-center gap-2">
              <Calendar className="h-5 w-5 text-purple-400" />
              我的待办
            </h3>
            <Button
              variant="ghost"
              size="sm"
              className="text-gray-400 hover:text-gray-200"
              onClick={() => router.push('/tasks')}
            >
              查看全部 <ChevronRight className="h-4 w-4 ml-1" />
            </Button>
          </div>

          {pendingTasks.length === 0 ? (
            <Card className="bg-gray-900/60 border-gray-800">
              <CardContent className="flex flex-col items-center justify-center py-12 text-gray-500">
                <CheckCircle2 className="h-10 w-10 mb-3 opacity-30" />
                <p className="text-sm">太棒了，所有任务都完成了！</p>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-2">
              {pendingTasks.slice(0, 8).map((task) => {
                const diff = DIFFICULTY_CONFIG[task.difficulty]
                const pri = PRIORITY_CONFIG[task.priority]
                const isOverdue = task.deadline < today
                return (
                  <div
                    key={task.id}
                    className={cn(
                      'rounded-lg border bg-gray-900/60 p-4 transition-colors hover:bg-gray-800/60',
                      isOverdue ? 'border-red-500/30' : 'border-gray-800'
                    )}
                  >
                    <div className="flex items-center gap-3">
                      {/* Status indicator */}
                      <div className={cn(
                        'h-2 w-2 rounded-full shrink-0',
                        task.status === 'in_progress' ? 'bg-blue-400' : 'bg-gray-600'
                      )} />

                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <h4 className="text-sm font-medium text-gray-200 truncate">
                            {task.title}
                          </h4>
                          <Badge className={cn('text-[10px] border shrink-0', pri.bg, pri.color)}>
                            {task.priority}
                          </Badge>
                          <span className={cn('text-xs font-medium shrink-0', diff.color)}>
                            {diff.label}
                          </span>
                        </div>
                        <div className="flex items-center gap-3 text-xs text-gray-500">
                          <span className="text-yellow-400 font-medium">
                            +{diff.points} 分
                          </span>
                          <span className={cn('flex items-center gap-1', isOverdue && 'text-red-400')}>
                            <Clock className="h-3 w-3" />
                            {isOverdue ? '已逾期 · ' : ''}
                            {formatDate(task.deadline)}
                          </span>
                          {task.status === 'in_progress' && (
                            <span className="text-blue-400">进行中</span>
                          )}
                        </div>
                      </div>

                      {/* Complete button */}
                      <Button
                        size="sm"
                        className="bg-green-600/80 hover:bg-green-600 text-white border-0 shrink-0 btn-press"
                        onClick={() => handleComplete(task.id)}
                      >
                        <CheckCircle2 className="h-3.5 w-3.5 mr-1" />
                        完成
                      </Button>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>

        {/* Right column: Activity feed */}
        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-gray-100 flex items-center gap-2">
            <Zap className="h-5 w-5 text-yellow-400" />
            团队动态
          </h3>
          <Card className="bg-gray-900/60 border-gray-800">
            <CardContent className="p-4">
              {recentActivities.length === 0 ? (
                <p className="text-sm text-gray-500 text-center py-8">暂无动态</p>
              ) : (
                <div className="space-y-4">
                  {recentActivities.map((activity) => (
                    <div key={activity.id} className="flex items-start gap-3">
                      <Avatar className="h-7 w-7 mt-0.5">
                        <AvatarFallback className="bg-gray-700 text-[10px]">
                          {activity.userName.slice(0, 1)}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm text-gray-300">
                          <span className="font-medium text-gray-200">
                            {activity.userName}
                          </span>
                          {' '}{activity.action}{' '}
                          <span className="text-gray-400">
                            「{activity.targetTitle}」
                          </span>
                        </p>
                        <div className="flex items-center gap-2 mt-0.5">
                          <span className="text-xs text-gray-500">
                            {formatDate(activity.createdAt)}
                          </span>
                          {activity.points && (
                            <span className="text-xs text-green-400 font-medium">
                              +{activity.points} 分
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      {/* KPI Ring Charts */}
      <Card className="bg-gray-900/60 border-gray-800">
        <CardHeader>
          <CardTitle className="text-gray-200 flex items-center gap-2">
            <Trophy className="h-5 w-5 text-yellow-400" />
            KPI 完成度
          </CardTitle>
        </CardHeader>
        <CardContent>
          <KpiRingChart records={mockKpiRecords.filter(r => r.userId === currentUser.id)} />
        </CardContent>
      </Card>

      {/* Points Trend + Contribution Heatmap */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="bg-gray-900/60 border-gray-800">
          <CardHeader>
            <CardTitle className="text-gray-200 flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-purple-400" />
              积分趋势（近 7 天）
            </CardTitle>
          </CardHeader>
          <CardContent>
            <PointsTrendChart records={records} userId={currentUser.id} />
          </CardContent>
        </Card>

        <Card className="bg-gray-900/60 border-gray-800">
          <CardHeader>
            <CardTitle className="text-gray-200 flex items-center gap-2">
              <Calendar className="h-5 w-5 text-green-400" />
              贡献热力图
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ContributionHeatmap
              activities={activities}
              pointsRecords={records}
              userId={currentUser.id}
            />
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
