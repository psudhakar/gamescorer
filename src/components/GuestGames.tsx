"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { Trophy } from "lucide-react"

interface GuestGame {
  id: string
  name: string
  gameType: string
  date: string
  completed: boolean
  players: any[]
  rounds: any[]
}

interface GameCardProps {
  game: any
  userId?: string
}

function GameCard({ game, userId }: GameCardProps) {
  const playerNames = game.players.map((p: any) => p.player?.name || p.player?.id)
  const gameType = game.gameType as string
  const typeConfigMap: Record<string, { icon: string; color: string; label: string }> = {
    "trump": { icon: "🃏", color: "from-blue-400 to-blue-600", label: "Trump" },
    "least-count": { icon: "🎯", color: "from-green-400 to-green-600", label: "Least Count" },
  }
  const typeConfig = typeConfigMap[gameType] || { icon: "🃏", color: "from-blue-400 to-blue-600", label: "Trump" }

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr)
    return date.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })
  }

  return (
    <Link href={`/games/${game.id}`} className="block group">
      <div className="bg-white dark:bg-slate-800 backdrop-blur-xl rounded-2xl p-5 border border-gray-200 dark:border-white/10 transition-all duration-300 hover:scale-[1.02] hover:shadow-xl hover:shadow-blue-500/10">
        <div className="flex items-start justify-between mb-3">
          <div className="flex items-center gap-3">
            <div className={`w-10 h-10 bg-gradient-to-br ${typeConfig.color} rounded-xl flex items-center justify-center shadow-lg text-lg`}>
              {typeConfig.icon}
            </div>
            <div>
              <span className="text-xs font-medium text-gray-500 dark:text-gray-400 bg-gray-100 dark:bg-white/10 px-2 py-0.5 rounded">
                {typeConfig.label}
              </span>
              <h3 className="font-bold text-gray-900 dark:text-white text-lg group-hover:text-blue-600 dark:group-hover:text-blue-300 transition-colors mt-1">
                {game.name}
              </h3>
            </div>
          </div>
          {game.completed && (
            <div className="flex items-center gap-1.5 px-3 py-1.5 bg-green-100 dark:bg-green-500/20 rounded-full">
              <span className="w-2 h-2 bg-green-500 rounded-full"></span>
              <span className="text-xs font-medium text-green-700 dark:text-green-300">Done</span>
            </div>
          )}
        </div>

        <p className="text-sm text-gray-500 dark:text-blue-300/60 mb-3">
          {formatDate(game.date)}
        </p>

        <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-blue-300/60 mb-4">
          <span>{game.players.length} players</span>
          <span className="text-gray-400">•</span>
          <span>{game.rounds?.length || 0} rounds</span>
        </div>

        <div className="flex flex-wrap gap-2 mb-4">
          {playerNames.slice(0, 4).map((name: string, i: number) => (
            <span
              key={i}
              className="px-3 py-1 bg-gray-100 dark:bg-white/10 rounded-lg text-sm text-gray-700 dark:text-blue-200"
            >
              {name}
            </span>
          ))}
          {playerNames.length > 4 && (
            <span className="px-3 py-1 bg-gray-100 dark:bg-white/10 rounded-lg text-sm text-gray-600 dark:text-blue-400">
              +{playerNames.length - 4} more
            </span>
          )}
        </div>

        <div className="flex items-center justify-between pt-3 border-t border-gray-200 dark:border-white/5">
          <span className={`px-3 py-1.5 rounded-lg text-xs font-medium ${
            game.completed
              ? "bg-green-100 dark:bg-green-500/20 text-green-700 dark:text-green-300"
              : "bg-yellow-100 dark:bg-yellow-500/20 text-yellow-700 dark:text-yellow-300"
          }`}>
            {game.completed ? "Completed" : "In Progress"}
          </span>
          <span className="text-blue-500 dark:text-blue-400 text-sm">View →</span>
        </div>
      </div>
    </Link>
  )
}

export default function GuestGames() {
  const [games, setGames] = useState<GuestGame[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const stored = localStorage.getItem("guest-games")
    if (stored) {
      try {
        const parsed = JSON.parse(stored)
        setGames(parsed.sort((a: GuestGame, b: GuestGame) => 
          new Date(b.date).getTime() - new Date(a.date).getTime()
        ))
      } catch (e) {
        console.error("Failed to parse guest games:", e)
      }
    }
    setLoading(false)
  }, [])

  if (loading || games.length === 0) return null

  return (
    <>
      <div className="flex items-center gap-3">
        <Trophy className="w-5 h-5 text-yellow-500 dark:text-yellow-400" />
        <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Your Games (Guest Mode)</h2>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {games.slice(0, 12).map((game, index) => (
          <div
            key={game.id}
            className="animate-in fade-in slide-in-from-bottom-4"
            style={{ animationDelay: `${index * 50}ms`, animationFillMode: "backwards" }}
          >
            <GameCard game={game} />
          </div>
        ))}
      </div>
    </>
  )
}
