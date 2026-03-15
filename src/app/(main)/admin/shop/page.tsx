'use client'

import { useState } from 'react'
import { useShopStore } from '@/stores/shop-store'
import { ShopItem, ShopItemCategory } from '@/lib/types'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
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
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Plus, Pencil } from 'lucide-react'

export default function AdminShopPage() {
  const { items, addItem, updateItem } = useShopStore()
  const [addOpen, setAddOpen] = useState(false)
  const [editOpen, setEditOpen] = useState(false)
  const [editingItem, setEditingItem] = useState<ShopItem | null>(null)

  // Form state
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [pointsCost, setPointsCost] = useState('')
  const [stock, setStock] = useState('')
  const [category, setCategory] = useState<ShopItemCategory>('physical')

  const resetForm = () => {
    setName('')
    setDescription('')
    setPointsCost('')
    setStock('')
    setCategory('physical')
  }

  const handleAdd = () => {
    if (!name || !description || !pointsCost || !stock) return
    const newItem: ShopItem = {
      id: `s-${Date.now()}`,
      name,
      description,
      image: '/shop/default.png',
      pointsCost: Number(pointsCost),
      stock: Number(stock),
      category,
      isActive: true,
    }
    addItem(newItem)
    setAddOpen(false)
    resetForm()
  }

  const openEdit = (item: ShopItem) => {
    setEditingItem(item)
    setName(item.name)
    setDescription(item.description)
    setPointsCost(String(item.pointsCost))
    setStock(String(item.stock))
    setCategory(item.category)
    setEditOpen(true)
  }

  const handleEdit = () => {
    if (!editingItem || !name || !description || !pointsCost || !stock) return
    updateItem(editingItem.id, {
      name,
      description,
      pointsCost: Number(pointsCost),
      stock: Number(stock),
      category,
    })
    setEditOpen(false)
    setEditingItem(null)
    resetForm()
  }

  const toggleActive = (item: ShopItem) => {
    updateItem(item.id, { isActive: !item.isActive })
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-100">商品管理</h1>
        <Button onClick={() => { resetForm(); setAddOpen(true) }} className="bg-purple-600 hover:bg-purple-700">
          <Plus className="mr-2 h-4 w-4" />
          添加商品
        </Button>
      </div>

      {/* Items Table */}
      <div className="rounded-lg border border-white/10 bg-gray-900/50">
        <Table>
          <TableHeader>
            <TableRow className="border-white/10 hover:bg-transparent">
              <TableHead className="text-gray-400">名称</TableHead>
              <TableHead className="text-gray-400">分类</TableHead>
              <TableHead className="text-gray-400">所需积分</TableHead>
              <TableHead className="text-gray-400">库存</TableHead>
              <TableHead className="text-gray-400">状态</TableHead>
              <TableHead className="text-gray-400">操作</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {items.map(item => (
              <TableRow key={item.id} className="border-white/10 hover:bg-white/5">
                <TableCell className="font-medium text-gray-200">{item.name}</TableCell>
                <TableCell>
                  <Badge variant="outline" className="text-gray-300 border-gray-600">
                    {item.category === 'physical' ? '实物' : '虚拟'}
                  </Badge>
                </TableCell>
                <TableCell className="text-yellow-400 font-medium">{item.pointsCost}</TableCell>
                <TableCell className="text-gray-300">{item.stock}</TableCell>
                <TableCell>
                  <Badge variant={item.isActive ? 'default' : 'secondary'}>
                    {item.isActive ? '上架' : '下架'}
                  </Badge>
                </TableCell>
                <TableCell>
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => openEdit(item)}
                      className="text-gray-400 hover:text-gray-200"
                    >
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => toggleActive(item)}
                      className={item.isActive
                        ? 'border-red-500/50 text-red-400 hover:bg-red-500/10'
                        : 'border-green-500/50 text-green-400 hover:bg-green-500/10'
                      }
                    >
                      {item.isActive ? '下架' : '上架'}
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {/* Add Dialog */}
      <Dialog open={addOpen} onOpenChange={setAddOpen}>
        <DialogContent className="bg-gray-900 border-white/10 text-gray-100">
          <DialogHeader>
            <DialogTitle>添加商品</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>名称 *</Label>
              <Input value={name} onChange={e => setName(e.target.value)} placeholder="商品名称" className="bg-gray-800 border-white/10" />
            </div>
            <div className="space-y-2">
              <Label>描述 *</Label>
              <Textarea value={description} onChange={e => setDescription(e.target.value)} placeholder="商品描述" className="bg-gray-800 border-white/10" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>所需积分 *</Label>
                <Input type="number" value={pointsCost} onChange={e => setPointsCost(e.target.value)} placeholder="100" className="bg-gray-800 border-white/10" />
              </div>
              <div className="space-y-2">
                <Label>库存 *</Label>
                <Input type="number" value={stock} onChange={e => setStock(e.target.value)} placeholder="10" className="bg-gray-800 border-white/10" />
              </div>
            </div>
            <div className="space-y-2">
              <Label>分类</Label>
              <Select value={category} onValueChange={v => setCategory(v as ShopItemCategory)}>
                <SelectTrigger className="bg-gray-800 border-white/10">
                  <SelectValue>{category === 'physical' ? '实物' : '虚拟'}</SelectValue>
                </SelectTrigger>
                <SelectContent className="bg-gray-800 border-white/10">
                  <SelectItem value="physical">实物</SelectItem>
                  <SelectItem value="virtual">虚拟</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="ghost" onClick={() => setAddOpen(false)}>取消</Button>
            <Button onClick={handleAdd} className="bg-purple-600 hover:bg-purple-700">添加</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Dialog */}
      <Dialog open={editOpen} onOpenChange={setEditOpen}>
        <DialogContent className="bg-gray-900 border-white/10 text-gray-100">
          <DialogHeader>
            <DialogTitle>编辑商品</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>名称 *</Label>
              <Input value={name} onChange={e => setName(e.target.value)} className="bg-gray-800 border-white/10" />
            </div>
            <div className="space-y-2">
              <Label>描述 *</Label>
              <Textarea value={description} onChange={e => setDescription(e.target.value)} className="bg-gray-800 border-white/10" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>所需积分 *</Label>
                <Input type="number" value={pointsCost} onChange={e => setPointsCost(e.target.value)} className="bg-gray-800 border-white/10" />
              </div>
              <div className="space-y-2">
                <Label>库存 *</Label>
                <Input type="number" value={stock} onChange={e => setStock(e.target.value)} className="bg-gray-800 border-white/10" />
              </div>
            </div>
            <div className="space-y-2">
              <Label>分类</Label>
              <Select value={category} onValueChange={v => setCategory(v as ShopItemCategory)}>
                <SelectTrigger className="bg-gray-800 border-white/10">
                  <SelectValue>{category === 'physical' ? '实物' : '虚拟'}</SelectValue>
                </SelectTrigger>
                <SelectContent className="bg-gray-800 border-white/10">
                  <SelectItem value="physical">实物</SelectItem>
                  <SelectItem value="virtual">虚拟</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="ghost" onClick={() => setEditOpen(false)}>取消</Button>
            <Button onClick={handleEdit} className="bg-purple-600 hover:bg-purple-700">保存</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
