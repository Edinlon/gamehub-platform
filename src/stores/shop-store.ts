import { create } from 'zustand'
import { ShopItem, RedeemRecord, RedeemStatus } from '@/lib/types'
import { mockShopItems } from '@/mock/shop-items'

interface ShopState {
  items: ShopItem[]
  redeemRecords: RedeemRecord[]
  redeemItem: (userId: string, item: ShopItem) => boolean
  addItem: (item: ShopItem) => void
  updateItem: (itemId: string, updates: Partial<ShopItem>) => void
  updateRedeemStatus: (recordId: string, status: RedeemStatus) => void
}

export const useShopStore = create<ShopState>((set) => ({
  items: mockShopItems,
  redeemRecords: [],
  redeemItem: (userId, item) => {
    if (item.stock <= 0) return false
    const record: RedeemRecord = {
      id: `redeem-${Date.now()}`,
      userId,
      itemId: item.id,
      itemName: item.name,
      pointsCost: item.pointsCost,
      status: 'pending',
      createdAt: new Date().toISOString(),
    }
    set(state => ({
      items: state.items.map(i => i.id === item.id ? { ...i, stock: i.stock - 1 } : i),
      redeemRecords: [record, ...state.redeemRecords],
    }))
    return true
  },
  addItem: (item) => set(state => ({ items: [...state.items, item] })),
  updateItem: (itemId, updates) => set(state => ({
    items: state.items.map(i => i.id === itemId ? { ...i, ...updates } : i)
  })),
  updateRedeemStatus: (recordId, status) => set(state => ({
    redeemRecords: state.redeemRecords.map(r => r.id === recordId ? { ...r, status } : r)
  })),
}))
