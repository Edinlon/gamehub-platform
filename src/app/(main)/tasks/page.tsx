'use client'

import { useState, useMemo } from 'react'
import { useTaskStore } from '@/stores/task-store'
import { useAuthStore } from '@/stores/auth-store'
import { DIFFICULTY_CONFIG, PRIORITY_CONFIG } from '@/lib/constants'
import { mockUsers } from '@/mock/users'
import { formatDate, cn } from '@/lib/utils'
import { Task, TaskDifficulty, TaskPriority, Project } from '@/lib/types'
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
  FolderKanban,
  Plus,
  CheckCircle2,
  Clock,
  Circle,
  Loader2,
  ChevronDown,
  ChevronRight,
  User,
} from 'lucide-react'

const statusConfig = {
  todo: { label: '待开始', icon: Circle, color: 'text-gray-400', bg: 'bg-gray-500/20' },
  in_progress: { label: '进行中', icon: Loader2, color: 'text-blue-400', bg: 'bg-blue-500/20' },
  done: { label: '已完成', icon: CheckCircle2, color: 'text-green-400', bg: 'bg-green-500/20' },
} as const

export default function TasksPage() {
  const { tasks, projects, completeTask, startTask, addTask, addProject } = useTaskStore()
  const currentUser = useAuthStore((s) => s.currentUser)
  const refreshCurrentUser = useAuthStore((s) => s.refreshCurrentUser)

  const [viewMode, setViewMode] = useState<'project' | 'my'>('project')
  const [collapsedProjects, setCollapsedProjects] = useState<Set<string>>(new Set())
  const [createTaskOpen, setCreateTaskOpen] = useState(false)
  const [createProjectOpen, setCreateProjectOpen] = useState(false)
  const [presetProjectId, setPresetProjectId] = useState<string | undefined>()

  // Create task form
  const [taskTitle, setTaskTitle] = useState('')
  const [taskDesc, setTaskDesc] = useState('')
  const [taskDifficulty, setTaskDifficulty] = useState<TaskDifficulty>('medium')
  const [taskPriority, setTaskPriority] = useState<TaskPriority>('P2')
  const [taskAssignee, setTaskAssignee] = useState('')
  const [taskDeadline, setTaskDeadline] = useState('')
  const [taskProjectId, setTaskProjectId] = useState<string>('')

  // Create project form
  const [projName, setProjName] = useState('')
  const [projDesc, setProjDesc] = useState('')
  const [projMembers, setProjMembers] = useState<string[]>([])

  const employees = mockUsers.filter(u => u.role === 'employee')

  const toggleProject = (projectId: string) => {
    setCollapsedProjects(prev => {
      const next = new Set(prev)
      if (next.has(projectId)) next.delete(projectId)
      else next.add(projectId)
      return next
    })
  }

  // Group tasks by project
  const projectGroups = useMemo(() => {
    const groups: { project: Project | null; tasks: Task[] }[] = []
    for (const project of projects) {
      const projectTasks = tasks.filter(t => t.projectId === project.id)
      if (projectTasks.length > 0) {
        groups.push({ project, tasks: projectTasks })
      }
    }
    const independentTasks = tasks.filter(t => !t.projectId)
    if (independentTasks.length > 0) {
      groups.push({ project: null, tasks: independentTasks })
    }
    return groups
  }, [tasks, projects])

  // My tasks view
  const myTasks = useMemo(() => {
    if (!currentUser) return []
    return tasks
      .filter(t => t.assigneeId === currentUser.id && t.status !== 'done')
      .sort((a, b) => {
        const po = { P0: 0, P1: 1, P2: 2, P3: 3 }
        return po[a.priority] - po[b.priority]
      })
  }, [tasks, currentUser])

  const getUserName = (id: string) => mockUsers.find(u => u.id === id)?.name ?? '未知'

  const handleCreateTask = () => {
    if (!taskTitle || !taskAssignee || !taskDeadline) return
    const newTask: Task = {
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
    }
    addTask(newTask)
    setCreateTaskOpen(false)
    resetTaskForm()
  }

  const handleCreateProject = () => {
    if (!projName) return
    const newProject: Project = {
      id: `proj-${Date.now()}`,
      name: projName,
      description: projDesc,
      status: 'active',
      members: projMembers,
      createdBy: currentUser?.id ?? 'u1',
      createdAt: new Date().toISOString(),
    }
    addProject(newProject)
    setCreateProjectOpen(false)
    setProjName('')
    setProjDesc('')
    setProjMembers([])
  }

  const resetTaskForm = () => {
    setTaskTitle('')
    setTaskDesc('')
    setTaskDifficulty('medium')
    setTaskPriority('P2')
    setTaskAssignee('')
    setTaskDeadline('')
    setTaskProjectId('')
    setPresetProjectId(undefined)
  }

  const openCreateTask = (projectId?: string) => {
    resetTaskForm()
    if (projectId) {
      setTaskProjectId(projectId)
      setPresetProjectId(projectId)
    }
    setCreateTaskOpen(true)
  }

  const handleComplete = (taskId: string) => {
    completeTask(taskId)
    refreshCurrentUser()
  }

  const handleStart = (taskId: string) => {
    startTask(taskId)
  }

  const today = new Date().toISOString().split('T')[0]

  const getProjectProgress = (projectTasks: Task[]) => {
    if (projectTasks.length === 0) return 0
    return Math.round((projectTasks.filter(t => t.status === 'done').length / projectTasks.length) * 100)
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <FolderKanban className="h-8 w-8 text-blue-400" />
          <div>
            <h1 className="text-2xl font-bold text-gray-100">项目看板</h1>
            <p className="text-sm text-gray-400">
              {projects.length} 个项目 · {tasks.filter(t => t.status !== 'done').length} 个进行中任务
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {/* View toggle */}
          <div className="flex rounded-lg border border-gray-700 bg-gray-800/50 p-0.5">
            <button
              className={cn(
                'px-3 py-1.5 text-xs font-medium rounded-md transition-colors',
                viewMode === 'project' ? 'bg-gray-700 text-white' : 'text-gray-400 hover:text-gray-200'
              )}
              onClick={() => setViewMode('project')}
            >
              按项目
            </button>
            <button
              className={cn(
                'px-3 py-1.5 text-xs font-medium rounded-md transition-colors',
                viewMode === 'my' ? 'bg-gray-700 text-white' : 'text-gray-400 hover:text-gray-200'
              )}
              onClick={() => setViewMode('my')}
            >
              我的任务
            </button>
          </div>
          {currentUser?.role === 'admin' && (
            <>
              <Button
                variant="outline"
                size="sm"
                className="border-gray-700 text-gray-300 hover:bg-gray-800"
                onClick={() => setCreateProjectOpen(true)}
              >
                <Plus className="h-4 w-4 mr-1" />
                新建项目
              </Button>
              <Button
                size="sm"
                className="bg-purple-600 hover:bg-purple-700"
                onClick={() => openCreateTask()}
              >
                <Plus className="h-4 w-4 mr-1" />
                新建任务
              </Button>
            </>
          )}
        </div>
      </div>

      {viewMode === 'project' ? (
        /* Project grouped view */
        <div className="space-y-4">
          {projectGroups.map(({ project, tasks: groupTasks }) => {
            const projectId = project?.id ?? 'independent'
            const isCollapsed = collapsedProjects.has(projectId)
            const progress = getProjectProgress(groupTasks)
            const todoCount = groupTasks.filter(t => t.status === 'todo').length
            const inProgressCount = groupTasks.filter(t => t.status === 'in_progress').length
            const doneCount = groupTasks.filter(t => t.status === 'done').length

            return (
              <Card key={projectId} className="bg-gray-900/60 border-gray-800">
                <CardHeader
                  className="cursor-pointer hover:bg-gray-800/30 transition-colors"
                  onClick={() => toggleProject(projectId)}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      {isCollapsed ? (
                        <ChevronRight className="h-5 w-5 text-gray-500" />
                      ) : (
                        <ChevronDown className="h-5 w-5 text-gray-500" />
                      )}
                      <div>
                        <CardTitle className="text-base text-gray-100">
                          {project ? project.name : '独立任务'}
                        </CardTitle>
                        {project && (
                          <p className="text-xs text-gray-500 mt-0.5">{project.description}</p>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      {/* Progress bar */}
                      {project && (
                        <div className="flex items-center gap-2">
                          <div className="w-24 h-2 rounded-full bg-gray-800 overflow-hidden">
                            <div
                              className="h-full rounded-full bg-gradient-to-r from-blue-500 to-green-500 transition-all"
                              style={{ width: `${progress}%` }}
                            />
                          </div>
                          <span className="text-xs text-gray-400 w-8">{progress}%</span>
                        </div>
                      )}
                      {/* Task counts */}
                      <div className="flex items-center gap-2 text-xs">
                        <span className="text-gray-500">{todoCount} 待办</span>
                        <span className="text-blue-400">{inProgressCount} 进行中</span>
                        <span className="text-green-400">{doneCount} 完成</span>
                      </div>
                      {project && currentUser?.role === 'admin' && (
                        <Button
                          size="sm"
                          variant="ghost"
                          className="text-gray-400 hover:text-gray-200 h-7"
                          onClick={(e) => {
                            e.stopPropagation()
                            openCreateTask(project.id)
                          }}
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </Button>
                      )}
                    </div>
                  </div>
                </CardHeader>
                {!isCollapsed && (
                  <CardContent className="pt-0">
                    <TaskTable
                      tasks={groupTasks}
                      getUserName={getUserName}
                      today={today}
                      currentUser={currentUser}
                      onComplete={handleComplete}
                      onStart={handleStart}
                    />
                  </CardContent>
                )}
              </Card>
            )
          })}
        </div>
      ) : (
        /* My tasks view */
        <Card className="bg-gray-900/60 border-gray-800">
          <CardHeader>
            <CardTitle className="text-gray-100">我的待办任务</CardTitle>
          </CardHeader>
          <CardContent>
            {myTasks.length === 0 ? (
              <div className="flex flex-col items-center py-12 text-gray-500">
                <CheckCircle2 className="h-10 w-10 mb-3 opacity-30" />
                <p className="text-sm">没有待办任务</p>
              </div>
            ) : (
              <TaskTable
                tasks={myTasks}
                getUserName={getUserName}
                today={today}
                currentUser={currentUser}
                onComplete={handleComplete}
                onStart={handleStart}
              />
            )}
          </CardContent>
        </Card>
      )}

      {/* Create Task Dialog */}
      <Dialog open={createTaskOpen} onOpenChange={setCreateTaskOpen}>
        <DialogContent className="bg-gray-900 border-white/10 text-gray-100">
          <DialogHeader>
            <DialogTitle>新建任务</DialogTitle>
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
                      <SelectItem key={u.id} value={u.id}>{u.name} ({u.department})</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>所属项目</Label>
                <Select value={taskProjectId} onValueChange={v => v && setTaskProjectId(v)}>
                  <SelectTrigger className="bg-gray-800 border-white/10">
                    <SelectValue placeholder="无（独立任务）" />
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

      {/* Create Project Dialog */}
      <Dialog open={createProjectOpen} onOpenChange={setCreateProjectOpen}>
        <DialogContent className="bg-gray-900 border-white/10 text-gray-100">
          <DialogHeader>
            <DialogTitle>新建项目</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>项目名称 *</Label>
              <Input value={projName} onChange={e => setProjName(e.target.value)} placeholder="项目名称" className="bg-gray-800 border-white/10" />
            </div>
            <div className="space-y-2">
              <Label>项目描述</Label>
              <Textarea value={projDesc} onChange={e => setProjDesc(e.target.value)} placeholder="项目描述" className="bg-gray-800 border-white/10" />
            </div>
            <div className="space-y-2">
              <Label>项目成员</Label>
              <div className="flex flex-wrap gap-2">
                {employees.map(u => (
                  <button
                    key={u.id}
                    className={cn(
                      'px-3 py-1.5 text-xs rounded-full border transition-colors',
                      projMembers.includes(u.id)
                        ? 'bg-purple-500/20 border-purple-500/50 text-purple-300'
                        : 'bg-gray-800 border-gray-700 text-gray-400 hover:border-gray-600'
                    )}
                    onClick={() => setProjMembers(prev =>
                      prev.includes(u.id) ? prev.filter(id => id !== u.id) : [...prev, u.id]
                    )}
                  >
                    {u.name}
                  </button>
                ))}
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="ghost" onClick={() => setCreateProjectOpen(false)}>取消</Button>
            <Button onClick={handleCreateProject} className="bg-purple-600 hover:bg-purple-700">创建</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

// Reusable task table component
function TaskTable({
  tasks,
  getUserName,
  today,
  currentUser,
  onComplete,
  onStart,
}: {
  tasks: Task[]
  getUserName: (id: string) => string
  today: string
  currentUser: import('@/lib/types').User | null
  onComplete: (taskId: string) => void
  onStart: (taskId: string) => void
}) {
  // Sort: done at bottom, then by priority
  const sorted = [...tasks].sort((a, b) => {
    if (a.status === 'done' && b.status !== 'done') return 1
    if (a.status !== 'done' && b.status === 'done') return -1
    const po = { P0: 0, P1: 1, P2: 2, P3: 3 }
    return po[a.priority] - po[b.priority]
  })

  return (
    <div className="space-y-1">
      {sorted.map(task => {
        const diff = DIFFICULTY_CONFIG[task.difficulty]
        const pri = PRIORITY_CONFIG[task.priority]
        const status = statusConfig[task.status]
        const StatusIcon = status.icon
        const isOverdue = task.status !== 'done' && task.deadline < today
        const isMyTask = currentUser?.id === task.assigneeId
        const canAct = isMyTask || currentUser?.role === 'admin'

        return (
          <div
            key={task.id}
            className={cn(
              'flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors',
              task.status === 'done' ? 'opacity-50' : 'hover:bg-gray-800/50',
              isOverdue && 'bg-red-500/5'
            )}
          >
            <StatusIcon className={cn('h-4 w-4 shrink-0', status.color)} />
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <span className={cn(
                  'text-sm font-medium truncate',
                  task.status === 'done' ? 'text-gray-500 line-through' : 'text-gray-200'
                )}>
                  {task.title}
                </span>
                <Badge className={cn('text-[10px] border shrink-0', pri.bg, pri.color)}>
                  {task.priority}
                </Badge>
              </div>
            </div>
            <span className={cn('text-xs font-medium shrink-0', diff.color)}>
              {diff.label}
            </span>
            <span className="text-xs text-yellow-400/70 w-12 text-right shrink-0">
              +{diff.points}
            </span>
            <div className="flex items-center gap-1 w-16 shrink-0">
              <User className="h-3 w-3 text-gray-500" />
              <span className="text-xs text-gray-400 truncate">{getUserName(task.assigneeId)}</span>
            </div>
            <span className={cn(
              'text-xs w-20 text-right shrink-0',
              isOverdue ? 'text-red-400' : 'text-gray-500'
            )}>
              {formatDate(task.deadline)}
            </span>
            {/* Actions */}
            <div className="w-16 shrink-0 flex justify-end">
              {canAct && task.status === 'todo' && (
                <Button size="sm" variant="ghost" className="h-7 text-xs text-blue-400 hover:text-blue-300 hover:bg-blue-500/10" onClick={() => onStart(task.id)}>
                  开始
                </Button>
              )}
              {canAct && task.status === 'in_progress' && (
                <Button size="sm" variant="ghost" className="h-7 text-xs text-green-400 hover:text-green-300 hover:bg-green-500/10" onClick={() => onComplete(task.id)}>
                  完成
                </Button>
              )}
              {task.status === 'done' && task.completedAt && (
                <span className="text-[10px] text-gray-500">
                  {formatDate(task.completedAt)}
                </span>
              )}
            </div>
          </div>
        )
      })}
    </div>
  )
}
