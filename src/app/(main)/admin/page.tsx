'use client'

import { useMemo, useState } from 'react'
import { useTaskStore } from '@/stores/task-store'
import { useAuthStore } from '@/stores/auth-store'
import { usePointsStore } from '@/stores/points-store'
import { DIFFICULTY_CONFIG, PRIORITY_CONFIG } from '@/lib/constants'
import { formatDate, formatPoints, cn } from '@/lib/utils'
import { Task, TaskDifficulty, TaskPriority } from '@/lib/types'
import { getTier } from '@/lib/constants'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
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
  Users,
  BarChart3,
  AlertTriangle,
  TrendingUp,
  Zap,
  FolderKanban,
  Plus,
  Coins,
  PieChart,
} from 'lucide-react'
import { TeamPointsBar, TaskStatusDonut, ProjectProgressBars } from '@/components/admin-analytics'

export default function AdminPage() {
  const { tasks, projects, activities, addTask } = useTaskStore()
  const currentUser = useAuthStore((s) => s.currentUser)
  const { addRecord } = usePointsStore()
  const updateUserPoints = useAuthStore(s => s.updateUserPoints)
  const users = useAuthStore(s => s.users)

  const [adjustOpen, setAdjustOpen] = useState(false)
  const [adjustUser, setAdjustUser] = useState('')
  const [adjustAmount, setAdjustAmount] = useState('')
  const [adjustReason, setAdjustReason] = useState('')

  const [createTaskOpen, setCreateTaskOpen] = useState(false)
  const [taskTitle, setTaskTitle] = useState('')
  const [taskDesc, setTaskDesc] = useState('')
  const [taskDifficulty, setTaskDifficulty] = useState<TaskDifficulty>('medium')
  const [taskPriority, setTaskPriority] = useState<TaskPriority>('P2')
  const [taskAssignee, setTaskAssignee] = useState('')
  const [taskDeadline, setTaskDeadline] = useState('')
  const [taskProjectId, setTaskProjectId] = useState('')

  const employees = users.filter(u => u.role === 'employee')
  const today = new Date().toISOString().split('T')[0]

  // Project stats
  const projectStats = useMemo(() => {
    return projects.map(project => {
      const projectTasks = tasks.filter(t => t.projectId === project.id)
      const total = projectTasks.length
      const done = projectTasks.filter(t => t.status === 'done').length
      const overdue = projectTasks.filter(t => t.status !== 'done' && t.deadline < today).length
      const progress = total > 0 ? Math.round((done / total) * 100) : 0
      return { ...project, total, done, overdue, progress, remaining: total - done }
    })
  }, [projects, tasks, today])

  // Team workload
  const teamWorkload = useMemo(() => {
    return employees.map(user => {
      const userTasks = tasks.filter(t => t.assigneeId === user.id)
      const inProgress = userTasks.filter(t => t.status === 'in_progress').length
      const todo = userTasks.filter(t => t.status === 'todo').length
      const done = userTasks.filter(t => t.status === 'done').length
      const overdue = userTasks.filter(t => t.status !== 'done' && t.deadline < today).length
      const dueSoon = userTasks.filter(t => {
        if (t.status === 'done') return false
        const dl = new Date(t.deadline)
        const todayDate = new Date(today)
        const diff = (dl.getTime() - todayDate.getTime()) / (1000 * 60 * 60 * 24)
        return diff >= 0 && diff <= 2
      }).length
      return { ...user, inProgress, todo, done, overdue, dueSoon, total: inProgress + todo }
    }).sort((a, b) => b.total - a.total)
  }, [employees, tasks, today])

  // Recent activities
  const recentActivities = activities.slice(0, 10)

  const handleAdjustPoints = () => {
    if (!adjustUser || !adjustAmount || !adjustReason) return
    const amount = Number(adjustAmount)
    if (isNaN(amount) || amount === 0) return

    addRecord({
      id: `p-${Date.now()}`,
      userId: adjustUser,
      amount,
      reason: adjustReason,
      createdAt: new Date().toISOString(),
    })
    updateUserPoints(adjustUser, amount)

    setAdjustOpen(false)
    setAdjustUser('')
    setAdjustAmount('')
    setAdjustReason('')
  }

  const handleCreateTask = () => {
    if (!taskTitle || !taskAssignee || !taskDeadline) return
    addTask({
      id: `t-${Date.now()}`,
      title: taskTitle,
      description: taskDesc,
      difficulty: taskDifficulty,
      priority: taskPriority,
      status: 'todo',
      projectId: taskProjectId || undefined,
      assigneeId: taskAssignee,
      createdBy: currentUser?.id ?? 'u1',
      deadline: taskDeadline,
      createdAt: new Date().toISOString(),
    })
    setCreateTaskOpen(false)
    setTaskTitle('')
    setTaskDesc('')
    setTaskDifficulty('medium')
    setTaskPriority('P2')
    setTaskAssignee('')
    setTaskDeadline('')
    setTaskProjectId('')
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Users className="h-8 w-8 text-cyan-400" />
          <div>
            <h1 className="text-2xl font-bold text-gray-100">团队总览</h1>
            <p className="text-sm text-gray-400">
              {employees.length} 名成员 · {projects.filter(p => p.status === 'active').length} 个活跃项目
            </p>
          </div>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            className="border-gray-700 text-gray-300"
            onClick={() => setAdjustOpen(true)}
          >
            <Coins className="h-4 w-4 mr-1" />
            手动加分
          </Button>
          <Button
            size="sm"
            className="bg-purple-600 hover:bg-purple-700"
            onClick={() => setCreateTaskOpen(true)}
          >
            <Plus className="h-4 w-4 mr-1" />
            分配任务
          </Button>
        </div>
      </div>

      {/* Project Progress */}
      <Card className="bg-gray-900/60 border-gray-800">
        <CardHeader>
          <CardTitle className="text-gray-200 flex items-center gap-2">
            <FolderKanban className="h-5 w-5 text-blue-400" />
            项目进度
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {projectStats.map(project => (
              <div key={project.id} className="space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium text-gray-200">{project.name}</span>
                    {project.overdue > 0 && (
                      <Badge className="text-[10px] bg-red-500/20 text-red-400 border-red-500/30">
                        {project.overdue} 逾期
                      </Badge>
                    )}
                  </div>
                  <span className="text-xs text-gray-400">
                    {project.done}/{project.total} 完成 · 还剩 {project.remaining} 个任务
                  </span>
                </div>
                <div className="h-2.5 rounded-full bg-gray-800 overflow-hidden">
                  <div
                    className={cn(
                      'h-full rounded-full transition-all duration-500',
                      project.progress >= 80 ? 'bg-gradient-to-r from-green-500 to-emerald-400' :
                      project.progress >= 40 ? 'bg-gradient-to-r from-blue-500 to-cyan-400' :
                      'bg-gradient-to-r from-yellow-500 to-orange-400'
                    )}
                    style={{ width: `${project.progress}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Team Workload — 2 columns */}
        <Card className="lg:col-span-2 bg-gray-900/60 border-gray-800">
          <CardHeader>
            <CardTitle className="text-gray-200 flex items-center gap-2">
              <BarChart3 className="h-5 w-5 text-purple-400" />
              团队工作量
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {teamWorkload.map(member => {
                const tier = getTier(member.totalPointsEarned)
                return (
                  <div key={member.id} className="flex items-center gap-4 p-3 rounded-lg hover:bg-gray-800/30 transition-colors">
                    <Avatar className="h-9 w-9">
                      <AvatarFallback className="bg-gray-700 text-sm">
                        {member.name.slice(0, 1)}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-medium text-gray-200">{member.name}</span>
                        <span className="text-xs text-gray-500">{member.department}</span>
                        <Badge
                          className="text-[10px] font-semibold"
                          style={{ backgroundColor: tier.color + '22', color: tier.color, borderColor: tier.color + '44' }}
                        >
                          {tier.name}
                        </Badge>
                      </div>
                      <div className="flex items-center gap-3 mt-1 text-xs">
                        <span className="text-blue-400">{member.inProgress} 进行中</span>
                        <span className="text-gray-500">{member.todo} 待办</span>
                        <span className="text-green-400">{member.done} 已完成</span>
                        {member.overdue > 0 && (
                          <span className="text-red-400 flex items-center gap-1">
                            <AlertTriangle className="h-3 w-3" />
                            {member.overdue} 逾期
                          </span>
                        )}
                        {member.dueSoon > 0 && (
                          <span className="text-yellow-400">{member.dueSoon} 即将到期</span>
                        )}
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <div className="text-sm font-bold text-green-400">
                        +{formatPoints(member.weeklyPoints)}
                      </div>
                      <div className="text-[10px] text-gray-500">本周积分</div>
                    </div>
                    {member.total === 0 && (
                      <Badge className="text-[10px] bg-yellow-500/20 text-yellow-400 border-yellow-500/30 shrink-0">
                        <AlertTriangle className="h-3 w-3 mr-0.5" />
                        空闲
                      </Badge>
                    )}
                  </div>
                )
              })}
            </div>
          </CardContent>
        </Card>

        {/* Recent Activity */}
        <Card className="bg-gray-900/60 border-gray-800">
          <CardHeader>
            <CardTitle className="text-gray-200 flex items-center gap-2">
              <Zap className="h-5 w-5 text-yellow-400" />
              本周动态
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentActivities.map(activity => (
                <div key={activity.id} className="flex items-start gap-3">
                  <Avatar className="h-7 w-7 mt-0.5">
                    <AvatarFallback className="bg-gray-700 text-[10px]">
                      {activity.userName.slice(0, 1)}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-gray-300">
                      <span className="font-medium text-gray-200">{activity.userName}</span>
                      {' '}{activity.action}{' '}
                      <span className="text-gray-400">「{activity.targetTitle}」</span>
                    </p>
                    <div className="flex items-center gap-2 mt-0.5">
                      <span className="text-xs text-gray-500">{formatDate(activity.createdAt)}</span>
                      {activity.points && (
                        <span className="text-xs text-green-400 font-medium">+{activity.points} 分</span>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Data Analytics Section */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="bg-gray-900/60 border-gray-800">
          <CardHeader>
            <CardTitle className="text-gray-200 flex items-center gap-2">
              <BarChart3 className="h-5 w-5 text-indigo-400" />
              团队积分分布
            </CardTitle>
          </CardHeader>
          <CardContent>
            <TeamPointsBar users={users} />
          </CardContent>
        </Card>

        <Card className="bg-gray-900/60 border-gray-800">
          <CardHeader>
            <CardTitle className="text-gray-200 flex items-center gap-2">
              <PieChart className="h-5 w-5 text-green-400" />
              任务完成率
            </CardTitle>
          </CardHeader>
          <CardContent className="flex justify-center">
            <TaskStatusDonut tasks={tasks} />
          </CardContent>
        </Card>
      </div>

      <Card className="bg-gray-900/60 border-gray-800">
        <CardHeader>
          <CardTitle className="text-gray-200 flex items-center gap-2">
            <FolderKanban className="h-5 w-5 text-cyan-400" />
            项目进度对比
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ProjectProgressBars projects={projects} tasks={tasks} />
        </CardContent>
      </Card>

      {/* Adjust Points Dialog */}
      <Dialog open={adjustOpen} onOpenChange={setAdjustOpen}>
        <DialogContent className="bg-gray-900 border-white/10 text-gray-100">
          <DialogHeader>
            <DialogTitle>手动调整积分</DialogTitle>
            <DialogDescription className="text-gray-400">
              为团队成员手动加减积分
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>成员</Label>
              <Select value={adjustUser} onValueChange={v => v && setAdjustUser(v)}>
                <SelectTrigger className="bg-gray-800 border-white/10">
                  <SelectValue placeholder="选择成员" />
                </SelectTrigger>
                <SelectContent className="bg-gray-800 border-white/10">
                  {employees.map(u => (
                    <SelectItem key={u.id} value={u.id}>{u.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>积分（正数加分，负数扣分）</Label>
              <Input type="number" value={adjustAmount} onChange={e => setAdjustAmount(e.target.value)} placeholder="100" className="bg-gray-800 border-white/10" />
            </div>
            <div className="space-y-2">
              <Label>原因</Label>
              <Input value={adjustReason} onChange={e => setAdjustReason(e.target.value)} placeholder="手动加分原因" className="bg-gray-800 border-white/10" />
            </div>
          </div>
          <DialogFooter>
            <Button variant="ghost" onClick={() => setAdjustOpen(false)}>取消</Button>
            <Button onClick={handleAdjustPoints} className="bg-purple-600 hover:bg-purple-700">确认</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Create Task Dialog */}
      <Dialog open={createTaskOpen} onOpenChange={setCreateTaskOpen}>
        <DialogContent className="bg-gray-900 border-white/10 text-gray-100">
          <DialogHeader>
            <DialogTitle>分配任务</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>标题 *</Label>
              <Input value={taskTitle} onChange={e => setTaskTitle(e.target.value)} placeholder="任务标题" className="bg-gray-800 border-white/10" />
            </div>
            <div className="space-y-2">
              <Label>描述</Label>
              <Textarea value={taskDesc} onChange={e => setTaskDesc(e.target.value)} placeholder="任务描述" className="bg-gray-800 border-white/10" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>负责人 *</Label>
                <Select value={taskAssignee} onValueChange={v => v && setTaskAssignee(v)}>
                  <SelectTrigger className="bg-gray-800 border-white/10">
                    <SelectValue placeholder="选择负责人" />
                  </SelectTrigger>
                  <SelectContent className="bg-gray-800 border-white/10">
                    {employees.map(u => (
                      <SelectItem key={u.id} value={u.id}>{u.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>所属项目</Label>
                <Select value={taskProjectId} onValueChange={v => setTaskProjectId(!v || v === 'none' ? '' : v)}>
                  <SelectTrigger className="bg-gray-800 border-white/10">
                    <SelectValue placeholder="无" />
                  </SelectTrigger>
                  <SelectContent className="bg-gray-800 border-white/10">
                    <SelectItem value="none">无（独立任务）</SelectItem>
                    {projects.map(p => (
                      <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label>优先级</Label>
                <Select value={taskPriority} onValueChange={v => v && setTaskPriority(v as TaskPriority)}>
                  <SelectTrigger className="bg-gray-800 border-white/10">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-gray-800 border-white/10">
                    {Object.entries(PRIORITY_CONFIG).map(([k, v]) => (
                      <SelectItem key={k} value={k}>{v.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>难度</Label>
                <Select value={taskDifficulty} onValueChange={v => v && setTaskDifficulty(v as TaskDifficulty)}>
                  <SelectTrigger className="bg-gray-800 border-white/10">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-gray-800 border-white/10">
                    {Object.entries(DIFFICULTY_CONFIG).map(([k, v]) => (
                      <SelectItem key={k} value={k}>{v.label} (+{v.points}分)</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>截止日期 *</Label>
                <Input type="date" value={taskDeadline} onChange={e => setTaskDeadline(e.target.value)} className="bg-gray-800 border-white/10" />
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="ghost" onClick={() => setCreateTaskOpen(false)}>取消</Button>
            <Button onClick={handleCreateTask} className="bg-purple-600 hover:bg-purple-700">创建</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
