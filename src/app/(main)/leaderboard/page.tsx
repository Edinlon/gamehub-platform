'use client'

import { mockUsers } from '@/mock/users'
import { useAuthStore } from '@/stores/auth-store'
import { getTier } from '@/lib/constants'
import { formatPoints } from '@/lib/utils'
import { cn } from '@/lib/utils'
import { Card, CardContent } from '@/components/ui/card'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Trophy, Crown, Medal } from 'lucide-react'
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

export default function LeaderboardPage() {
  const currentUser = useAuthStore((s) => s.currentUser)

  const rankedUsers = mockUsers
    .filter((u) => u.role === 'employee')
    .sort((a, b) => b.totalPointsEarned - a.totalPointsEarned)

  const top3 = rankedUsers.slice(0, 3)
  const rest = rankedUsers.slice(3)

  // Reorder for display: [2nd, 1st, 3rd]
  const displayTop3 = top3.length >= 3 ? [top3[1], top3[0], top3[2]] : top3

  const currentUserRank = currentUser
    ? rankedUsers.findIndex((u) => u.id === currentUser.id) + 1
    : 0

  return (
    <div className="space-y-8">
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
      </div>

      {/* Top 3 Podium */}
      <div className="grid grid-cols-3 gap-4 items-end">
        {displayTop3.map((user, displayIndex) => {
          const actualRank = displayIndex === 1 ? 0 : displayIndex === 0 ? 1 : 2
          const rankConfig = rankIcons[actualRank]
          const tier = getTier(user.totalPointsEarned)
          const isCenter = displayIndex === 1
          const RankIcon = rankConfig.icon

          return (
            <Card
              key={user.id}
              className={cn(
                'relative border bg-gradient-to-b text-center',
                rankConfig.bg,
                rankConfig.border,
                isCenter ? 'py-8' : 'py-6',
                currentUser?.id === user.id && 'ring-2 ring-blue-500/50'
              )}
            >
              <CardContent className="flex flex-col items-center gap-3 px-3">
                {/* Rank icon */}
                <RankIcon
                  className={cn(
                    rankConfig.color,
                    isCenter ? 'h-10 w-10' : 'h-7 w-7'
                  )}
                />

                {/* Avatar */}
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

                {/* Name */}
                <div>
                  <p
                    className={cn(
                      'font-bold text-gray-100',
                      isCenter ? 'text-xl' : 'text-base'
                    )}
                  >
                    {user.name}
                  </p>
                  <p className="text-xs text-gray-400">{user.department}</p>
                </div>

                {/* Points */}
                <p
                  className={cn(
                    'font-bold',
                    rankConfig.color,
                    isCenter ? 'text-2xl' : 'text-lg'
                  )}
                >
                  {formatPoints(user.totalPointsEarned)}
                </p>

                {/* Tier badge */}
                <Badge
                  className="text-xs font-semibold"
                  style={{ backgroundColor: tier.color + '22', color: tier.color, borderColor: tier.color + '44' }}
                >
                  {tier.name}
                </Badge>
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
                  <TableHead className="text-right text-gray-400">积分</TableHead>
                  <TableHead className="text-right text-gray-400">段位</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {rest.map((user, i) => {
                  const rank = i + 4
                  const tier = getTier(user.totalPointsEarned)
                  const isCurrentUser = currentUser?.id === user.id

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
                        {formatPoints(user.totalPointsEarned)}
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
