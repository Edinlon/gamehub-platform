'use client'

import { useState, useMemo } from 'react'
import { useTaskStore } from '@/stores/task-store'
import { useAuthStore } from '@/stores/auth-store'
import { DIFFICULTY_CONFIG, PRIORITY_CONFIG } from '@/lib/constants'
import { formatDate, cn } from '@/lib/utils'
import { Task, TaskDifficulty, TaskPriority, TaskStatus, Project, ProjectStatus } from '@/lib/types'
import { showPointsToast } from '@/components/points-toast'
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
  Circle,
  Loader2,
  ChevronDown,
  ChevronRight,
  User,
  Search,
  Filter,
  Pause,
  Play,
  CalendarCheck,
  Edit3,
} from 'lucide-react'

const statusConfig = {
  todo: { label: '待开始', icon: Circle, color: 'text-gray-400', bg: 'bg-gray-500/20' },
  in_progress: { label: '进行中', icon: Loader2, color: 'text-blue-400', bg: 'bg-blue-500/20' },
  done: { label: '已完成', icon: CheckCircle2, color: 'text-green-400', bg: 'bg-green-500/20' },
} as const

const projectStatusConfig = {
  active: { label: '进行中', color: 'text-green-400', bg: 'bg-green-500/20 border-green-500/30' },
  completed: { label: '已完成', color: 'text-blue-400', bg: 'bg-blue-500/20 border-blue-500/30' },
  paused: { label: '已暂停', color: 'text-yellow-400', bg: 'bg-yellow-500/20 border-yellow-500/30' },
} as const

