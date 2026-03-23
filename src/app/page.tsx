import { prisma } from "@/lib/prisma"
import { auth } from "@/lib/auth"
import { headers } from "next/headers"
import Link from "next/link"
import { Plus, Gamepad2, Sparkles, AlertTriangle } from "lucide-react"
import GameCard from "@/components/GameCard"
import GuestGames from "@/components/GuestGames"

export default async function HomePage() {
  const headersList = await headers()
  const session = await auth.api.getSession({ headers: headersList })

  let games: any[] = []
  if (session?.user?.id) {
    games = await prisma.game.findMany({
      where: { createdById: session.user.id },
      select: {
        id: true,
        name: true,
        gameType: true,
        date: true,
        completed: true,
        createdById: true,
        players: {
          include: { player: true },
        },
        rounds: true,
      },
      orderBy: { date: "desc" },
      take: 12,
    })
  }

  return (
    <div className="space-y-10 min-h-[calc(100vh-200px)]">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-4xl lg:text-5xl font-bold text-gray-900 dark:text-white tracking-tight">
            Game Scorer
          </h1>
          <p className="text-gray-600 dark:text-blue-300/70 mt-2">Track your card game scores</p>
        </div>
        <Link
          href="/games/new"
          className="group px-6 py-3.5 bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-400 hover:to-blue-500 text-white rounded-2xl transition-all duration-300 font-semibold shadow-xl shadow-blue-500/25 flex items-center gap-3 hover:shadow-blue-500/40 hover:scale-[1.02]"
        >
          <Plus className="w-5 h-5" />
          New Game
        </Link>
      </div>

      {!session && (
        <div className="bg-gray-100 dark:bg-slate-700/50 border border-gray-300 dark:border-slate-600 rounded-2xl p-6">
          <div className="flex items-start gap-4">
            <div className="w-10 h-10 bg-blue-100 dark:bg-blue-500/20 rounded-xl flex items-center justify-center flex-shrink-0">
              <AlertTriangle className="w-5 h-5 text-blue-600 dark:text-blue-400" />
            </div>
            <div className="flex-1">
              <h3 className="text-lg font-bold text-gray-800 dark:text-gray-100 mb-1">
                Playing as Guest
              </h3>
              <p className="text-gray-600 dark:text-gray-300 text-sm mb-3">
                You can create and play games without signing in. Your game data will be stored locally in this browser.
              </p>
              <Link
                href="/sign-in"
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-blue-500 hover:bg-blue-600 text-white font-semibold rounded-xl transition-colors shadow-lg shadow-blue-500/25"
              >
                <svg className="w-5 h-5" viewBox="0 0 24 24">
                  <path fill="currentColor" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                  <path fill="currentColor" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                  <path fill="currentColor" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                  <path fill="currentColor" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                </svg>
                Sign in with Google to Save Your Games
              </Link>
            </div>
          </div>
        </div>
      )}

      {games.length === 0 && session ? (
        <div className="bg-white dark:bg-slate-800 backdrop-blur-xl rounded-3xl p-12 lg:p-16 text-center border border-gray-200 dark:border-white/10">
          <div className="w-20 h-20 bg-gray-100 dark:bg-blue-400/20 rounded-3xl flex items-center justify-center mx-auto mb-6">
            <Gamepad2 className="w-10 h-10 text-gray-600 dark:text-blue-400" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-3">No games yet</h2>
          <p className="text-gray-600 dark:text-blue-200/60 mb-8 max-w-md mx-auto">
            Create your first game to start tracking scores!
          </p>
          <Link
            href="/games/new"
            className="inline-flex items-center gap-3 px-8 py-4 bg-gradient-to-r from-blue-500 to-blue-600 text-white font-bold rounded-2xl hover:from-blue-400 hover:to-blue-500 transition-all duration-300 shadow-xl shadow-blue-500/25 hover:scale-[1.02]"
          >
            <Sparkles className="w-5 h-5" />
            Create Your First Game
          </Link>
        </div>
      ) : games.length > 0 ? (
        <>
          <div className="flex items-center gap-3">
            <span className="text-lg font-semibold text-gray-900 dark:text-white">Recent Games</span>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {games.map((game, index) => (
              <div
                key={game.id}
                className="animate-in fade-in slide-in-from-bottom-4"
                style={{ animationDelay: `${index * 50}ms`, animationFillMode: "backwards" }}
              >
                <GameCard game={game} userId={session?.user?.id} />
              </div>
            ))}
          </div>
        </>
      ) : null}
      
      {!session && <GuestGames />}
    </div>
  )
}
