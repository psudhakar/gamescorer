"use client"

import Link from "next/link"
import { ArrowLeft, Sparkles, ArrowRight } from "lucide-react"

const games = [
  {
    id: "trump",
    name: "Trump Card Game",
    description: "12 rounds, Trump suit rotation, predict and win sets",
    icon: "🃏",
    color: "from-blue-500 to-blue-600",
  },
  {
    id: "least-count",
    name: "Least Count",
    description: "Customizable rounds, lowest total score wins",
    icon: "🎯",
    color: "from-green-500 to-green-600",
  },
]

export default function NewGamePage() {
  return (
    <div className="max-w-2xl mx-auto space-y-8">
      <div className="flex items-center gap-4">
        <Link
          href="/"
          className="p-2.5 bg-gray-100 dark:bg-white/10 hover:bg-gray-200 dark:hover:bg-white/20 rounded-xl transition-all duration-200 text-gray-700 dark:text-white"
        >
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">New Game</h1>
          <p className="text-gray-500 dark:text-blue-300/70 text-sm">Select a game type to play</p>
        </div>
      </div>

      <div className="space-y-4">
        {games.map((game) => (
          <Link key={game.id} href={`/games/new/${game.id}`}>
            <div className="group bg-white dark:bg-slate-800 backdrop-blur-xl rounded-2xl p-6 border border-gray-200 dark:border-white/10 hover:scale-[1.01] transition-all duration-300 cursor-pointer">
              <div className="flex items-center gap-5">
                <div className={`w-16 h-16 bg-gradient-to-br ${game.color} rounded-2xl flex items-center justify-center text-3xl shadow-lg group-hover:scale-105 transition-transform duration-200`}>
                  {game.icon}
                </div>
                <div className="flex-1">
                  <h3 className="text-xl font-bold text-gray-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-300 transition-colors">
                    {game.name}
                  </h3>
                  <p className="text-gray-500 dark:text-blue-300/60 text-sm mt-1">{game.description}</p>
                </div>
                <ArrowRight className="w-6 h-6 text-gray-400 dark:text-blue-500/50 group-hover:text-blue-500 group-hover:translate-x-2 transition-all duration-200" />
              </div>
            </div>
          </Link>
        ))}
      </div>

      <div className="text-center pt-8">
        <p className="text-gray-400 dark:text-blue-400/50 text-sm">
          More games coming soon...
        </p>
      </div>
    </div>
  )
}
