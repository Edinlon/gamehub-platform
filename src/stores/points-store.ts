import { create } from 'zustand'
import { PointsRecord, KpiRecord } from '@/lib/types'
import { mockPointsRecords } from '@/mock/points'

interface PointsState {
  records: PointsRecord[]
  kpiRecords: KpiRecord[]
  addRecord: (record: PointsRecord) => void
  addKPIRecord: (record: KpiRecord) => void
}

export const usePointsStore = create<PointsState>((set) => ({
  records: mockPointsRecords,
  kpiRecords: [],
  addRecord: (record) => set(state => ({ records: [record, ...state.records] })),
  addKPIRecord: (record) => set(state => ({ kpiRecords: [record, ...state.kpiRecords] })),
}))
