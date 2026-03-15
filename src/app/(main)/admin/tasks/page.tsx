'use client'

import { useState } from 'react'
import { useTaskStore } from '@/stores/task-store'
import { usePointsStore } from '@/stores/points-store'
import { useAuthStore } from '@/stores/auth-store'
import { mockUsers } from '@/mock/users'
import { DIFFICULTY_CONFIG } from '@/lib/constants'
import { formatDate } from '@/lib/utils'
import { Task, TaskDifficulty } from '@/lib/types'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Plus, CheckCircle, XCircle } from 'lucide-react'

const statusConfig: Record<string, { label: string; variant: 'default' | 'secondary' | 'destructive' | 'outline' }> = {
  open: { label: '待认领', variant: 'outline' },
  claimed: { label: '进行中', variant: 'secondary' },
  submitted: { label: '待审核', variant: 'default' },
  approved: { label: '已通过', variant: 'secondary' },
  rejected: { label: '已驳回', variant: 'destructive' },
}

export default function AdminTasksPage() {
  const { tasks, addTask, reviewTask } = useTaskStore()
  const { addRecord } = usePointsStore()
  const updateUserPoints = useAuthStore(s => s.updateUserPoints)
  const [createOpen, setCreateOpen] = useState(false)
  const [reviewOpen, setReviewOpen] = useState(false)
  const [reviewingTask, setReviewingTask] = useState<Task | null>(null)
  const [reviewNote, setReviewNote] = useState('')

  // Create form state
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [points, setPoints] = useState('')
  const [difficulty, setDifficulty] = useState<TaskDifficulty>('medium')
  const [category, setCategory] = useState('')
  const [deadline, setDeadline] = useState('')

  const getUserName = (id?: string) => {
    if (!id) return '-'
    return mockUsers.find(u => u.id === id)?.name ?? id
  }

  const handleCreate = () => {
    if (!title || !description || !points || !category || !deadline) return
    const newTask: Task = {
      id: `t-${Date.now()}`,
      title,
      description,
      points: Number(points),
      difficulty,
      status: 'open',
      createdBy: 'u1',
      deadline,
      category,
    }
    addTask(newTask)
    setCreateOpen(false)
    setTitle('')
    setDescription('')
    setPoints('')
    setDifficulty('medium')
    setCategory('')
    setDeadline('')
  }

  const openReview = (task: Task) => {
    setReviewingTask(task)
    setReviewNote('')
    setReviewOpen(true)
  }

  const handleReview = (approved: boolean) => {
    if (!reviewingTask) return
    reviewTask(reviewingTask.id, approved, reviewNote)
    if (approved && reviewingTask.claimedBy) {
      addRecord({
        id: `p-${Date.now()}`,
        userId: reviewingTask.claimedBy,
        amount: reviewingTask.points,
        reason: `任务完成奖励：${reviewingTask.title}`,
        createdAt: new Date().toISOString(),
      })
      updateUserPoints(reviewingTask.claimedBy, reviewingTask.points)
    }
    setReviewOpen(false)
    setReviewingTask(null)
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-100">任务管理</h1>
        <Button onClick={() => setCreateOpen(true)} className="bg-purple-600 hover:bg-purple-700">
          <Plus className="mr-2 h-4 w-4" />
          创建任务
        </Button>
      </div>

      {/* Task Table */}
      <div className="rounded-lg border border-white/10 bg-gray-900/50">
        <Table>
          <TableHeader>
            <TableRow className="border-white/10 hover:bg-transparent">
              <TableHead className="text-gray-400">标题</TableHead>
              <TableHead className="text-gray-400">难度</TableHead>
              <TableHead className="text-gray-400">积分</TableHead>
              <TableHead className="text-gray-400">状态</TableHead>
              <TableHead className="text-gray-400">认领人</TableHead>
              <TableHead className="text-gray-400">截止日期</TableHead>
              <TableHead className="text-gray-400">操作</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {tasks.map((task) => {
              const diffConf = DIFFICULTY_CONFIG[task.difficulty]
              const statusConf = statusConfig[task.status]
              return (
                <TableRow key={task.id} className="border-white/10 hover:bg-white/5">
                  <TableCell className="font-medium text-gray-200">{task.title}</TableCell>
                  <TableCell>
                    <Badge variant="outline" className={`${diffConf.color} border-current`}>
                      {diffConf.label}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-yellow-400 font-medium">{task.points}</TableCell>
                  <TableCell>
                    <Badge variant={statusConf.variant}>{statusConf.label}</Badge>
                  </TableCell>
                  <TableCell className="text-gray-300">{getUserName(task.claimedBy)}</TableCell>
                  <TableCell className="text-gray-400">{formatDate(task.deadline)}</TableCell>
                  <TableCell>
                    {task.status === 'submitted' && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => openReview(task)}
                        className="border-yellow-500/50 text-yellow-400 hover:bg-yellow-500/10"
                      >
                        审核
                      </Button>
                    )}
                  </TableCell>
                </TableRow>
              )
            })}
          </TableBody>
        </Table>
      </div>

      {/* Create Dialog */}
      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent className="bg-gray-900 border-white/10 text-gray-100">
          <DialogHeader>
            <DialogTitle>创建任务</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>标题 *</Label>
              <Input value={title} onChange={e => setTitle(e.target.value)} placeholder="任务标题" className="bg-gray-800 border-white/10" />
            </div>
            <div className="space-y-2">
              <Label>描述 *</Label>
              <Textarea value={description} onChange={e => setDescription(e.target.value)} placeholder="任务描述" className="bg-gray-800 border-white/10" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>积分奖励 *</Label>
                <Input type="number" value={points} onChange={e => setPoints(e.target.value)} placeholder="100" className="bg-gray-800 border-white/10" />
              </div>
              <div className="space-y-2">
                <Label>难度</Label>
                <Select value={difficulty} onValueChange={v => setDifficulty(v as TaskDifficulty)}>
                  <SelectTrigger className="bg-gray-800 border-white/10">
                    <SelectValue>{DIFFICULTY_CONFIG[difficulty].label}</SelectValue>
                  </SelectTrigger>
                  <SelectContent className="bg-gray-800 border-white/10">
                    {Object.entries(DIFFICULTY_CONFIG).map(([key, conf]) => (
                      <SelectItem key={key} value={key}>{conf.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>分类 *</Label>
                <Input value={category} onChange={e => setCategory(e.target.value)} placeholder="技术" className="bg-gray-800 border-white/10" />
              </div>
              <div className="space-y-2">
                <Label>截止日期 *</Label>
                <Input type="date" value={deadline} onChange={e => setDeadline(e.target.value)} className="bg-gray-800 border-white/10" />
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="ghost" onClick={() => setCreateOpen(false)}>取消</Button>
            <Button onClick={handleCreate} className="bg-purple-600 hover:bg-purple-700">创建</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Review Dialog */}
      <Dialog open={reviewOpen} onOpenChange={setReviewOpen}>
        <DialogContent className="bg-gray-900 border-white/10 text-gray-100">
          <DialogHeader>
            <DialogTitle>审核任务：{reviewingTask?.title}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="rounded-lg bg-gray-800/50 p-4">
              <p className="text-sm text-gray-400 mb-1">提交说明</p>
              <p className="text-gray-200">{reviewingTask?.submissionNote}</p>
            </div>
            <div className="space-y-2">
              <Label>审核备注</Label>
              <Textarea
                value={reviewNote}
                onChange={e => setReviewNote(e.target.value)}
                placeholder="输入审核备注..."
                className="bg-gray-800 border-white/10"
              />
            </div>
          </div>
          <DialogFooter className="gap-2">
            <Button
              variant="destructive"
              onClick={() => handleReview(false)}
            >
              <XCircle className="mr-2 h-4 w-4" />
              驳回
            </Button>
            <Button
              onClick={() => handleReview(true)}
              className="bg-green-600 hover:bg-green-700"
            >
              <CheckCircle className="mr-2 h-4 w-4" />
              通过
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
