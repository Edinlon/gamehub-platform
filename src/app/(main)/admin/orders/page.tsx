'use client'

import { useState } from 'react'
import { useShopStore } from '@/stores/shop-store'
import { mockUsers } from '@/mock/users'
import { formatDate, formatPoints } from '@/lib/utils'
import { RedeemStatus } from '@/lib/types'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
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
import { ClipboardList, CheckCircle } from 'lucide-react'

export default function AdminOrdersPage() {
  const { redeemRecords, updateRedeemStatus } = useShopStore()
  const [statusFilter, setStatusFilter] = useState<'all' | RedeemStatus>('all')

  const filtered = statusFilter === 'all'
    ? redeemRecords
    : redeemRecords.filter(r => r.status === statusFilter)

  const getUserName = (userId: string) =>
    mockUsers.find(u => u.id === userId)?.name ?? userId

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <ClipboardList className="h-7 w-7 text-blue-400" />
          <div>
            <h1 className="text-2xl font-bold text-gray-100">订单管理</h1>
            <p className="text-sm text-gray-400">
              共 {redeemRecords.length} 条兑换记录 · {redeemRecords.filter(r => r.status === 'pending').length} 条待处理
            </p>
          </div>
        </div>
        <Select value={statusFilter} onValueChange={v => setStatusFilter(v as 'all' | RedeemStatus)}>
          <SelectTrigger className="w-32 bg-gray-800 border-white/10">
            <SelectValue />
          </SelectTrigger>
          <SelectContent className="bg-gray-800 border-white/10">
            <SelectItem value="all">全部</SelectItem>
            <SelectItem value="pending">待处理</SelectItem>
            <SelectItem value="fulfilled">已完成</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <Card className="bg-gray-900/60 border-gray-800">
        <CardContent className="p-0">
          {filtered.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-gray-500">
              <ClipboardList className="h-10 w-10 mb-3 opacity-50" />
              <p className="text-sm">暂无兑换记录</p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow className="border-gray-800 hover:bg-transparent">
                  <TableHead className="text-gray-400">用户</TableHead>
                  <TableHead className="text-gray-400">商品</TableHead>
                  <TableHead className="text-gray-400">积分</TableHead>
                  <TableHead className="text-gray-400">时间</TableHead>
                  <TableHead className="text-gray-400">状态</TableHead>
                  <TableHead className="text-gray-400 text-right">操作</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map(record => (
                  <TableRow key={record.id} className="border-gray-800">
                    <TableCell className="text-gray-200 font-medium">{getUserName(record.userId)}</TableCell>
                    <TableCell className="text-gray-300">{record.itemName}</TableCell>
                    <TableCell className="text-yellow-400 font-medium">{formatPoints(record.pointsCost)}</TableCell>
                    <TableCell className="text-gray-400 text-sm">{formatDate(record.createdAt)}</TableCell>
                    <TableCell>
                      <Badge className={record.status === 'pending'
                        ? 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30'
                        : 'bg-green-500/20 text-green-400 border-green-500/30'
                      }>
                        {record.status === 'pending' ? '待处理' : '已完成'}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      {record.status === 'pending' && (
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-7 text-green-400 hover:text-green-300"
                          onClick={() => updateRedeemStatus(record.id, 'fulfilled')}
                        >
                          <CheckCircle className="h-3.5 w-3.5 mr-1" />
                          标记完成
                        </Button>
                      )}
                    </TableCell>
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
