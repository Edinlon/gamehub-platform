export const TIERS = [
  { name: '青铜', minPoints: 0, maxPoints: 999, color: '#CD7F32', bgClass: 'from-amber-900/40 to-amber-800/20' },
  { name: '白银', minPoints: 1000, maxPoints: 2999, color: '#C0C0C0', bgClass: 'from-gray-400/30 to-gray-500/20' },
  { name: '黄金', minPoints: 3000, maxPoints: 5999, color: '#FFD700', bgClass: 'from-yellow-500/30 to-yellow-600/20' },
  { name: '钻石', minPoints: 6000, maxPoints: 9999, color: '#B9F2FF', bgClass: 'from-cyan-300/30 to-cyan-400/20' },
] as const

export const DIFFICULTY_CONFIG = {
  easy: { label: '简单', color: 'text-green-400', points: '50-100' },
  medium: { label: '中等', color: 'text-yellow-400', points: '100-300' },
  hard: { label: '困难', color: 'text-orange-400', points: '300-500' },
  legendary: { label: '传说', color: 'text-purple-400', points: '500-1000' },
} as const

export function getTier(points: number) {
  return TIERS.slice().reverse().find(t => points >= t.minPoints) ?? TIERS[0]
}
