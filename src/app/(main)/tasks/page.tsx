'use client'

import { useState, useMemo } from 'react'
import { useTaskStore } from '@/stores/task-store'
import { useAuthStore } from '@/stores/auth-store'
import { DIFFICULTY_CONFIG } from '@/lib/constants'
import { mockUsers } from '@/mock/users'
import { formatDate, formatPoints } from '@/lib/utils'
import { cn } from '@/lib/utils'
import { TaskDifficulty, TaskStatus } from '@/lib/types'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog'
import { Target, Coins, Calendar, User, Flame } from 'lucide-react'

const difficultyFilters: { value: TaskDifficulty | 'all'; label: string }[] = [
  { value: 'all', label: '全部' },
  { value: 'easy', label: '简单' },
  { value: 'medium', label: '中等' },
  { value: 'hard', label: '困难' },
  { value: 'legendary', label: '传说' },
]

const statusFilters: { value: TaskStatus | 'all'; label: string }[] = [
  { value: 'all', label: '全部' },
  { value: 'open', label: '开放中' },
  { value: 'claimed', label: '已认领' },
  { value: 'submitted', label: '已提交' },
]

const statusConfig: Record<TaskStatus, { label: string; color: string }> = {
  open: { label: '开放中', color: 'bg-green-500/20 text-green-400 border-green-500/30' },
  claimed: { label: '已认领', color: 'bg-blue-500/20 text-blue-400 border-blue-500/30' },
  submitted: { label: '已提交', color: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30' },
  approved: { label: '已通过', color: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30' },
  rejected: { label: '已驳回', color: 'bg-red-500/20 text-red-400 border-red-500/30' },
}

const difficultyBadgeColor: Record<TaskDifficulty, string> = {
  easy: 'bg-green-500/20 text-green-400 border-green-500/30',
  medium: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
  hard: 'bg-orange-500/20 text-orange-400 border-orange-500/30',
  legendary: 'bg-purple-500/20 text-purple-400 border-purple-500/30',
}

export default function TasksPage() {
  const { tasks, claimTask, submitTask } = useTaskStore()
  const currentUser = useAuthStore((s) => s.currentUser)

  const [difficultyFilter, setDifficultyFilter] = useState<TaskDifficulty | 'all'>('all')
  const [statusFilter, setStatusFilter] = useState<TaskStatus | 'all'>('all')
  const [categoryFilter, setCategoryFilter] = useState<string>('all')

  const [submitDialogOpen, setSubmitDialogOpen] = useState(false)
  const [submitTaskId, setSubmitTaskId] = useState<string | null>(null)
  const [submitNote, setSubmitNote] = useState('')

  const categories = useMemo(() => {
    const cats = Array.from(new Set(tasks.map((t) => t.category)))
    return ['all', ...cats]
  }, [tasks])

  const filteredTasks = useMemo(() => {
    return tasks.filter((t) => {
      if (difficultyFilter !== 'all' && t.difficulty !== difficultyFilter) return false
      if (statusFilter !== 'all' && t.status !== statusFilter) return false
      if (categoryFilter !== 'all' && t.category !== categoryFilter) return false
      return true
    })
  }, [tasks, difficultyFilter, statusFilter, categoryFilter])

  const handleClaim = (taskId: string) => {
    if (!currentUser) return
    claimTask(taskId, currentUser.id)
  }

  const handleOpenSubmit = (taskId: string) => {
    setSubmitTaskId(taskId)
    setSubmitNote('')
    setSubmitDialogOpen(true)
  }

  const handleSubmit = () => {
    if (!submitTaskId || !submitNote.trim()) return
    submitTask(submitTaskId, submitNote.trim())
    setSubmitDialogOpen(false)
    setSubmitTaskId(null)
    setSubmitNote('')
  }

  const getCreatorName = (userId: string) => {
    return mockUsers.find((u) => u.id === userId)?.name ?? '未知'
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <Target className="h-8 w-8 text-orange-400" />
        <div>
          <h1 className="text-2xl font-bold text-gray-100">任务悬赏</h1>
          <p className="text-sm text-gray-400">
            完成任务获取积分奖励，提升你的段位
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="space-y-3">
        {/* Difficulty filter */}
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-xs text-gray-500 w-12 shrink-0">难度</span>
          {difficultyFilters.map((f) => (
            <Button
              key={f.value}
              variant={difficultyFilter === f.value ? 'default' : 'ghost'}
              size="sm"
              className={cn(
                'h-7 text-xs',
                difficultyFilter === f.value
                  ? ''
                  : 'text-gray-400 hover:text-gray-200'
              )}
              onClick={() => setDifficultyFilter(f.value)}
            >
              {f.label}
            </Button>
          ))}
        </div>

        {/* Status filter */}
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-xs text-gray-500 w-12 shrink-0">状态</span>
          {statusFilters.map((f) => (
            <Button
              key={f.value}
              variant={statusFilter === f.value ? 'default' : 'ghost'}
              size="sm"
              className={cn(
                'h-7 text-xs',
                statusFilter === f.value
                  ? ''
                  : 'text-gray-400 hover:text-gray-200'
              )}
              onClick={() => setStatusFilter(f.value)}
            >
              {f.label}
            </Button>
          ))}
        </div>

        {/* Category filter */}
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-xs text-gray-500 w-12 shrink-0">分类</span>
          {categories.map((cat) => (
            <Button
              key={cat}
              variant={categoryFilter === cat ? 'default' : 'ghost'}
              size="sm"
              className={cn(
                'h-7 text-xs',
                categoryFilter === cat
                  ? ''
                  : 'text-gray-400 hover:text-gray-200'
              )}
              onClick={() => setCategoryFilter(cat)}
            >
              {cat === 'all' ? '全部' : cat}
            </Button>
          ))}
        </div>
      </div>

      {/* Task grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredTasks.map((task) => {
          const diffConfig = DIFFICULTY_CONFIG[task.difficulty]
          const status = statusConfig[task.status]
          const isClaimedByMe = currentUser && task.claimedBy === currentUser.id
          const canClaim = task.status === 'open' && currentUser?.role === 'employee'
          const canSubmit = task.status === 'claimed' && isClaimedByMe

          return (
            <Card
              key={task.id}
              className="border-white/10 bg-gray-900/50 flex flex-col"
            >
              <CardHeader className="pb-2">
                <div className="flex items-start justify-between gap-2">
                  <CardTitle className="text-base text-gray-100 leading-snug">
                    {task.title}
                  </CardTitle>
                  <Badge
                    className={cn('shrink-0 text-xs border', status.color)}
                  >
                    {status.label}
                  </Badge>
                </div>
              </CardHeader>

              <CardContent className="flex-1 space-y-4">
                {/* Description */}
                <p className="text-sm text-gray-400 line-clamp-2">
                  {task.description}
                </p>

                {/* Points reward */}
                <div className="flex items-center gap-2">
                  <Coins className="h-5 w-5 text-yellow-400" />
                  <span className="text-xl font-bold text-yellow-400">
                    {formatPoints(task.points)}
                  </span>
                  <span className="text-xs text-gray-500">积分</span>
                </div>

                {/* Meta info */}
                <div className="space-y-1.5">
                  <div className="flex items-center gap-4 text-xs text-gray-500">
                    <span className="flex items-center gap-1">
                      <Flame className="h-3 w-3" />
                      <Badge
                        className={cn(
                          'text-xs border',
                          difficultyBadgeColor[task.difficulty]
                        )}
                      >
                        {diffConfig.label}
                      </Badge>
                    </span>
                    <span className="flex items-center gap-1">
                      <Calendar className="h-3 w-3" />
                      {formatDate(task.deadline)}
                    </span>
                  </div>
                  <div className="flex items-center gap-1 text-xs text-gray-500">
                    <User className="h-3 w-3" />
                    发布者: {getCreatorName(task.createdBy)}
                  </div>
                  {task.category && (
                    <Badge variant="outline" className="text-xs text-gray-400 border-white/10">
                      {task.category}
                    </Badge>
                  )}
                </div>

                {/* Action buttons */}
                {canClaim && (
                  <Button
                    className="w-full bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white font-semibold"
                    onClick={() => handleClaim(task.id)}
                  >
                    认领任务
                  </Button>
                )}
                {canSubmit && (
                  <Button
                    className="w-full bg-gradient-to-r from-blue-500 to-cyan-500 hover:from-blue-600 hover:to-cyan-600 text-white font-semibold"
                    onClick={() => handleOpenSubmit(task.id)}
                  >
                    提交任务
                  </Button>
                )}
              </CardContent>
            </Card>
          )
        })}

        {filteredTasks.length === 0 && (
          <div className="col-span-full text-center py-16 text-gray-500">
            没有符合条件的任务
          </div>
        )}
      </div>

      {/* Submit dialog */}
      <Dialog open={submitDialogOpen} onOpenChange={setSubmitDialogOpen}>
        <DialogContent className="bg-gray-900 border-white/10 sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-gray-100">提交任务</DialogTitle>
            <DialogDescription className="text-gray-400">
              请填写提交说明，描述你完成了什么工作
            </DialogDescription>
          </DialogHeader>
          <Textarea
            placeholder="请输入提交说明..."
            value={submitNote}
            onChange={(e) => setSubmitNote(e.target.value)}
            className="min-h-24 bg-gray-800/50 border-white/10 text-gray-200"
          />
          <DialogFooter>
            <Button
              variant="ghost"
              className="text-gray-400"
              onClick={() => setSubmitDialogOpen(false)}
            >
              取消
            </Button>
            <Button
              disabled={!submitNote.trim()}
              className="bg-gradient-to-r from-blue-500 to-cyan-500 text-white"
              onClick={handleSubmit}
            >
              确认提交
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
