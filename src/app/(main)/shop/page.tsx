'use client'

import { useState } from 'react'
import {
  ShoppingBag,
  Coins,
  Package,
  Zap,
  Gift,
  Coffee,
  Palmtree,
  Laptop,
  Award,
  ShoppingCart,
} from 'lucide-react'
import { useAuthStore } from '@/stores/auth-store'
import { useShopStore } from '@/stores/shop-store'
import { usePointsStore } from '@/stores/points-store'
import { getTier } from '@/lib/constants'
import { formatPoints, formatDate, cn } from '@/lib/utils'
import { ShopItem } from '@/lib/types'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog'
import {
  Table,
  TableHeader,
  TableBody,
  TableHead,
  TableRow,
  TableCell,
} from '@/components/ui/table'

const itemIcons: Record<string, React.ElementType> = {
  s1: Zap,
  s2: Coffee,
  s3: Palmtree,
  s4: Gift,
  s5: Laptop,
  s6: Award,
}

const itemGradients: Record<string, string> = {
  s1: 'from-purple-600/40 to-indigo-600/40',
  s2: 'from-orange-500/40 to-amber-500/40',
  s3: 'from-emerald-500/40 to-teal-500/40',
  s4: 'from-pink-500/40 to-rose-500/40',
  s5: 'from-blue-500/40 to-cyan-500/40',
  s6: 'from-yellow-500/40 to-amber-400/40',
}

