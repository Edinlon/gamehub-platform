export const TIERS = [
  { name: '青铜', minPoints: 0, maxPoints: 999, color: '#CD7F32', bgClass: 'from-amber-900/40 to-amber-800/20' },
  { name: '白银', minPoints: 1000, maxPoints: 2999, color: '#C0C0C0', bgClass: 'from-gray-400/30 to-gray-500/20' },
  { name: '黄金', minPoints: 3000, maxPoints: 5999, color: '#FFD700', bgClass: 'from-yellow-500/30 to-yellow-600/20' },
  { name: '钻石', minPoints: 6000, maxPoints: 9999, color: '#B9F2FF', bgClass: 'from-cyan-300/30 to-cyan-400/20' },
] as const

export const DIFFICULTY_CONFIG = {
  easy: { label: '简单', color: 'text-green-400', points: 50 },
  medium: { label: '中等', color: 'text-yellow-400', points: 150 },
  hard: { label: '困难', color: 'text-orange-400', points: 350 },
  legendary: { label: '传说', color: 'text-purple-400', points: 750 },
} as const

export const PRIORITY_CONFIG = {
  P0: { label: 'P0 紧急', color: 'text-red-400', bg: 'bg-red-500/20 border-red-500/30' },
  P1: { label: 'P1 重要', color: 'text-orange-400', bg: 'bg-orange-500/20 border-orange-500/30' },
  P2: { label: 'P2 一般', color: 'text-blue-400', bg: 'bg-blue-500/20 border-blue-500/30' },
  P3: { label: 'P3 低优', color: 'text-gray-400', bg: 'bg-gray-500/20 border-gray-500/30' },
} as const

export const ON_TIME_BONUS = 0.2 // 20% extra for on-time completion

export const WEEKLY_MVP_BONUS = 200

export function getTier(points: number) {
  return TIERS.slice().reverse().find(t => points >= t.minPoints) ?? TIERS[0]
}

export function getTaskPoints(difficulty: keyof typeof DIFFICULTY_CONFIG, onTime: boolean): number {
  const base = DIFFICULTY_CONFIG[difficulty].points
  return onTime ? Math.round(base * (1 + ON_TIME_BONUS)) : base
}
