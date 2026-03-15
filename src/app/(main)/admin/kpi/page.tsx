'use client'

import { useState } from 'react'
import { usePointsStore } from '@/stores/points-store'
import { useAuthStore } from '@/stores/auth-store'
import { mockUsers } from '@/mock/users'
import { formatDate } from '@/lib/utils'
import { KPIRecord } from '@/lib/types'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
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
import { Badge } from '@/components/ui/badge'

const employees = mockUsers.filter(u => u.role === 'employee')

export default function AdminKPIPage() {
  const { kpiRecords, addKPIRecord, addRecord } = usePointsStore()
  const updateUserPoints = useAuthStore(s => s.updateUserPoints)

  const [userId, setUserId] = useState('')
  const [metric, setMetric] = useState('')
  const [period, setPeriod] = useState('')
  const [target, setTarget] = useState('')
  const [actual, setActual] = useState('')
  const [formError, setFormError] = useState('')

  const targetNum = Number(target)
  const actualNum = Number(actual)
  const score = targetNum > 0 ? Math.min(100, Math.round((actualNum / targetNum) * 100)) : 0

  const getUserName = (id: string) => mockUsers.find(u => u.id === id)?.name ?? id

  const handleSubmit = () => {
    if (!userId || !metric || !period || !target || !actual) {
      setFormError('请填写所有必填项')
      return
    }
    setFormError('')
    const record: KPIRecord = {
      id: `kpi-${Date.now()}`,
      userId,
      metric,
      target: targetNum,
      actual: actualNum,
      score,
      period,
      createdAt: new Date().toISOString(),
    }
    addKPIRecord(record)

    if (score >= 80) {
      const bonusPoints = Math.round(score * 2)
      addRecord({
        id: `p-kpi-${Date.now()}`,
        userId,
        amount: bonusPoints,
        reason: `KPI 绩效奖励：${metric}（${period}，得分 ${score}）`,
        createdAt: new Date().toISOString(),
      })
      updateUserPoints(userId, bonusPoints)
    }

    setUserId('')
    setMetric('')
    setPeriod('')
    setTarget('')
    setActual('')
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-100">KPI 录入</h1>

      {/* Form */}
      <Card className="bg-gray-900/50 border-white/10">
        <CardHeader>
          <CardTitle className="text-gray-200 text-base">录入 KPI 指标</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>选择员工 *</Label>
              <Select value={userId} onValueChange={v => setUserId(v ?? '')}>
                <SelectTrigger className="bg-gray-800 border-white/10">
                  <SelectValue placeholder="选择员工">
                    {userId ? `${employees.find(u => u.id === userId)?.name} - ${employees.find(u => u.id === userId)?.department}` : undefined}
                  </SelectValue>
                </SelectTrigger>
                <SelectContent className="bg-gray-800 border-white/10">
                  {employees.map(u => (
                    <SelectItem key={u.id} value={u.id}>{u.name} - {u.department}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>考核周期 *</Label>
              <Input value={period} onChange={e => setPeriod(e.target.value)} placeholder="2026-Q1" className="bg-gray-800 border-white/10" />
            </div>
          </div>
          <div className="space-y-2">
            <Label>KPI 指标名称 *</Label>
            <Input value={metric} onChange={e => setMetric(e.target.value)} placeholder="例如：客户满意度" className="bg-gray-800 border-white/10" />
          </div>
          <div className="grid grid-cols-2 gap-4">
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
            <div className="rounded-lg bg-gray-800/50 p-4 flex items-center justify-between">
              <span className="text-gray-400">计算得分</span>
              <span className={`text-2xl font-bold ${score >= 80 ? 'text-green-400' : score >= 60 ? 'text-yellow-400' : 'text-red-400'}`}>
                {score} 分
              </span>
            </div>
          )}

          {formError && (
            <p className="text-sm text-red-400 text-center">{formError}</p>
          )}
          <Button onClick={handleSubmit} className="w-full bg-purple-600 hover:bg-purple-700">
            提交 KPI 记录
          </Button>
        </CardContent>
      </Card>

      {/* Records Table */}
      {kpiRecords.length > 0 && (
        <div className="rounded-lg border border-white/10 bg-gray-900/50">
          <div className="p-4 border-b border-white/10">
            <h2 className="text-base font-semibold text-gray-200">已录入记录</h2>
          </div>
          <Table>
            <TableHeader>
              <TableRow className="border-white/10 hover:bg-transparent">
                <TableHead className="text-gray-400">员工</TableHead>
                <TableHead className="text-gray-400">指标</TableHead>
                <TableHead className="text-gray-400">周期</TableHead>
                <TableHead className="text-gray-400">目标值</TableHead>
                <TableHead className="text-gray-400">实际值</TableHead>
                <TableHead className="text-gray-400">得分</TableHead>
                <TableHead className="text-gray-400">录入时间</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {kpiRecords.map(r => (
                <TableRow key={r.id} className="border-white/10 hover:bg-white/5">
                  <TableCell className="text-gray-200">{getUserName(r.userId)}</TableCell>
                  <TableCell className="text-gray-300">{r.metric}</TableCell>
                  <TableCell className="text-gray-400">{r.period}</TableCell>
                  <TableCell className="text-gray-300">{r.target}</TableCell>
                  <TableCell className="text-gray-300">{r.actual}</TableCell>
                  <TableCell>
                    <Badge variant={r.score >= 80 ? 'default' : r.score >= 60 ? 'secondary' : 'destructive'}>
                      {r.score} 分
                    </Badge>
                  </TableCell>
                  <TableCell className="text-gray-400">{formatDate(r.createdAt)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  )
}