export default function ShopPage() {
  const { currentUser, updateUserPoints } = useAuthStore()
  const { items, redeemRecords, redeemItem } = useShopStore()
  const { addRecord } = usePointsStore()

  const [selectedItem, setSelectedItem] = useState<ShopItem | null>(null)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [successMsg, setSuccessMsg] = useState('')
  const [categoryFilter, setCategoryFilter] = useState<'all' | 'physical' | 'virtual'>('all')

  if (!currentUser) return null

  const tier = getTier(currentUser.totalPointsEarned)
  const userRecords = redeemRecords.filter(r => r.userId === currentUser.id)

  function handleRedeem() {
    if (!selectedItem || !currentUser) return
    if (currentUser.points < selectedItem.pointsCost) return

    const success = redeemItem(currentUser.id, selectedItem)
    if (success) {
      // Deduct points from user via store
      updateUserPoints(currentUser.id, -selectedItem.pointsCost)

      // Add points record
      addRecord({
        id: `pr-${Date.now()}`,
        userId: currentUser.id,
        amount: -selectedItem.pointsCost,
        reason: `兑换商品: ${selectedItem.name}`,
        createdAt: new Date().toISOString(),
      })

      setDialogOpen(false)
      setSelectedItem(null)
      setSuccessMsg(`成功兑换「${selectedItem.name}」！`)
      setTimeout(() => setSuccessMsg(''), 3000)
    }
  }

  const activeItems = items.filter(i => i.isActive && (categoryFilter === 'all' || i.category === categoryFilter))

  return (
    <div className="space-y-6 animate-fade-in-up">
      {/* Points Balance Header */}
      <div
        className={cn(
          'relative overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-r p-6',
          tier.bgClass
        )}
      >
        <div className="relative z-10 flex items-center justify-between">
          <div>
            <p className="text-sm text-gray-400 mb-1">我的积分余额</p>
            <p className="text-5xl font-bold text-yellow-400 tracking-tight">
              {formatPoints(currentUser.points)}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <div
              className="flex items-center gap-2 rounded-full px-4 py-2 border"
              style={{ borderColor: tier.color + '40', backgroundColor: tier.color + '15' }}
            >
              <Award className="h-5 w-5" style={{ color: tier.color }} />
              <span className="text-sm font-semibold" style={{ color: tier.color }}>
                {tier.name}
              </span>
            </div>
          </div>
        </div>
        {/* Decorative */}
        <Coins className="absolute -right-4 -bottom-4 h-32 w-32 text-yellow-500/5" />
      </div>

      {/* Success message */}
      {successMsg && (
        <div className="rounded-lg border border-green-500/30 bg-green-500/10 px-4 py-3 text-sm text-green-400">
          {successMsg}
        </div>
      )}

      {/* Tabs */}
      <Tabs defaultValue="items">
        <TabsList className="bg-gray-800/50 border border-white/10">
          <TabsTrigger value="items" className="data-active:bg-gray-700 data-active:text-white text-gray-400">
            <ShoppingBag className="mr-1.5 h-4 w-4" />
            商品列表
          </TabsTrigger>
          <TabsTrigger value="records" className="data-active:bg-gray-700 data-active:text-white text-gray-400">
            <Package className="mr-1.5 h-4 w-4" />
            我的兑换记录
          </TabsTrigger>
        </TabsList>

        {/* Tab 1: Items Grid */}
        <TabsContent value="items">
          {/* Category filter */}
          <div className="flex items-center gap-2 mt-4 mb-4">
            {(['all', 'physical', 'virtual'] as const).map(cat => (
              <button
                key={cat}
                className={cn(
                  'px-4 py-1.5 text-xs font-medium rounded-full border transition-colors',
                  categoryFilter === cat
                    ? cat === 'physical' ? 'bg-blue-500/20 border-blue-500/40 text-blue-300'
                      : cat === 'virtual' ? 'bg-purple-500/20 border-purple-500/40 text-purple-300'
                      : 'bg-gray-700 border-gray-600 text-white'
                    : 'bg-gray-800/50 border-gray-700 text-gray-400 hover:border-gray-600'
                )}
                onClick={() => setCategoryFilter(cat)}
              >
                {cat === 'all' ? '全部' : cat === 'physical' ? '实物商品' : '虚拟商品'}
              </button>
            ))}
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {activeItems.map(item => {
              const Icon = itemIcons[item.id] || Gift
              const gradient = itemGradients[item.id] || 'from-gray-600/40 to-gray-500/40'
              const canAfford = currentUser.points >= item.pointsCost
              const inStock = item.stock > 0

              return (
                <div
                  key={item.id}
                  className="group rounded-xl border border-gray-700/80 bg-gray-900/80 overflow-hidden transition-all duration-200 hover:scale-[1.02] hover:shadow-xl hover:shadow-purple-500/5 hover:border-gray-600"
                >
                  {/* Image area */}
                  <div className={cn('flex items-center justify-center h-36 bg-gradient-to-br', gradient)}>
                    <Icon className="h-14 w-14 text-white/60 group-hover:text-white/80 transition-colors" />
                  </div>

                  {/* Content */}
                  <div className="p-4 space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-semibold text-gray-100">{item.name}</h3>
                      <Badge
                        variant="secondary"
                        className={cn(
                          'text-[10px] shrink-0',
                          item.category === 'physical'
                            ? 'bg-blue-500/20 text-blue-300'
                            : 'bg-purple-500/20 text-purple-300'
                        )}
                      >
                        {item.category === 'physical' ? '实物' : '虚拟'}
                      </Badge>
                    </div>

                    <p className="text-xs text-gray-400 line-clamp-2 leading-relaxed">
                      {item.description}
                    </p>

                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1">
                        <Coins className="h-4 w-4 text-yellow-400" />
                        <span className="text-lg font-bold text-yellow-400">
                          {formatPoints(item.pointsCost)}
                        </span>
                      </div>
                      <span className={cn('text-xs', item.stock <= 3 ? 'text-red-400' : 'text-gray-500')}>
                        {item.stock <= 3 && item.stock > 0 ? `仅剩 ${item.stock}` : `库存 ${item.stock}`}
                        {item.stock === 0 && '已售罄'}
                      </span>
                    </div>

                    <Button
                      className={cn(
                        'w-full text-sm font-medium',
                        canAfford && inStock
                          ? 'bg-gradient-to-r from-purple-500 to-indigo-500 hover:from-purple-600 hover:to-indigo-600 text-white'
                          : ''
                      )}
                      disabled={!canAfford || !inStock}
                      onClick={() => {
                        setSelectedItem(item)
                        setDialogOpen(true)
                      }}
                    >
                      <ShoppingCart className="mr-1.5 h-4 w-4" />
                      {!inStock ? '已售罄' : !canAfford ? '积分不足' : '兑换'}
                    </Button>
                  </div>
                </div>
              )
            })}
          </div>
        </TabsContent>

        {/* Tab 2: Redeem Records */}
        <TabsContent value="records">
          <div className="mt-4 rounded-xl border border-gray-700/80 bg-gray-900/80 overflow-hidden">
            {userRecords.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-16 text-gray-500">
                <ShoppingBag className="h-12 w-12 mb-3 text-gray-600" />
                <p className="text-sm">暂无兑换记录</p>
                <p className="text-xs text-gray-600 mt-1">快去商品列表兑换心仪好物吧</p>
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow className="border-gray-700/80 hover:bg-transparent">
                    <TableHead className="text-gray-400">商品名称</TableHead>
                    <TableHead className="text-gray-400">花费积分</TableHead>
                    <TableHead className="text-gray-400">兑换时间</TableHead>
                    <TableHead className="text-gray-400">状态</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {userRecords.map(record => (
                    <TableRow key={record.id} className="border-gray-800">
                      <TableCell className="text-gray-200 font-medium">{record.itemName}</TableCell>
                      <TableCell>
                        <span className="flex items-center gap-1 text-yellow-400">
                          <Coins className="h-3.5 w-3.5" />
                          {formatPoints(record.pointsCost)}
                        </span>
                      </TableCell>
                      <TableCell className="text-gray-400">{formatDate(record.createdAt)}</TableCell>
                      <TableCell>
                        <Badge
                          variant="secondary"
                          className={cn(
                            'text-[10px]',
                            record.status === 'fulfilled'
                              ? 'bg-green-500/20 text-green-400'
                              : 'bg-yellow-500/20 text-yellow-400'
                          )}
                        >
                          {record.status === 'fulfilled' ? '已完成' : '处理中'}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </div>
        </TabsContent>
      </Tabs>

      {/* Redeem Confirmation Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="bg-gray-900 border-gray-700 sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-gray-100">确认兑换</DialogTitle>
            <DialogDescription className="text-gray-400">
              请确认以下兑换信息
            </DialogDescription>
          </DialogHeader>

          {selectedItem && (
            <div className="space-y-4">
              <div className={cn('flex items-center justify-center h-24 rounded-lg bg-gradient-to-br', itemGradients[selectedItem.id] || 'from-gray-600/40 to-gray-500/40')}>
                {(() => {
                  const Icon = itemIcons[selectedItem.id] || Gift
                  return <Icon className="h-10 w-10 text-white/70" />
                })()}
              </div>

              <div className="space-y-2">
                <h4 className="font-semibold text-gray-100">{selectedItem.name}</h4>
                <p className="text-sm text-gray-400">{selectedItem.description}</p>
              </div>

              <div className="rounded-lg border border-gray-700 bg-gray-800/50 p-3 space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-400">当前积分</span>
                  <span className="text-gray-200">{formatPoints(currentUser.points)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-400">扣除积分</span>
                  <span className="text-yellow-400 font-semibold">
                    -{formatPoints(selectedItem.pointsCost)}
                  </span>
                </div>
                <div className="border-t border-gray-700 pt-2 flex justify-between text-sm">
                  <span className="text-gray-400">兑换后余额</span>
                  <span className="text-gray-200 font-semibold">
                    {formatPoints(currentUser.points - selectedItem.pointsCost)}
                  </span>
                </div>
              </div>
            </div>
          )}

          <DialogFooter className="bg-gray-800/50 border-gray-700">
            <Button
              variant="ghost"
              className="text-gray-400 hover:text-gray-200"
              onClick={() => setDialogOpen(false)}
            >
              取消
            </Button>
            <Button
              className="bg-gradient-to-r from-purple-500 to-indigo-500 hover:from-purple-600 hover:to-indigo-600 text-white"
              onClick={handleRedeem}
            >
              确认兑换
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
