import Link from "next/link"
import { Gamepad2, Users, Calendar, CheckCircle2, ChevronRight, Target } from "lucide-react"
import { format } from "@/lib/utils"
import DeleteButton from "./DeleteButton"

interface GameCardProps {
  game: any
  userId?: string
}

const GAME_TYPE_CONFIG: Record<string, { icon: any; color: string; label: string }> = {
  "trump": { icon: Gamepad2, color: "from-blue-400 to-blue-600", label: "Trump" },
  "least-count": { icon: Target, color: "from-green-400 to-green-600", label: "Least Count" },
}

export default function GameCard({ game, userId }: GameCardProps) {
  const playerNames = game.players.map((p: any) => p.player.name)
  const typeConfig = GAME_TYPE_CONFIG[game.gameType] || GAME_TYPE_CONFIG["trump"]
  const TypeIcon = typeConfig.icon

  return (
    <Link href={`/games/${game.id}`} className="block group">
      <div className="bg-white dark:bg-slate-800 backdrop-blur-xl rounded-2xl p-5 border border-gray-200 dark:border-white/10 transition-all duration-300 hover:scale-[1.02] hover:shadow-xl hover:shadow-blue-500/10">
        <div className="flex items-start justify-between mb-3">
          <div className="flex items-center gap-3">
            <div className={`w-10 h-10 bg-gradient-to-br ${typeConfig.color} rounded-xl flex items-center justify-center shadow-lg group-hover:scale-105 transition-transform duration-200`}>
              <TypeIcon className="w-5 h-5 text-white" />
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
          <div className="flex items-center gap-2">
            {game.completed && (
              <div className="flex items-center gap-1.5 px-3 py-1.5 bg-green-100 dark:bg-green-500/20 rounded-full">
                <CheckCircle2 className="w-4 h-4 text-green-600 dark:text-green-400" />
                <span className="text-xs font-medium text-green-700 dark:text-green-300">Done</span>
              </div>
            )}
            <DeleteButton gameId={game.id} completed={game.completed} createdById={game.createdById} userId={userId} />
          </div>
        </div>

        <p className="text-sm text-gray-500 dark:text-blue-300/60 flex items-center gap-1.5 mb-3">
          <Calendar className="w-3.5 h-3.5" />
          {format(game.date)}
        </p>

        <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-blue-300/60 mb-4">
          <Users className="w-4 h-4" />
          <span>{game.players.length} players</span>
          <span className="text-gray-400 dark:text-blue-500/30">•</span>
          <span>{game.rounds.length} rounds</span>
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
          <ChevronRight className="w-5 h-5 text-gray-400 dark:text-blue-500/50 group-hover:text-blue-500 group-hover:translate-x-1 transition-all duration-200" />
        </div>
      </div>
    </Link>
  )
}
