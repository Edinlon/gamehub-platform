'use client'

import { useState } from 'react'
import { usePointsStore } from '@/stores/points-store'
import { useAuthStore } from '@/stores/auth-store'
import { mockUsers } from '@/mock/users'
import { formatDate, formatPoints } from '@/lib/utils'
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
import { Coins, Plus, Minus } from 'lucide-react'

export default function AdminPointsPage() {
  const { records, addRecord } = usePointsStore()
  const { updateUserPoints } = useAuthStore()
  const employees = mockUsers.filter(u => u.role === 'employee')

  const [userId, setUserId] = useState('')
  const [mode, setMode] = useState<'add' | 'deduct'>('add')
  const [amount, setAmount] = useState('')
  const [reason, setReason] = useState('')

  const handleSubmit = () => {
    if (!userId || !amount || !reason) return
    const numAmount = Number(amount)
    if (isNaN(numAmount) || numAmount <= 0) return

    const finalAmount = mode === 'add' ? numAmount : -numAmount

    addRecord({
      id: `p-${Date.now()}`,
      userId,
      amount: finalAmount,
      reason: `${mode === 'add' ? '手动加分' : '手动扣分'}：${reason}`,
      createdAt: new Date().toISOString(),
    })
    updateUserPoints(userId, finalAmount)

    setUserId('')
    setAmount('')
    setReason('')
  }

  const getUserName = (uid: string) =>
    mockUsers.find(u => u.id === uid)?.name ?? uid

  // Show only manual adjustment records (not task-based ones)
  const manualRecords = records.filter(r =>
    r.reason.includes('手动') || r.reason.includes('KPI')
  )

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Coins className="h-7 w-7 text-yellow-400" />
        <h1 className="text-2xl font-bold text-gray-100">积分调整</h1>
      </div>

      {/* Adjustment Form */}
      <Card className="bg-gray-900/60 border-gray-800">
        <CardHeader>
          <CardTitle className="text-gray-200 text-base">手动调整积分</CardTitle>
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
              <Label>加/扣分</Label>
              <Select value={mode} onValueChange={v => setMode(v as 'add' | 'deduct')}>
                <SelectTrigger className="bg-gray-800 border-white/10">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-gray-800 border-white/10">
                  <SelectItem value="add">加分</SelectItem>
                  <SelectItem value="deduct">扣分</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>积分数量 *</Label>
              <Input type="number" min="1" value={amount} onChange={e => setAmount(e.target.value)} placeholder="100" className="bg-gray-800 border-white/10" />
            </div>
            <div className="space-y-2">
              <Label>调整原因 *</Label>
              <Input value={reason} onChange={e => setReason(e.target.value)} placeholder="如：优秀代码评审" className="bg-gray-800 border-white/10" />
            </div>
          </div>
          <div className="flex justify-end">
            <Button onClick={handleSubmit} className="bg-purple-600 hover:bg-purple-700">
              {mode === 'add' ? (
                <><Plus className="h-4 w-4 mr-1" />确认加分</>
              ) : (
                <><Minus className="h-4 w-4 mr-1" />确认扣分</>
              )}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Recent Adjustments */}
      <Card className="bg-gray-900/60 border-gray-800">
        <CardHeader>
          <CardTitle className="text-gray-200 text-base">最近调整记录</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {manualRecords.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-gray-500">
              <Coins className="h-10 w-10 mb-3 opacity-50" />
              <p className="text-sm">暂无手动调整记录</p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow className="border-gray-800 hover:bg-transparent">
                  <TableHead className="text-gray-400">员工</TableHead>
                  <TableHead className="text-gray-400">积分</TableHead>
                  <TableHead className="text-gray-400">原因</TableHead>
                  <TableHead className="text-gray-400">时间</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {manualRecords.slice(0, 20).map(record => (
                  <TableRow key={record.id} className="border-gray-800">
                    <TableCell className="text-gray-200 font-medium">{getUserName(record.userId)}</TableCell>
                    <TableCell>
                      <Badge className={record.amount > 0
                        ? 'bg-green-500/20 text-green-400 border-green-500/30'
                        : 'bg-red-500/20 text-red-400 border-red-500/30'
                      }>
                        {record.amount > 0 ? '+' : ''}{formatPoints(record.amount)}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-gray-300">{record.reason}</TableCell>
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
