import { prisma } from "@/lib/prisma"
import { auth } from "@/lib/auth"
import { headers } from "next/headers"
import Link from "next/link"
import { Gamepad2, Calendar, Users, Trophy, Crown, AlertTriangle } from "lucide-react"
import { format } from "@/lib/utils"
import DeleteButton from "@/components/DeleteButton"

export default async function HistoryPage() {
  const headersList = await headers()
  const session = await auth.api.getSession({ headers: headersList })
  const userId = session?.user?.id

  const whereClause = userId ? { completed: true, createdById: userId } : { completed: true, createdById: null }

  const games = await prisma.game.findMany({
    where: whereClause,
    include: {
      players: {
        include: { player: true },
      },
      rounds: true,
    },
    orderBy: { date: "desc" },
  })

  const getGameWinner = (game: any) => {
    const scores: Record<string, number> = {}
    game.players.forEach((gp: any) => {
      scores[gp.player.name] = gp.totalScore
    })
    const winner = Object.entries(scores).sort((a, b) => b[1] - a[1])[0]
    return winner ? { name: winner[0], score: winner[1] } : null
  }

  return (
    <div className="space-y-10">
      <div>
        <h1 className="text-4xl lg:text-5xl font-bold text-gray-900 dark:text-white tracking-tight">Game History</h1>
        <p className="text-gray-600 dark:text-blue-300/70 mt-2">
          {session ? "Your completed games and winners" : "Your completed games (guest mode)"}
        </p>
      </div>

      {!session && (
        <div className="bg-gray-100 dark:bg-slate-700/50 border border-gray-300 dark:border-slate-600 rounded-2xl p-4">
          <div className="flex items-center gap-3">
            <AlertTriangle className="w-5 h-5 text-blue-600 dark:text-blue-400 flex-shrink-0" />
            <p className="text-gray-700 dark:text-gray-200 text-sm">
              <strong>Guest Mode:</strong> You are viewing games created without signing in. 
              <Link href="/sign-in" className="underline ml-1">Sign in</Link> to see your saved games.
            </p>
          </div>
        </div>
      )}

      {games.length === 0 ? (
        <div className="bg-white dark:bg-slate-800 backdrop-blur-xl rounded-3xl p-12 lg:p-16 text-center border border-gray-200 dark:border-white/10">
          <div className="w-20 h-20 bg-gray-100 dark:bg-blue-400/20 rounded-3xl flex items-center justify-center mx-auto mb-6">
            <Trophy className="w-10 h-10 text-gray-600 dark:text-blue-400" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-3">No completed games</h2>
          <p className="text-gray-600 dark:text-blue-200/60 max-w-md mx-auto">
            Complete a game to see it here and add to the history!
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {games.map((game, index) => {
            const winner = getGameWinner(game)
            return (
              <Link key={game.id} href={`/games/${game.id}`} className="block group">
                <div className="bg-white dark:bg-slate-800 backdrop-blur-xl rounded-2xl p-4 lg:p-6 border border-gray-200 dark:border-white/10 hover:scale-[1.01] transition-all duration-300">
                  <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex flex-col sm:flex-row sm:items-center gap-3 mb-3">
                        <div className="w-10 h-10 sm:w-12 sm:h-12 bg-gradient-to-br from-blue-400 to-blue-600 rounded-xl flex items-center justify-center shadow-lg shadow-blue-500/20 flex-shrink-0">
                          <Gamepad2 className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
                        </div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <h3 className="font-bold text-gray-900 dark:text-white text-lg sm:text-xl group-hover:text-blue-600 dark:group-hover:text-blue-300 transition-colors">
                            {game.name}
                          </h3>
                          <DeleteButton gameId={game.id} completed={game.completed} createdById={game.createdById} userId={userId} />
                        </div>
                      </div>
                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs sm:text-sm text-gray-500 dark:text-blue-300/60 mb-3">
                        <span className="flex items-center gap-1.5">
                          <Calendar className="w-3.5 h-3.5" />
                          {format(game.date)}
                        </span>
                        <span className="flex items-center gap-1.5">
                          <Users className="w-3.5 h-3.5" />
                          {game.players.length} players
                        </span>
                        <span className="flex items-center gap-1.5">
                          <Gamepad2 className="w-3.5 h-3.5" />
                          {game.rounds.length} rounds
                        </span>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {game.players
                        .sort((a, b) => b.totalScore - a.totalScore)
                        .map((gp: any, i: number) => (
                          <span
                            key={gp.id}
                            className={`px-2 py-1 sm:px-3 sm:py-1.5 rounded-lg text-xs sm:text-sm font-medium ${
                              i === 0
                                ? "bg-yellow-100 dark:bg-yellow-500/20 text-yellow-700 dark:text-yellow-200 border border-yellow-300 dark:border-yellow-500/30"
                                : "bg-gray-100 dark:bg-white/10 text-gray-700 dark:text-blue-200/80"
                            }`}
                          >
                            {gp.player.name}: {gp.totalScore}
                            {i === 0 && <Crown className="w-3 h-3 inline ml-1 text-yellow-500 dark:text-yellow-400" />}
                          </span>
                        ))}
                      </div>
                    </div>
                    {winner && (
                      <div className="flex flex-col items-center justify-center p-3 sm:p-4 bg-yellow-50 dark:bg-gradient-to-br from-yellow-500/20 to-yellow-600/10 rounded-2xl border border-yellow-200 dark:border-yellow-500/30 min-w-[100px] sm:min-w-[140px]">
                        <Trophy className="w-6 h-6 sm:w-8 sm:h-8 text-yellow-500 dark:text-yellow-400 mb-1 sm:mb-2" />
                        <p className="text-2xl sm:text-3xl font-bold text-yellow-600 dark:text-yellow-300">{winner.score}</p>
                        <p className="text-yellow-700 dark:text-yellow-200/80 text-xs sm:text-sm font-medium mt-0.5 sm:mt-1">{winner.name}</p>
                        <p className="text-yellow-500/60 dark:text-yellow-400/60 text-xs mt-0.5 sm:mt-1">Winner</p>
                      </div>
                    )}
                  </div>
                </div>
                </Link>
            )
          })}
        </div>
      )}
    </div>
  )
}
