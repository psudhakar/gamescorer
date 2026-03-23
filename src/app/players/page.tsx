import { prisma } from "@/lib/prisma"
import { auth } from "@/lib/auth"
import { headers } from "next/headers"
import Link from "next/link"
import { Plus, User, Trophy, Gamepad2, Sparkles, AlertTriangle } from "lucide-react"
import DeletePlayerButton from "@/components/DeletePlayerButton"

export default async function PlayersPage() {
  const headersList = await headers()
  const session = await auth.api.getSession({ headers: headersList })

  const whereClause = session?.user?.id 
    ? { games: { some: { game: { createdById: session.user.id } } } }
    : { games: { some: { game: { createdById: null } } } }

  const gameWhereClause = session?.user?.id 
    ? { createdById: session.user.id }
    : { createdById: null }

  const userGames = await prisma.game.findMany({
    where: gameWhereClause,
    select: { id: true },
  })
  const userGameIds = userGames.map(g => g.id)

  const players = await prisma.player.findMany({
    where: whereClause,
    include: {
      games: {
        where: { gameId: { in: userGameIds } },
        include: { game: true },
      },
      _count: {
        select: { games: { where: { gameId: { in: userGameIds } } } },
      },
    },
    orderBy: { name: "asc" },
  })

  const playerStats = await prisma.gamePlayer.groupBy({
    by: ["playerId"],
    where: { gameId: { in: userGameIds } },
    _sum: { totalScore: true },
  })

  const statsMap: Record<string, number> = {}
  playerStats.forEach((s) => {
    statsMap[s.playerId] = s._sum.totalScore || 0
  })

  const sortedPlayers = [...players].sort((a, b) => statsMap[b.id] - statsMap[a.id])

  return (
    <div className="space-y-10">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-4xl lg:text-5xl font-bold text-gray-900 dark:text-white tracking-tight">Players</h1>
          <p className="text-gray-600 dark:text-blue-300/70 mt-2">
            {session ? `${players.length} players in your games` : `${players.length} players (guest mode)`}
          </p>
        </div>
        <Link
          href="/players/new"
          className="group px-5 py-3 bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-400 hover:to-blue-500 text-white rounded-2xl transition-all duration-300 font-semibold shadow-lg shadow-blue-500/25 flex items-center gap-2 hover:scale-[1.02]"
        >
          <Plus className="w-5 h-5" />
          Add Player
        </Link>
      </div>

      {!session && (
        <div className="bg-gray-100 dark:bg-slate-700/50 border border-gray-300 dark:border-slate-600 rounded-2xl p-4">
          <div className="flex items-center gap-3">
            <AlertTriangle className="w-5 h-5 text-blue-600 dark:text-blue-400 flex-shrink-0" />
            <p className="text-gray-700 dark:text-gray-200 text-sm">
              <strong>Guest Mode:</strong> You are viewing players from games created without signing in. 
              <Link href="/sign-in" className="underline ml-1">Sign in</Link> to manage your saved players.
            </p>
          </div>
        </div>
      )}

      {players.length === 0 ? (
        <div className="bg-white dark:bg-slate-800 backdrop-blur-xl rounded-3xl p-12 lg:p-16 text-center border border-gray-200 dark:border-white/10">
          <div className="w-20 h-20 bg-gray-100 dark:bg-blue-400/20 rounded-3xl flex items-center justify-center mx-auto mb-6">
            <User className="w-10 h-10 text-gray-600 dark:text-blue-400" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-3">No players yet</h2>
          <p className="text-gray-600 dark:text-blue-200/60 mb-8 max-w-md mx-auto">
            Add players to get started with tracking scores!
          </p>
          <Link
            href="/players/new"
            className="inline-flex items-center gap-3 px-8 py-4 bg-gradient-to-r from-blue-500 to-blue-600 text-white font-bold rounded-2xl hover:from-blue-400 hover:to-blue-500 transition-all duration-300 shadow-xl shadow-blue-500/25"
          >
            <Sparkles className="w-5 h-5" />
            Add Your First Player
          </Link>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {sortedPlayers.map((player, index) => (
            <div
              key={player.id}
              className="bg-white dark:bg-slate-800 backdrop-blur-xl rounded-2xl p-5 border border-gray-200 dark:border-white/10 hover:scale-[1.02] transition-all duration-300 group"
            >
              <div className="flex items-start gap-4">
                <div className={`w-14 h-14 rounded-2xl flex items-center justify-center font-bold text-xl ${
                  index === 0
                    ? "bg-gradient-to-br from-yellow-400 to-yellow-600 text-yellow-900 shadow-lg shadow-yellow-500/30"
                    : "bg-gray-100 dark:bg-blue-400/20 text-gray-600 dark:text-blue-400"
                }`}>
                  {index === 0 ? <Trophy className="w-7 h-7" /> : player.name.charAt(0).toUpperCase()}
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-bold text-gray-900 dark:text-white text-lg truncate">{player.name}</h3>
                  <p className="text-sm text-gray-500 dark:text-blue-300/60 flex items-center gap-1.5">
                    <Gamepad2 className="w-3.5 h-3.5" />
                    {player._count.games} games
                  </p>
                </div>
                <DeletePlayerButton playerId={player.id} playerName={player.name} />
              </div>
              <div className="mt-4 pt-4 border-t border-gray-200 dark:border-white/5">
                <div className="flex items-center justify-between">
                  <span className="text-gray-500 dark:text-blue-300/60 text-sm">Total Score</span>
                  <span className={`text-2xl font-bold ${
                    index === 0 ? "text-yellow-500 dark:text-yellow-300" : "text-blue-600 dark:text-blue-400"
                  }`}>
                    {statsMap[player.id] || 0}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
