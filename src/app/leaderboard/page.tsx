import { prisma } from "@/lib/prisma"
import { auth } from "@/lib/auth"
import { headers } from "next/headers"
import Link from "next/link"
import { Trophy, Medal, Award, Crown, AlertTriangle } from "lucide-react"

export default async function LeaderboardPage() {
  const headersList = await headers()
  const session = await auth.api.getSession({ headers: headersList })

  const whereClause = session?.user?.id 
    ? { game: { createdById: session.user.id } }
    : { game: { createdById: null } }

  const stats = await prisma.gamePlayer.groupBy({
    by: ["playerId"],
    where: whereClause,
    _sum: { totalScore: true },
    _count: { playerId: true },
    orderBy: { _sum: { totalScore: "desc" } },
    take: 50,
  })

  const players = await prisma.player.findMany({
    where: {
      id: { in: stats.map((s) => s.playerId) },
    },
  })

  const playerMap: Record<string, string> = {}
  players.forEach((p) => {
    playerMap[p.id] = p.name
  })

  const leaderboard = stats
    .filter((s) => playerMap[s.playerId])
    .map((s) => ({
      id: s.playerId,
      name: playerMap[s.playerId],
      totalScore: s._sum.totalScore || 0,
      gamesPlayed: s._count.playerId,
    }))

  const getRankStyle = (rank: number) => {
    switch (rank) {
      case 1:
        return {
          bg: "from-yellow-100 to-yellow-50 dark:from-yellow-500/30 dark:to-yellow-600/10",
          border: "border-yellow-300 dark:border-yellow-500/50",
          text: "text-yellow-700 dark:text-yellow-300",
          icon: <Crown className="w-8 h-8 text-yellow-500 dark:text-yellow-400" />,
        }
      case 2:
        return {
          bg: "from-gray-100 to-gray-50 dark:from-gray-400/30 dark:to-gray-500/10",
          border: "border-gray-300 dark:border-gray-400/50",
          text: "text-gray-600 dark:text-gray-300",
          icon: <Medal className="w-8 h-8 text-gray-500 dark:text-gray-300" />,
        }
      case 3:
        return {
          bg: "from-amber-100 to-amber-50 dark:from-amber-500/30 dark:to-amber-600/10",
          border: "border-amber-300 dark:border-amber-500/50",
          text: "text-amber-700 dark:text-amber-300",
          icon: <Award className="w-8 h-8 text-amber-600 dark:text-amber-500" />,
        }
      default:
        return {
          bg: "from-white to-gray-50 dark:from-white/10 dark:to-white/5",
          border: "border-gray-200 dark:border-white/10",
          text: "text-gray-700 dark:text-blue-300",
          icon: null,
        }
    }
  }

  return (
    <div className="space-y-10">
      <div>
        <h1 className="text-4xl lg:text-5xl font-bold text-gray-900 dark:text-white tracking-tight">Leaderboard</h1>
        <p className="text-gray-600 dark:text-blue-300/70 mt-2">
          {session ? "Your all-time player rankings" : "Rankings from your games (guest mode)"}
        </p>
      </div>

      {!session && (
        <div className="bg-gray-100 dark:bg-slate-700/50 border border-gray-300 dark:border-slate-600 rounded-2xl p-4">
          <div className="flex items-center gap-3">
            <AlertTriangle className="w-5 h-5 text-blue-600 dark:text-blue-400 flex-shrink-0" />
            <p className="text-gray-700 dark:text-gray-200 text-sm">
              <strong>Guest Mode:</strong> You are viewing data from games created without signing in. 
              <Link href="/sign-in" className="underline ml-1">Sign in</Link> to see your saved games.
            </p>
          </div>
        </div>
      )}

      {leaderboard.length === 0 ? (
        <div className="bg-white dark:bg-slate-800 backdrop-blur-xl rounded-3xl p-12 lg:p-16 text-center border border-gray-200 dark:border-white/10">
          <div className="w-20 h-20 bg-yellow-100 dark:bg-yellow-400/20 rounded-3xl flex items-center justify-center mx-auto mb-6">
            <Trophy className="w-10 h-10 text-yellow-500 dark:text-yellow-400" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-3">No scores yet</h2>
          <p className="text-gray-600 dark:text-blue-200/60 max-w-md mx-auto">
            Play some games to see the leaderboard come alive!
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {leaderboard.map((player, index) => {
            const style = getRankStyle(index + 1)
            return (
              <div
                key={player.id}
                className={`bg-gradient-to-r ${style.bg} border ${style.border} rounded-2xl p-5 transition-all duration-300 hover:scale-[1.01]`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-5">
                    <div className="flex items-center justify-center w-14 h-14 rounded-2xl bg-white dark:bg-white/10">
                      {style.icon || (
                        <span className="text-2xl font-bold text-gray-500 dark:text-blue-300">#{index + 1}</span>
                      )}
                    </div>
                    <div>
                      <h3 className={`font-bold text-xl ${index === 0 ? "text-yellow-700 dark:text-yellow-200" : "text-gray-900 dark:text-white"}`}>
                        {player.name}
                      </h3>
                      <p className="text-sm text-gray-500 dark:text-blue-300/60">
                        {player.gamesPlayed} {player.gamesPlayed === 1 ? "game" : "games"} played
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className={`text-4xl font-bold ${index === 0 ? "text-yellow-500 dark:text-yellow-300" : index === 1 ? "text-gray-500 dark:text-gray-200" : index === 2 ? "text-amber-600 dark:text-amber-300" : "text-blue-600 dark:text-blue-400"}`}>
                      {player.totalScore}
                    </p>
                    <p className="text-xs text-gray-500/60 dark:text-blue-400/60 uppercase tracking-wider">points</p>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