export default function TasksPage() {
  const { tasks, projects, completeTask, startTask, addTask, addProject, updateTask, updateProject } = useTaskStore()
  const currentUser = useAuthStore((s) => s.currentUser)
  const refreshCurrentUser = useAuthStore((s) => s.refreshCurrentUser)
  const users = useAuthStore((s) => s.users)

  const [viewMode, setViewMode] = useState<'project' | 'my'>('project')
  const [collapsedProjects, setCollapsedProjects] = useState<Set<string>>(new Set())
  const [createTaskOpen, setCreateTaskOpen] = useState(false)
  const [createProjectOpen, setCreateProjectOpen] = useState(false)

  // Search & Filter
  const [searchQuery, setSearchQuery] = useState('')
  const [filterStatus, setFilterStatus] = useState<TaskStatus | 'all'>('all')
  const [filterPriority, setFilterPriority] = useState<TaskPriority | 'all'>('all')
  const [filterDifficulty, setFilterDifficulty] = useState<TaskDifficulty | 'all'>('all')

  // Task detail dialog
  const [detailTask, setDetailTask] = useState<Task | null>(null)
  const [detailOpen, setDetailOpen] = useState(false)
  const [isEditing, setIsEditing] = useState(false)
  const [editTitle, setEditTitle] = useState('')
  const [editDesc, setEditDesc] = useState('')
  const [editPriority, setEditPriority] = useState<TaskPriority>('P2')
  const [editDifficulty, setEditDifficulty] = useState<TaskDifficulty>('medium')
  const [editAssignee, setEditAssignee] = useState('')
  const [editDeadline, setEditDeadline] = useState('')
  const [editStatus, setEditStatus] = useState<TaskStatus>('todo')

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

  const employees = users.filter(u => u.role === 'employee')

  const toggleProject = (projectId: string) => {
    setCollapsedProjects(prev => {
      const next = new Set(prev)
      if (next.has(projectId)) next.delete(projectId)
      else next.add(projectId)
      return next
    })
  }

  const filteredTasks = useMemo(() => {
    return tasks.filter(t => {
      if (searchQuery && !t.title.toLowerCase().includes(searchQuery.toLowerCase())) return false
      if (filterStatus !== 'all' && t.status !== filterStatus) return false
      if (filterPriority !== 'all' && t.priority !== filterPriority) return false
      if (filterDifficulty !== 'all' && t.difficulty !== filterDifficulty) return false
      return true
    })
  }, [tasks, searchQuery, filterStatus, filterPriority, filterDifficulty])

  const projectGroups = useMemo(() => {
    const groups: { project: Project | null; tasks: Task[] }[] = []
    for (const project of projects) {
      const projectTasks = filteredTasks.filter(t => t.projectId === project.id)
      if (projectTasks.length > 0 || !searchQuery) {
        groups.push({ project, tasks: projectTasks })
      }
    }
    const independentTasks = filteredTasks.filter(t => !t.projectId)
    if (independentTasks.length > 0) {
      groups.push({ project: null, tasks: independentTasks })
    }
    return groups
  }, [filteredTasks, projects, searchQuery])

  const myTasks = useMemo(() => {
    if (!currentUser) return []
    return filteredTasks
      .filter(t => t.assigneeId === currentUser.id && t.status !== 'done')
      .sort((a, b) => {
        const po = { P0: 0, P1: 1, P2: 2, P3: 3 }
        return po[a.priority] - po[b.priority]
      })
  }, [filteredTasks, currentUser])

  const getUserName = (id: string) => users.find(u => u.id === id)?.name ?? '未知'

  const openTaskDetail = (task: Task) => {
    setDetailTask(task)
    setDetailOpen(true)
    setIsEditing(false)
  }

  const startEditing = () => {
    if (!detailTask) return
    setEditTitle(detailTask.title)
    setEditDesc(detailTask.description)
    setEditPriority(detailTask.priority)
    setEditDifficulty(detailTask.difficulty)
    setEditAssignee(detailTask.assigneeId)
    setEditDeadline(detailTask.deadline)
    setEditStatus(detailTask.status)
    setIsEditing(true)
  }

  const saveEdit = () => {
    if (!detailTask) return
    const updates = {
      title: editTitle,
      description: editDesc,
      priority: editPriority,
      difficulty: editDifficulty,
      assigneeId: editAssignee,
      deadline: editDeadline,
      status: editStatus,
    }
    updateTask(detailTask.id, updates)
    setDetailTask({ ...detailTask, ...updates })
    setIsEditing(false)
  }

  const handleProjectStatus = (projectId: string, status: ProjectStatus, e: React.MouseEvent) => {
    e.stopPropagation()
    updateProject(projectId, { status })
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
    resetTaskForm()
  }

  const handleCreateProject = () => {
    if (!projName) return
    addProject({
      id: `proj-${Date.now()}`,
      name: projName,
      description: projDesc,
      status: 'active',
      members: projMembers,
      createdBy: currentUser?.id ?? 'u1',
      createdAt: new Date().toISOString(),
    })
    setCreateProjectOpen(false)
    setProjName(''); setProjDesc(''); setProjMembers([])
  }

  const resetTaskForm = () => {
    setTaskTitle(''); setTaskDesc(''); setTaskDifficulty('medium'); setTaskPriority('P2')
    setTaskAssignee(''); setTaskDeadline(''); setTaskProjectId('')
  }

  const openCreateTask = (projectId?: string) => {
    resetTaskForm()
    if (projectId) setTaskProjectId(projectId)
    setCreateTaskOpen(true)
  }

  const handleComplete = (taskId: string) => {
    const task = tasks.find(t => t.id === taskId)
    const result = completeTask(taskId)
    refreshCurrentUser()
    if (result && task) showPointsToast(result.points, result.onTime, task.title)
  }

  const handleStart = (taskId: string) => { startTask(taskId) }

  const today = new Date().toISOString().split('T')[0]
  const hasActiveFilters = searchQuery || filterStatus !== 'all' || filterPriority !== 'all' || filterDifficulty !== 'all'

  return (
    <div className="space-y-6 animate-fade-in-up">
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
          <div className="flex rounded-lg border border-gray-700 bg-gray-800/50 p-0.5">
            <button className={cn('px-3 py-1.5 text-xs font-medium rounded-md transition-colors', viewMode === 'project' ? 'bg-gray-700 text-white' : 'text-gray-400 hover:text-gray-200')} onClick={() => setViewMode('project')}>按项目</button>
            <button className={cn('px-3 py-1.5 text-xs font-medium rounded-md transition-colors', viewMode === 'my' ? 'bg-gray-700 text-white' : 'text-gray-400 hover:text-gray-200')} onClick={() => setViewMode('my')}>我的任务</button>
          </div>
          {currentUser?.role === 'admin' && (
            <>
              <Button variant="outline" size="sm" className="border-gray-700 text-gray-300 hover:bg-gray-800" onClick={() => setCreateProjectOpen(true)}>
                <Plus className="h-4 w-4 mr-1" />新建项目
              </Button>
              <Button size="sm" className="bg-purple-600 hover:bg-purple-700 btn-press" onClick={() => openCreateTask()}>
                <Plus className="h-4 w-4 mr-1" />新建任务
              </Button>
            </>
          )}
        </div>
      </div>

      {/* Search & Filter Bar */}
      <div className="flex flex-wrap items-center gap-3 rounded-xl border border-gray-800 bg-gray-900/60 p-4">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-500" />
          <Input placeholder="搜索任务..." value={searchQuery} onChange={e => setSearchQuery(e.target.value)} className="pl-9 bg-gray-800 border-white/10 text-sm" />
        </div>
        <div className="flex items-center gap-2">
          <Filter className="h-4 w-4 text-gray-500" />
          <Select value={filterStatus} onValueChange={v => setFilterStatus(v as TaskStatus | 'all')}>
            <SelectTrigger className="w-[110px] bg-gray-800 border-white/10 text-xs h-9"><SelectValue placeholder="状态" /></SelectTrigger>
            <SelectContent className="bg-gray-800 border-white/10">
              <SelectItem value="all">全部状态</SelectItem>
              <SelectItem value="todo">待开始</SelectItem>
              <SelectItem value="in_progress">进行中</SelectItem>
              <SelectItem value="done">已完成</SelectItem>
            </SelectContent>
          </Select>
          <Select value={filterPriority} onValueChange={v => setFilterPriority(v as TaskPriority | 'all')}>
            <SelectTrigger className="w-[110px] bg-gray-800 border-white/10 text-xs h-9"><SelectValue placeholder="优先级" /></SelectTrigger>
            <SelectContent className="bg-gray-800 border-white/10">
              <SelectItem value="all">全部优先级</SelectItem>
              {Object.entries(PRIORITY_CONFIG).map(([k, v]) => (<SelectItem key={k} value={k}>{v.label}</SelectItem>))}
            </SelectContent>
          </Select>
          <Select value={filterDifficulty} onValueChange={v => setFilterDifficulty(v as TaskDifficulty | 'all')}>
            <SelectTrigger className="w-[100px] bg-gray-800 border-white/10 text-xs h-9"><SelectValue placeholder="难度" /></SelectTrigger>
            <SelectContent className="bg-gray-800 border-white/10">
              <SelectItem value="all">全部难度</SelectItem>
              {Object.entries(DIFFICULTY_CONFIG).map(([k, v]) => (<SelectItem key={k} value={k}>{v.label}</SelectItem>))}
            </SelectContent>
          </Select>
          {hasActiveFilters && (
            <Button variant="ghost" size="sm" className="text-xs text-gray-400 hover:text-gray-200 h-9" onClick={() => { setSearchQuery(''); setFilterStatus('all'); setFilterPriority('all'); setFilterDifficulty('all') }}>
              清除筛选
            </Button>
          )}
        </div>
      </div>

      {viewMode === 'project' ? (
        <div className="space-y-4">
          {projectGroups.map(({ project, tasks: groupTasks }) => {
            const projectId = project?.id ?? 'independent'
            const isCollapsed = collapsedProjects.has(projectId)
            const allProjectTasks = project ? tasks.filter(t => t.projectId === project.id) : groupTasks
            const progress = project ? Math.round((allProjectTasks.filter(t => t.status === 'done').length / Math.max(allProjectTasks.length, 1)) * 100) : 0
            const todoCount = allProjectTasks.filter(t => t.status === 'todo').length
            const inProgressCount = allProjectTasks.filter(t => t.status === 'in_progress').length
            const doneCount = allProjectTasks.filter(t => t.status === 'done').length
            const isInactive = project && project.status !== 'active'

            return (
              <Card key={projectId} className={cn('bg-gray-900/60 border-gray-800 transition-opacity', isInactive && 'opacity-60')}>
                <CardHeader className="cursor-pointer hover:bg-gray-800/30 transition-colors" onClick={() => toggleProject(projectId)}>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      {isCollapsed ? <ChevronRight className="h-5 w-5 text-gray-500" /> : <ChevronDown className="h-5 w-5 text-gray-500" />}
                      <div>
                        <div className="flex items-center gap-2">
                          <CardTitle className="text-base text-gray-100">{project ? project.name : '独立任务'}</CardTitle>
                          {project && (
                            <Badge className={cn('text-[10px] border', projectStatusConfig[project.status].bg, projectStatusConfig[project.status].color)}>
                              {projectStatusConfig[project.status].label}
                            </Badge>
                          )}
                        </div>
                        {project && <p className="text-xs text-gray-500 mt-0.5">{project.description}</p>}
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      {project && (
                        <div className="flex items-center gap-2">
                          <div className="w-24 h-2 rounded-full bg-gray-800 overflow-hidden">
                            <div className="h-full rounded-full bg-gradient-to-r from-blue-500 to-green-500 transition-all" style={{ width: `${progress}%` }} />
                          </div>
                          <span className="text-xs text-gray-400 w-8">{progress}%</span>
                        </div>
                      )}
                      <div className="flex items-center gap-2 text-xs">
                        <span className="text-gray-500">{todoCount} 待办</span>
                        <span className="text-blue-400">{inProgressCount} 进行中</span>
                        <span className="text-green-400">{doneCount} 完成</span>
                      </div>
                      {project && currentUser?.role === 'admin' && (
                        <div className="flex items-center gap-1" onClick={e => e.stopPropagation()}>
                          {project.status !== 'active' && (
                            <Button size="sm" variant="ghost" className="h-7 text-xs text-green-400 hover:text-green-300 hover:bg-green-500/10" onClick={(e) => handleProjectStatus(project.id, 'active', e)}>
                              <Play className="h-3 w-3 mr-1" />激活
                            </Button>
                          )}
                          {project.status === 'active' && (
                            <>
                              <Button size="sm" variant="ghost" className="h-7 text-xs text-yellow-400 hover:text-yellow-300 hover:bg-yellow-500/10" onClick={(e) => handleProjectStatus(project.id, 'paused', e)}>
                                <Pause className="h-3 w-3 mr-1" />暂停
                              </Button>
                              <Button size="sm" variant="ghost" className="h-7 text-xs text-blue-400 hover:text-blue-300 hover:bg-blue-500/10" onClick={(e) => handleProjectStatus(project.id, 'completed', e)}>
                                <CalendarCheck className="h-3 w-3 mr-1" />完成
                              </Button>
                            </>
                          )}
                        </div>
                      )}
                      {project && currentUser?.role === 'admin' && (
                        <Button size="sm" variant="ghost" className="text-gray-400 hover:text-gray-200 h-7" onClick={(e) => { e.stopPropagation(); openCreateTask(project.id) }}>
                          <Plus className="h-3.5 w-3.5" />
                        </Button>
                      )}
                    </div>
                  </div>
                </CardHeader>
                {!isCollapsed && (
                  <CardContent className="pt-0">
                    {groupTasks.length === 0 ? (
                      <p className="text-sm text-gray-500 text-center py-4">无匹配任务</p>
                    ) : (
                      <TaskTable tasks={groupTasks} getUserName={getUserName} today={today} currentUser={currentUser} onComplete={handleComplete} onStart={handleStart} onClickTask={openTaskDetail} />
                    )}
                  </CardContent>
                )}
              </Card>
            )
          })}
        </div>
      ) : (
        <Card className="bg-gray-900/60 border-gray-800">
          <CardHeader><CardTitle className="text-gray-100">我的待办任务</CardTitle></CardHeader>
          <CardContent>
            {myTasks.length === 0 ? (
              <div className="flex flex-col items-center py-12 text-gray-500">
                <CheckCircle2 className="h-10 w-10 mb-3 opacity-30" />
                <p className="text-sm">没有待办任务</p>
              </div>
            ) : (
              <TaskTable tasks={myTasks} getUserName={getUserName} today={today} currentUser={currentUser} onComplete={handleComplete} onStart={handleStart} onClickTask={openTaskDetail} />
            )}
          </CardContent>
        </Card>
      )}

      {/* Task Detail Dialog */}
      <Dialog open={detailOpen} onOpenChange={setDetailOpen}>
        <DialogContent className="bg-gray-900 border-white/10 text-gray-100 sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>{isEditing ? '编辑任务' : '任务详情'}</DialogTitle>
          </DialogHeader>
          {detailTask && !isEditing && (
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-gray-100">{detailTask.title}</h3>
              <div className="flex flex-wrap gap-2">
                <Badge className={cn('text-xs border', PRIORITY_CONFIG[detailTask.priority].bg, PRIORITY_CONFIG[detailTask.priority].color)}>{PRIORITY_CONFIG[detailTask.priority].label}</Badge>
                <Badge className={cn('text-xs border', statusConfig[detailTask.status].bg, statusConfig[detailTask.status].color)}>{statusConfig[detailTask.status].label}</Badge>
                <span className={cn('text-xs font-medium px-2 py-0.5 rounded', DIFFICULTY_CONFIG[detailTask.difficulty].color)}>{DIFFICULTY_CONFIG[detailTask.difficulty].label} (+{DIFFICULTY_CONFIG[detailTask.difficulty].points}分)</span>
              </div>
              {detailTask.description && (
                <div>
                  <Label className="text-gray-400 text-xs">描述</Label>
                  <p className="text-sm text-gray-300 mt-1 whitespace-pre-wrap">{detailTask.description}</p>
                </div>
              )}
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div><Label className="text-gray-400 text-xs">负责人</Label><p className="text-gray-200 mt-1">{getUserName(detailTask.assigneeId)}</p></div>
                <div><Label className="text-gray-400 text-xs">截止日期</Label><p className={cn('mt-1', detailTask.deadline < today && detailTask.status !== 'done' ? 'text-red-400' : 'text-gray-200')}>{formatDate(detailTask.deadline)}</p></div>
                <div><Label className="text-gray-400 text-xs">创建时间</Label><p className="text-gray-200 mt-1">{formatDate(detailTask.createdAt)}</p></div>
                {detailTask.completedAt && (<div><Label className="text-gray-400 text-xs">完成时间</Label><p className="text-green-400 mt-1">{formatDate(detailTask.completedAt)}</p></div>)}
              </div>
            </div>
          )}
          {detailTask && isEditing && (
            <div className="space-y-4">
              <div className="space-y-2"><Label>标题</Label><Input value={editTitle} onChange={e => setEditTitle(e.target.value)} className="bg-gray-800 border-white/10" /></div>
              <div className="space-y-2"><Label>描述</Label><Textarea value={editDesc} onChange={e => setEditDesc(e.target.value)} className="bg-gray-800 border-white/10" /></div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>状态</Label>
                  <Select value={editStatus} onValueChange={v => setEditStatus(v as TaskStatus)}><SelectTrigger className="bg-gray-800 border-white/10"><SelectValue /></SelectTrigger><SelectContent className="bg-gray-800 border-white/10"><SelectItem value="todo">待开始</SelectItem><SelectItem value="in_progress">进行中</SelectItem><SelectItem value="done">已完成</SelectItem></SelectContent></Select>
                </div>
                <div className="space-y-2">
                  <Label>负责人</Label>
                  <Select value={editAssignee} onValueChange={v => v && setEditAssignee(v)}><SelectTrigger className="bg-gray-800 border-white/10"><SelectValue /></SelectTrigger><SelectContent className="bg-gray-800 border-white/10">{employees.map(u => (<SelectItem key={u.id} value={u.id}>{u.name}</SelectItem>))}</SelectContent></Select>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label>优先级</Label>
                  <Select value={editPriority} onValueChange={v => setEditPriority(v as TaskPriority)}><SelectTrigger className="bg-gray-800 border-white/10"><SelectValue /></SelectTrigger><SelectContent className="bg-gray-800 border-white/10">{Object.entries(PRIORITY_CONFIG).map(([k, v]) => (<SelectItem key={k} value={k}>{v.label}</SelectItem>))}</SelectContent></Select>
                </div>
                <div className="space-y-2">
                  <Label>难度</Label>
                  <Select value={editDifficulty} onValueChange={v => setEditDifficulty(v as TaskDifficulty)}><SelectTrigger className="bg-gray-800 border-white/10"><SelectValue /></SelectTrigger><SelectContent className="bg-gray-800 border-white/10">{Object.entries(DIFFICULTY_CONFIG).map(([k, v]) => (<SelectItem key={k} value={k}>{v.label}</SelectItem>))}</SelectContent></Select>
                </div>
                <div className="space-y-2"><Label>截止日期</Label><Input type="date" value={editDeadline} onChange={e => setEditDeadline(e.target.value)} className="bg-gray-800 border-white/10" /></div>
              </div>
            </div>
          )}
          <DialogFooter>
            {!isEditing && currentUser?.role === 'admin' && (<Button variant="outline" className="border-gray-700 text-gray-300" onClick={startEditing}><Edit3 className="h-4 w-4 mr-1" />编辑</Button>)}
            {isEditing && (<><Button variant="ghost" onClick={() => setIsEditing(false)}>取消</Button><Button onClick={saveEdit} className="bg-purple-600 hover:bg-purple-700">保存</Button></>)}
            {!isEditing && (<Button variant="ghost" onClick={() => setDetailOpen(false)}>关闭</Button>)}
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Create Task Dialog */}
      <Dialog open={createTaskOpen} onOpenChange={setCreateTaskOpen}>
        <DialogContent className="bg-gray-900 border-white/10 text-gray-100">
          <DialogHeader><DialogTitle>新建任务</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2"><Label>标题 *</Label><Input value={taskTitle} onChange={e => setTaskTitle(e.target.value)} placeholder="任务标题" className="bg-gray-800 border-white/10" /></div>
            <div className="space-y-2"><Label>描述</Label><Textarea value={taskDesc} onChange={e => setTaskDesc(e.target.value)} placeholder="任务描述" className="bg-gray-800 border-white/10" /></div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>负责人 *</Label>
                <Select value={taskAssignee} onValueChange={v => v && setTaskAssignee(v)}><SelectTrigger className="bg-gray-800 border-white/10"><SelectValue placeholder="选择负责人" /></SelectTrigger><SelectContent className="bg-gray-800 border-white/10">{employees.map(u => (<SelectItem key={u.id} value={u.id}>{u.name} ({u.department})</SelectItem>))}</SelectContent></Select>
              </div>
              <div className="space-y-2">
                <Label>所属项目</Label>
                <Select value={taskProjectId} onValueChange={v => setTaskProjectId(v === 'none' ? '' : (v ?? ''))}><SelectTrigger className="bg-gray-800 border-white/10"><SelectValue placeholder="无（独立任务）" /></SelectTrigger><SelectContent className="bg-gray-800 border-white/10"><SelectItem value="none">无（独立任务）</SelectItem>{projects.map(p => (<SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>))}</SelectContent></Select>
              </div>
            </div>
            <div className="grid grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label>优先级</Label>
                <Select value={taskPriority} onValueChange={v => v && setTaskPriority(v as TaskPriority)}><SelectTrigger className="bg-gray-800 border-white/10"><SelectValue /></SelectTrigger><SelectContent className="bg-gray-800 border-white/10">{Object.entries(PRIORITY_CONFIG).map(([k, v]) => (<SelectItem key={k} value={k}>{v.label}</SelectItem>))}</SelectContent></Select>
              </div>
              <div className="space-y-2">
                <Label>难度</Label>
                <Select value={taskDifficulty} onValueChange={v => v && setTaskDifficulty(v as TaskDifficulty)}><SelectTrigger className="bg-gray-800 border-white/10"><SelectValue /></SelectTrigger><SelectContent className="bg-gray-800 border-white/10">{Object.entries(DIFFICULTY_CONFIG).map(([k, v]) => (<SelectItem key={k} value={k}>{v.label} (+{v.points}分)</SelectItem>))}</SelectContent></Select>
              </div>
              <div className="space-y-2"><Label>截止日期 *</Label><Input type="date" value={taskDeadline} onChange={e => setTaskDeadline(e.target.value)} className="bg-gray-800 border-white/10" /></div>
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
          <DialogHeader><DialogTitle>新建项目</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2"><Label>项目名称 *</Label><Input value={projName} onChange={e => setProjName(e.target.value)} placeholder="项目名称" className="bg-gray-800 border-white/10" /></div>
            <div className="space-y-2"><Label>项目描述</Label><Textarea value={projDesc} onChange={e => setProjDesc(e.target.value)} placeholder="项目描述" className="bg-gray-800 border-white/10" /></div>
            <div className="space-y-2">
              <Label>项目成员</Label>
              <div className="flex flex-wrap gap-2">
                {employees.map(u => (
                  <button key={u.id} className={cn('px-3 py-1.5 text-xs rounded-full border transition-colors', projMembers.includes(u.id) ? 'bg-purple-500/20 border-purple-500/50 text-purple-300' : 'bg-gray-800 border-gray-700 text-gray-400 hover:border-gray-600')} onClick={() => setProjMembers(prev => prev.includes(u.id) ? prev.filter(id => id !== u.id) : [...prev, u.id])}>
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

function TaskTable({ tasks, getUserName, today, currentUser, onComplete, onStart, onClickTask }: {
  tasks: Task[]; getUserName: (id: string) => string; today: string; currentUser: import('@/lib/types').User | null
  onComplete: (taskId: string) => void; onStart: (taskId: string) => void; onClickTask: (task: Task) => void
}) {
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
          <div key={task.id} className={cn('flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-200', task.status === 'done' ? 'opacity-50' : 'hover:bg-gray-800/50', isOverdue && 'bg-red-500/5')}>
            <StatusIcon className={cn('h-4 w-4 shrink-0', status.color)} />
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <button className={cn('text-sm font-medium truncate text-left hover:underline cursor-pointer', task.status === 'done' ? 'text-gray-500 line-through' : 'text-gray-200')} onClick={() => onClickTask(task)}>{task.title}</button>
                <Badge className={cn('text-[10px] border shrink-0', pri.bg, pri.color)}>{task.priority}</Badge>
              </div>
            </div>
            <span className={cn('text-xs font-medium shrink-0', diff.color)}>{diff.label}</span>
            <span className="text-xs text-yellow-400/70 w-12 text-right shrink-0">+{diff.points}</span>
            <div className="flex items-center gap-1 w-16 shrink-0">
              <User className="h-3 w-3 text-gray-500" />
              <span className="text-xs text-gray-400 truncate">{getUserName(task.assigneeId)}</span>
            </div>
            <span className={cn('text-xs w-20 text-right shrink-0', isOverdue ? 'text-red-400' : 'text-gray-500')}>{formatDate(task.deadline)}</span>
            <div className="w-16 shrink-0 flex justify-end">
              {canAct && task.status === 'todo' && (<Button size="sm" variant="ghost" className="h-7 text-xs text-blue-400 hover:text-blue-300 hover:bg-blue-500/10 btn-press" onClick={() => onStart(task.id)}>开始</Button>)}
              {canAct && task.status === 'in_progress' && (<Button size="sm" variant="ghost" className="h-7 text-xs text-green-400 hover:text-green-300 hover:bg-green-500/10 btn-press" onClick={() => onComplete(task.id)}>完成</Button>)}
              {task.status === 'done' && task.completedAt && (<span className="text-[10px] text-gray-500">{formatDate(task.completedAt)}</span>)}
            </div>
          </div>
        )
      })}
    </div>
  )
}
