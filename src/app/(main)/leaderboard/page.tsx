'use client'

import { useState, useEffect, useRef } from 'react'
import { useAuthStore } from '@/stores/auth-store'
import { usePointsStore } from '@/stores/points-store'
import { getTier, WEEKLY_MVP_BONUS } from '@/lib/constants'
import { formatPoints, cn } from '@/lib/utils'
import { Card, CardContent } from '@/components/ui/card'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Trophy, Crown, Medal, Flame, Calendar, Filter } from 'lucide-react'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'

const rankIcons = [
  { icon: Crown, color: 'text-yellow-400', bg: 'from-yellow-500/30 to-yellow-700/10', border: 'border-yellow-500/40' },
  { icon: Medal, color: 'text-gray-300', bg: 'from-gray-300/20 to-gray-500/10', border: 'border-gray-400/40' },
  { icon: Medal, color: 'text-amber-600', bg: 'from-amber-600/20 to-amber-800/10', border: 'border-amber-600/40' },
]

type TabType = 'weekly' | 'total'

export default function LeaderboardPage() {
  const currentUser = useAuthStore((s) => s.currentUser)
  const users = useAuthStore((s) => s.users)
  const updateUserPoints = useAuthStore((s) => s.updateUserPoints)
  const { records, addRecord } = usePointsStore()
  const [tab, setTab] = useState<TabType>('weekly')
  const [deptFilter, setDeptFilter] = useState<string>('all')
  const mvpAwardedRef = useRef(false)

  const allEmployees = users.filter((u) => u.role === 'employee')
  const departments = [...new Set(allEmployees.map(u => u.department))]
  const employees = deptFilter === 'all' ? allEmployees : allEmployees.filter(u => u.department === deptFilter)

  const weeklyRanked = [...employees].sort((a, b) => b.weeklyPoints - a.weeklyPoints)
  const allWeeklyRanked = [...allEmployees].sort((a, b) => b.weeklyPoints - a.weeklyPoints)

  // Award WEEKLY_MVP_BONUS to the weekly #1 player if not already awarded
  useEffect(() => {
    if (mvpAwardedRef.current) return
    const mvpUser = allWeeklyRanked[0]
    if (!mvpUser || mvpUser.weeklyPoints === 0) return
    // Check if MVP bonus already awarded this session
    const alreadyAwarded = records.some(
      r => r.userId === mvpUser.id && r.reason === '周排行 MVP 奖励'
    )
    if (alreadyAwarded) {
      mvpAwardedRef.current = true
      return
    }
    mvpAwardedRef.current = true
    updateUserPoints(mvpUser.id, WEEKLY_MVP_BONUS)
    addRecord({
      id: `pr-mvp-${Date.now()}`,
      userId: mvpUser.id,
      amount: WEEKLY_MVP_BONUS,
      reason: '周排行 MVP 奖励',
      createdAt: new Date().toISOString(),
    })
  }, []) // eslint-disable-line react-hooks/exhaustive-deps
  const totalRanked = [...employees].sort((a, b) => b.totalPointsEarned - a.totalPointsEarned)

  const rankedUsers = tab === 'weekly' ? weeklyRanked : totalRanked
  const getPoints = (u: typeof employees[0]) => tab === 'weekly' ? u.weeklyPoints : u.totalPointsEarned

  const top3 = rankedUsers.slice(0, 3)
  const rest = rankedUsers.slice(3)

  // Reorder for display: [2nd, 1st, 3rd]
  const displayTop3 = top3.length >= 3 ? [top3[1], top3[0], top3[2]] : top3

  const currentUserRank = currentUser
    ? rankedUsers.findIndex((u) => u.id === currentUser.id) + 1
    : 0

  return (
    <div className="space-y-8 animate-fade-in-up">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Trophy className="h-8 w-8 text-yellow-400" />
          <div>
            <h1 className="text-2xl font-bold text-gray-100">排行榜</h1>
            <p className="text-sm text-gray-400">
              共 {rankedUsers.length} 名选手参与排名
              {currentUserRank > 0 && (
                <span className="ml-2 text-purple-400">
                  · 你当前排名第 {currentUserRank} 名
                </span>
              )}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
        {/* Department filter */}
        <div className="flex items-center gap-2">
          <Filter className="h-4 w-4 text-gray-500" />
          <div className="flex rounded-lg border border-gray-700 bg-gray-800/50 p-0.5">
            <button
              className={cn('px-3 py-1.5 text-xs font-medium rounded-md transition-colors', deptFilter === 'all' ? 'bg-gray-700 text-white' : 'text-gray-400 hover:text-gray-200')}
              onClick={() => setDeptFilter('all')}
            >全部</button>
            {departments.map(dept => (
              <button
                key={dept}
                className={cn('px-3 py-1.5 text-xs font-medium rounded-md transition-colors', deptFilter === dept ? 'bg-gray-700 text-white' : 'text-gray-400 hover:text-gray-200')}
                onClick={() => setDeptFilter(dept)}
              >{dept}</button>
            ))}
          </div>
        </div>
        {/* Tab toggle */}
        <div className="flex rounded-lg border border-gray-700 bg-gray-800/50 p-0.5">
          <button
            className={cn(
              'flex items-center gap-1.5 px-4 py-2 text-sm font-medium rounded-md transition-colors',
              tab === 'weekly' ? 'bg-gradient-to-r from-orange-500/20 to-amber-500/20 text-orange-300 border border-orange-500/30' : 'text-gray-400 hover:text-gray-200'
            )}
            onClick={() => setTab('weekly')}
          >
            <Flame className="h-4 w-4" />
            周排行
          </button>
          <button
            className={cn(
              'flex items-center gap-1.5 px-4 py-2 text-sm font-medium rounded-md transition-colors',
              tab === 'total' ? 'bg-gradient-to-r from-purple-500/20 to-cyan-500/20 text-purple-300 border border-purple-500/30' : 'text-gray-400 hover:text-gray-200'
            )}
            onClick={() => setTab('total')}
          >
            <Calendar className="h-4 w-4" />
            总排行
          </button>
        </div>
        </div>
      </div>

      {/* Weekly banner */}
      {tab === 'weekly' && (
        <div className="rounded-xl border border-orange-500/30 bg-gradient-to-r from-orange-500/10 to-amber-500/10 px-5 py-4">
          <div className="flex items-center gap-3">
            <Flame className="h-6 w-6 text-orange-400" />
            <div>
              <p className="text-sm font-semibold text-orange-300">本周赛季进行中</p>
              <p className="text-xs text-gray-400 mt-0.5">
                每周一重置 · 周冠军额外获得 200 积分奖励
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Top 3 Podium */}
      <div className="grid grid-cols-3 gap-4 items-end">
        {displayTop3.map((user, displayIndex) => {
          const actualRank = displayIndex === 1 ? 0 : displayIndex === 0 ? 1 : 2
          const rankConfig = rankIcons[actualRank]
          const tier = getTier(user.totalPointsEarned)
          const isCenter = displayIndex === 1
          const RankIcon = rankConfig.icon
          const pts = getPoints(user)

          return (
            <Card
              key={user.id}
              className={cn(
                'relative border bg-gradient-to-b text-center card-hover',
                rankConfig.bg,
                rankConfig.border,
                isCenter ? 'py-8' : 'py-6',
                currentUser?.id === user.id && 'ring-2 ring-blue-500/50'
              )}
            >
              <CardContent className="flex flex-col items-center gap-3 px-3">
                <RankIcon
                  className={cn(
                    rankConfig.color,
                    isCenter ? 'h-10 w-10' : 'h-7 w-7'
                  )}
                />
                <Avatar
                  className={cn(
                    'border-2',
                    rankConfig.border,
                    isCenter ? 'h-20 w-20' : 'h-14 w-14'
                  )}
                >
                  <AvatarFallback
                    className={cn(
                      'bg-gray-700 font-bold',
                      isCenter ? 'text-2xl' : 'text-lg'
                    )}
                  >
                    {user.name.slice(0, 1)}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <p className={cn('font-bold text-gray-100', isCenter ? 'text-xl' : 'text-base')}>
                    {user.name}
                  </p>
                  <p className="text-xs text-gray-400">{user.department}</p>
                </div>
                <p className={cn('font-bold', rankConfig.color, isCenter ? 'text-2xl' : 'text-lg')}>
                  {formatPoints(pts)}
                </p>
                <Badge
                  className="text-xs font-semibold"
                  style={{ backgroundColor: tier.color + '22', color: tier.color, borderColor: tier.color + '44' }}
                >
                  {tier.name}
                </Badge>
                {tab === 'weekly' && actualRank === 0 && (
                  <span className="text-[10px] text-orange-400 font-medium">+200 MVP奖励</span>
                )}
              </CardContent>
            </Card>
          )
        })}
      </div>

      {/* Rest of leaderboard */}
      {rest.length > 0 && (
        <Card className="border-white/10 bg-gray-900/50">
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow className="border-white/10 hover:bg-transparent">
                  <TableHead className="w-16 text-gray-400">排名</TableHead>
                  <TableHead className="text-gray-400">选手</TableHead>
                  <TableHead className="text-gray-400">部门</TableHead>
                  <TableHead className="text-right text-gray-400">
                    {tab === 'weekly' ? '本周积分' : '总积分'}
                  </TableHead>
                  <TableHead className="text-right text-gray-400">段位</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {rest.map((user, i) => {
                  const rank = i + 4
                  const tier = getTier(user.totalPointsEarned)
                  const isCurrentUser = currentUser?.id === user.id
                  const pts = getPoints(user)

                  return (
                    <TableRow
                      key={user.id}
                      className={cn(
                        'border-white/5',
                        isCurrentUser
                          ? 'bg-blue-900/30 border border-blue-500/30'
                          : 'hover:bg-white/5'
                      )}
                    >
                      <TableCell className="font-mono text-gray-500">
                        #{rank}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <Avatar className="h-8 w-8">
                            <AvatarFallback className="bg-gray-700 text-xs">
                              {user.name.slice(0, 1)}
                            </AvatarFallback>
                          </Avatar>
                          <span className={cn('font-medium', isCurrentUser ? 'text-blue-300' : 'text-gray-200')}>
                            {user.name}
                            {isCurrentUser && (
                              <span className="ml-2 text-xs text-blue-400">(你)</span>
                            )}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell className="text-gray-400">
                        {user.department}
                      </TableCell>
                      <TableCell className="text-right font-bold text-gray-200">
                        {formatPoints(pts)}
                      </TableCell>
                      <TableCell className="text-right">
                        <Badge
                          className="text-xs font-semibold"
                          style={{ backgroundColor: tier.color + '22', color: tier.color, borderColor: tier.color + '44' }}
                        >
                          {tier.name}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
