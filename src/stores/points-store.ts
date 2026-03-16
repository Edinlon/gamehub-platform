import { create } from 'zustand'
import { PointsRecord } from '@/lib/types'
import { mockPointsRecords } from '@/mock/points'

interface PointsState {
  records: PointsRecord[]
  addRecord: (record: PointsRecord) => void
}

export const usePointsStore = create<PointsState>((set) => ({
  records: mockPointsRecords,
  addRecord: (record) => set(state => ({ records: [record, ...state.records] })),
}))
