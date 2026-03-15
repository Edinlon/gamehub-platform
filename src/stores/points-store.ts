import { create } from 'zustand'
import { PointsRecord, KPIRecord } from '@/lib/types'
import { mockPointsRecords } from '@/mock/points'

interface PointsState {
  records: PointsRecord[]
  kpiRecords: KPIRecord[]
  addRecord: (record: PointsRecord) => void
  addKPIRecord: (record: KPIRecord) => void
}

export const usePointsStore = create<PointsState>((set) => ({
  records: mockPointsRecords,
  kpiRecords: [],
  addRecord: (record) => set(state => ({ records: [record, ...state.records] })),
  addKPIRecord: (record) => set(state => ({ kpiRecords: [record, ...state.kpiRecords] })),
}))
