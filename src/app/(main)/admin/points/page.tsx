'use client'

import { useState } from 'react'
import { usePointsStore } from '@/stores/points-store'
import { useAuthStore } from '@/stores/auth-store'
import { mockUsers } from '@/mock/users'
import { formatDate } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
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

export default function AdminPointsPage() {
  const { records, addRecord } = usePointsStore()
  const updateUserPoints = useAuthStore(s => s.updateUserPoints)

  const [userId, setUserId] = useState('')
  const [adjustType, setAdjustType] = useState<'add' | 'deduct'>('add')
  const [amount, setAmount] = useState('')
  const [reason, setReason] = useState('')
  const [formError, setFormError] = useState('')

  const getUserName = (id: string) => mockUsers.find(u => u.id === id)?.name ?? id

  const handleSubmit = () => {
    if (!userId || !amount || !reason) {
      setFormError('请填写所有必填项')
      return
    }
    setFormError('')
    const finalAmount = adjustType === 'deduct' ? -Math.abs(Number(amount)) : Math.abs(Number(amount))
    addRecord({
      id: `p-adj-${Date.now()}`,
      userId,
      amount: finalAmount,
      reason: `[管理员调整] ${reason}`,
      createdAt: new Date().toISOString(),
    })
    updateUserPoints(userId, finalAmount)
    setUserId('')
    setAmount('')
    setReason('')
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-100">积分调整</h1>

      {/* Form */}
      <Card className="bg-gray-900/50 border-white/10">
        <CardHeader>
          <CardTitle className="text-gray-200 text-base">手动调整积分</CardTitle>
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
              <Label>调整类型</Label>
              <Select value={adjustType} onValueChange={v => setAdjustType(v as 'add' | 'deduct')}>
                <SelectTrigger className="bg-gray-800 border-white/10">
                  <SelectValue>{adjustType === 'add' ? '加分' : '扣分'}</SelectValue>
                </SelectTrigger>
                <SelectContent className="bg-gray-800 border-white/10">
                  <SelectItem value="add">加分</SelectItem>
                  <SelectItem value="deduct">扣分</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="space-y-2">
            <Label>积分数量 *</Label>
            <Input type="number" value={amount} onChange={e => setAmount(e.target.value)} placeholder="100" className="bg-gray-800 border-white/10" />
          </div>
          <div className="space-y-2">
            <Label>调整原因 *</Label>
            <Textarea value={reason} onChange={e => setReason(e.target.value)} placeholder="请输入调整原因" className="bg-gray-800 border-white/10" />
          </div>
          {formError && (
            <p className="text-sm text-red-400 text-center">{formError}</p>
          )}
          <Button
            onClick={handleSubmit}
            className={adjustType === 'deduct' ? 'w-full bg-red-600 hover:bg-red-700' : 'w-full bg-purple-600 hover:bg-purple-700'}
          >
            {adjustType === 'deduct' ? '确认扣分' : '确认加分'}
          </Button>
        </CardContent>
      </Card>

      {/* Recent Records */}
      <div className="rounded-lg border border-white/10 bg-gray-900/50">
        <div className="p-4 border-b border-white/10">
          <h2 className="text-base font-semibold text-gray-200">最近积分记录</h2>
        </div>
        <Table>
          <TableHeader>
            <TableRow className="border-white/10 hover:bg-transparent">
              <TableHead className="text-gray-400">员工</TableHead>
              <TableHead className="text-gray-400">积分变动</TableHead>
              <TableHead className="text-gray-400">原因</TableHead>
              <TableHead className="text-gray-400">时间</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {records.slice(0, 20).map(r => (
              <TableRow key={r.id} className="border-white/10 hover:bg-white/5">
                <TableCell className="text-gray-200">{getUserName(r.userId)}</TableCell>
                <TableCell>
                  <Badge variant={r.amount >= 0 ? 'default' : 'destructive'}>
                    {r.amount >= 0 ? `+${r.amount}` : r.amount}
                  </Badge>
                </TableCell>
                <TableCell className="text-gray-300 max-w-[300px] truncate">{r.reason}</TableCell>
                <TableCell className="text-gray-400">{formatDate(r.createdAt)}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}
