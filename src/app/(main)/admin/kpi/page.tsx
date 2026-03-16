'use client'

import { useState } from 'react'
import { usePointsStore } from '@/stores/points-store'
import { useAuthStore } from '@/stores/auth-store'
import { mockUsers } from '@/mock/users'
import { formatDate } from '@/lib/utils'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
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
import { Target, TrendingUp } from 'lucide-react'

const KPI_POINTS_THRESHOLD = 80
const KPI_BONUS_POINTS = 200

export default function AdminKpiPage() {
  const { kpiRecords, addKPIRecord, addRecord } = usePointsStore()
  const { updateUserPoints } = useAuthStore()
  const employees = mockUsers.filter(u => u.role === 'employee')

  const [userId, setUserId] = useState('')
  const [metricName, setMetricName] = useState('')
  const [period, setPeriod] = useState('2026-Q1')
  const [target, setTarget] = useState('')
  const [actual, setActual] = useState('')

  const targetNum = Number(target)
  const actualNum = Number(actual)
  const score = targetNum > 0 ? Math.min(100, Math.round((actualNum / targetNum) * 100)) : 0
  const willAwardPoints = score >= KPI_POINTS_THRESHOLD

  const handleSubmit = () => {
    if (!userId || !metricName || !target || !actual) return
    const pointsAwarded = willAwardPoints ? KPI_BONUS_POINTS : 0

    addKPIRecord({
      id: `kpi-${Date.now()}`,
      userId,
      title: metricName,
      period,
      target: targetNum,
      current: actualNum,
      unit: '',
      score,
      pointsAwarded,
      createdAt: new Date().toISOString(),
    })

    if (pointsAwarded > 0) {
      addRecord({
        id: `p-kpi-${Date.now()}`,
        userId,
        amount: pointsAwarded,
        reason: `KPI达标奖励：${metricName}（${period}）得分${score}`,
        createdAt: new Date().toISOString(),
      })
      updateUserPoints(userId, pointsAwarded)
    }

    setUserId('')
    setMetricName('')
    setTarget('')
    setActual('')
  }

  const getUserName = (uid: string) =>
    mockUsers.find(u => u.id === uid)?.name ?? uid

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Target className="h-7 w-7 text-emerald-400" />
        <h1 className="text-2xl font-bold text-gray-100">KPI 录入</h1>
      </div>

      {/* Entry Form */}
      <Card className="bg-gray-900/60 border-gray-800">
        <CardHeader>
          <CardTitle className="text-gray-200 text-base">录入 KPI 考核</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>员工 *</Label>
              <Select value={userId} onValueChange={v => v && setUserId(v)}>
                <SelectTrigger className="bg-gray-800 border-white/10">
                  <SelectValue placeholder="选择员工" />
                </SelectTrigger>
                <SelectContent className="bg-gray-800 border-white/10">
                  {employees.map(u => (
                    <SelectItem key={u.id} value={u.id}>{u.name} - {u.department}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>指标名称 *</Label>
              <Input value={metricName} onChange={e => setMetricName(e.target.value)} placeholder="如：代码质量评分" className="bg-gray-800 border-white/10" />
            </div>
          </div>
          <div className="grid grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label>考核周期</Label>
              <Select value={period} onValueChange={v => v && setPeriod(v)}>
                <SelectTrigger className="bg-gray-800 border-white/10">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-gray-800 border-white/10">
                  <SelectItem value="2026-Q1">2026 Q1</SelectItem>
                  <SelectItem value="2026-Q2">2026 Q2</SelectItem>
                  <SelectItem value="2026-Q3">2026 Q3</SelectItem>
                  <SelectItem value="2026-Q4">2026 Q4</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>目标值 *</Label>
              <Input type="number" value={target} onChange={e => setTarget(e.target.value)} placeholder="100" className="bg-gray-800 border-white/10" />
            </div>
            <div className="space-y-2">
              <Label>实际值 *</Label>
              <Input type="number" value={actual} onChange={e => setActual(e.target.value)} placeholder="85" className="bg-gray-800 border-white/10" />
            </div>
          </div>

          {/* Score Preview */}
          {target && actual && (
            <div className="flex items-center gap-4 p-3 rounded-lg bg-gray-800/50 border border-white/5">
              <TrendingUp className="h-5 w-5 text-cyan-400" />
              <div className="flex items-center gap-3">
                <span className="text-sm text-gray-400">得分：</span>
                <span className={`text-lg font-bold ${score >= 80 ? 'text-green-400' : score >= 60 ? 'text-yellow-400' : 'text-red-400'}`}>
                  {score}
                </span>
                {willAwardPoints && (
                  <Badge className="bg-green-500/20 text-green-400 border-green-500/30">
                    +{KPI_BONUS_POINTS} 积分
                  </Badge>
                )}
                {!willAwardPoints && target && actual && (
                  <span className="text-xs text-gray-500">得分需 ≥{KPI_POINTS_THRESHOLD} 才可获得积分</span>
                )}
              </div>
            </div>
          )}

          <div className="flex justify-end">
            <Button onClick={handleSubmit} className="bg-purple-600 hover:bg-purple-700">
              提交 KPI
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* KPI Records Table */}
      <Card className="bg-gray-900/60 border-gray-800">
        <CardHeader>
          <CardTitle className="text-gray-200 text-base">已录入记录</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {kpiRecords.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-gray-500">
              <Target className="h-10 w-10 mb-3 opacity-50" />
              <p className="text-sm">暂无 KPI 记录</p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow className="border-gray-800 hover:bg-transparent">
                  <TableHead className="text-gray-400">员工</TableHead>
                  <TableHead className="text-gray-400">指标</TableHead>
                  <TableHead className="text-gray-400">周期</TableHead>
                  <TableHead className="text-gray-400">目标</TableHead>
                  <TableHead className="text-gray-400">实际</TableHead>
                  <TableHead className="text-gray-400">得分</TableHead>
                  <TableHead className="text-gray-400">积分</TableHead>
                  <TableHead className="text-gray-400">时间</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {kpiRecords.map(record => (
                  <TableRow key={record.id} className="border-gray-800">
                    <TableCell className="text-gray-200 font-medium">{getUserName(record.userId)}</TableCell>
                    <TableCell className="text-gray-300">{record.title}</TableCell>
                    <TableCell className="text-gray-400">{record.period}</TableCell>
                    <TableCell className="text-gray-300">{record.target}</TableCell>
                    <TableCell className="text-gray-300">{record.current}</TableCell>
                    <TableCell>
                      <span className={`font-bold ${record.score >= 80 ? 'text-green-400' : record.score >= 60 ? 'text-yellow-400' : 'text-red-400'}`}>
                        {record.score}
                      </span>
                    </TableCell>
                    <TableCell>
                      {record.pointsAwarded > 0 ? (
                        <span className="text-green-400 font-medium">+{record.pointsAwarded}</span>
                      ) : (
                        <span className="text-gray-500">-</span>
                      )}
                    </TableCell>
                    <TableCell className="text-gray-400 text-sm">{formatDate(record.createdAt)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
