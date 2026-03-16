'use client'

import { useState } from 'react'
import { useShopStore } from '@/stores/shop-store'
import { ShopItem, ShopItemCategory } from '@/lib/types'
import { formatPoints } from '@/lib/utils'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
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
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { ShoppingBag, Plus, Pencil } from 'lucide-react'

export default function AdminShopPage() {
  const { items, addItem, updateItem } = useShopStore()

  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingItem, setEditingItem] = useState<ShopItem | null>(null)
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [pointsCost, setPointsCost] = useState('')
  const [stock, setStock] = useState('')
  const [category, setCategory] = useState<ShopItemCategory>('physical')

  const openAdd = () => {
    setEditingItem(null)
    setName('')
    setDescription('')
    setPointsCost('')
    setStock('')
    setCategory('physical')
    setDialogOpen(true)
  }

  const openEdit = (item: ShopItem) => {
    setEditingItem(item)
    setName(item.name)
    setDescription(item.description)
    setPointsCost(String(item.pointsCost))
    setStock(String(item.stock))
    setCategory(item.category)
    setDialogOpen(true)
  }

  const handleSubmit = () => {
    if (!name || !pointsCost || !stock) return
    if (editingItem) {
      updateItem(editingItem.id, {
        name,
        description,
        pointsCost: Number(pointsCost),
        stock: Number(stock),
        category,
      })
    } else {
      addItem({
        id: `s-${Date.now()}`,
        name,
        description,
        image: '',
        pointsCost: Number(pointsCost),
        stock: Number(stock),
        category,
        isActive: true,
      })
    }
    setDialogOpen(false)
  }

  const toggleActive = (item: ShopItem) => {
    updateItem(item.id, { isActive: !item.isActive })
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <ShoppingBag className="h-7 w-7 text-orange-400" />
          <h1 className="text-2xl font-bold text-gray-100">商品管理</h1>
        </div>
        <Button size="sm" className="bg-purple-600 hover:bg-purple-700" onClick={openAdd}>
          <Plus className="h-4 w-4 mr-1" />
          添加商品
        </Button>
      </div>

      <Card className="bg-gray-900/60 border-gray-800">
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow className="border-gray-800 hover:bg-transparent">
                <TableHead className="text-gray-400">名称</TableHead>
                <TableHead className="text-gray-400">分类</TableHead>
                <TableHead className="text-gray-400">积分</TableHead>
                <TableHead className="text-gray-400">库存</TableHead>
                <TableHead className="text-gray-400">状态</TableHead>
                <TableHead className="text-gray-400 text-right">操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {items.map(item => (
                <TableRow key={item.id} className="border-gray-800">
                  <TableCell className="text-gray-200 font-medium">{item.name}</TableCell>
                  <TableCell>
                    <Badge className={item.category === 'physical'
                      ? 'bg-blue-500/20 text-blue-400 border-blue-500/30'
                      : 'bg-purple-500/20 text-purple-400 border-purple-500/30'
                    }>
                      {item.category === 'physical' ? '实物' : '虚拟'}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-yellow-400 font-medium">{formatPoints(item.pointsCost)}</TableCell>
                  <TableCell className="text-gray-300">{item.stock}</TableCell>
                  <TableCell>
                    <Badge className={item.isActive
                      ? 'bg-green-500/20 text-green-400 border-green-500/30'
                      : 'bg-gray-500/20 text-gray-400 border-gray-500/30'
                    }>
                      {item.isActive ? '上架' : '下架'}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-7 text-gray-400 hover:text-gray-200"
                        onClick={() => openEdit(item)}
                      >
                        <Pencil className="h-3.5 w-3.5 mr-1" />
                        编辑
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        className={item.isActive
                          ? 'h-7 text-red-400 hover:text-red-300'
                          : 'h-7 text-green-400 hover:text-green-300'
                        }
                        onClick={() => toggleActive(item)}
                      >
                        {item.isActive ? '下架' : '上架'}
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Add/Edit Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="bg-gray-900 border-white/10 text-gray-100">
          <DialogHeader>
            <DialogTitle>{editingItem ? '编辑商品' : '添加商品'}</DialogTitle>
            <DialogDescription className="text-gray-400">
              {editingItem ? '修改商品信息' : '添加新的兑换商品'}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>名称 *</Label>
              <Input value={name} onChange={e => setName(e.target.value)} placeholder="商品名称" className="bg-gray-800 border-white/10" />
            </div>
            <div className="space-y-2">
              <Label>描述</Label>
              <Textarea value={description} onChange={e => setDescription(e.target.value)} placeholder="商品描述" className="bg-gray-800 border-white/10" />
            </div>
            <div className="grid grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label>积分 *</Label>
                <Input type="number" value={pointsCost} onChange={e => setPointsCost(e.target.value)} placeholder="100" className="bg-gray-800 border-white/10" />
              </div>
              <div className="space-y-2">
                <Label>库存 *</Label>
                <Input type="number" value={stock} onChange={e => setStock(e.target.value)} placeholder="10" className="bg-gray-800 border-white/10" />
              </div>
              <div className="space-y-2">
                <Label>分类</Label>
                <Select value={category} onValueChange={v => setCategory(v as ShopItemCategory)}>
                  <SelectTrigger className="bg-gray-800 border-white/10">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-gray-800 border-white/10">
                    <SelectItem value="physical">实物</SelectItem>
                    <SelectItem value="virtual">虚拟</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="ghost" onClick={() => setDialogOpen(false)}>取消</Button>
            <Button onClick={handleSubmit} className="bg-purple-600 hover:bg-purple-700">
              {editingItem ? '保存' : '添加'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
