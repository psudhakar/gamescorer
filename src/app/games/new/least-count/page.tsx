"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { authClient } from "@/lib/auth-client"
import { Plus, Users, X, UserPlus, Sparkles, ArrowLeft, Layers, AlertTriangle } from "lucide-react"
import Link from "next/link"
import { Player } from "@/components/PlayerSelect"

const ROUND_OPTIONS = [5, 10, 15, 20]

export default function NewLeastCountGamePage() {
  const router = useRouter()
  const { data: session, isPending } = authClient.useSession()
  const [gameName, setGameName] = useState("")
  const [totalRounds, setTotalRounds] = useState(10)
  const [selectedPlayers, setSelectedPlayers] = useState<Player[]>([])
  const [availablePlayers, setAvailablePlayers] = useState<Player[]>([])
  const [newPlayerName, setNewPlayerName] = useState("")
  const [bulkPlayers, setBulkPlayers] = useState("")
  const [showBulkInput, setShowBulkInput] = useState(false)
  const [isCreating, setIsCreating] = useState(false)
  const [error, setError] = useState("")
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    fetch("/api/players")
      .then((res) => res.json())
      .then((data) => {
        setAvailablePlayers(data)
        setIsLoading(false)
      })
      .catch(() => setIsLoading(false))
  }, [])

  const handleAddPlayer = async () => {
    if (!newPlayerName.trim()) return

    try {
      const res = await fetch("/api/players", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: newPlayerName.trim() }),
      })
      const player = await res.json()
      setAvailablePlayers((prev) => [...prev, player])
      setSelectedPlayers((prev) => [...prev, player])
      setNewPlayerName("")
    } catch (err) {
      console.error(err)
    }
  }

  const handleBulkAddPlayers = async () => {
    const names = bulkPlayers.split("\n").map((n) => n.trim()).filter((n) => n)
    if (names.length === 0) return

    setIsLoading(true)
    try {
      const res = await fetch("/api/players", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ names }),
      })
      const newPlayers = await res.json()
      const players = Array.isArray(newPlayers) ? newPlayers : [newPlayers]
      setAvailablePlayers((prev) => [...prev, ...players.filter((np: Player) => !prev.find((p) => p.id === np.id))])
      setSelectedPlayers((prev) => [...prev, ...players.filter((np: Player) => !prev.find((p) => p.id === np.id))])
      setBulkPlayers("")
      setShowBulkInput(false)
    } catch (err) {
      console.error(err)
    } finally {
      setIsLoading(false)
    }
  }

  const togglePlayer = (player: Player) => {
    setSelectedPlayers((prev) => {
      const exists = prev.find((p) => p.id === player.id)
      if (exists) {
        return prev.filter((p) => p.id !== player.id)
      }
      if (prev.length >= 10) {
        setError("Maximum 10 players allowed")
        return prev
      }
      setError("")
      return [...prev, player]
    })
  }

  const handleCreateGame = async () => {
    if (!gameName.trim()) {
      setError("Please enter a game name")
      return
    }
    if (selectedPlayers.length < 2) {
      setError("Need at least 2 players")
      return
    }

    setIsCreating(true)
    setError("")

    const isGuest = !session
    if (isGuest) {
      const guestGame = {
        id: `guest-${Date.now()}`,
        name: gameName,
        gameType: "least-count",
        totalRounds,
        date: new Date().toISOString(),
        createdById: null,
        completed: false,
        players: selectedPlayers.map((p) => ({
          id: p.id,
          player: p,
          totalScore: 0,
        })),
        rounds: [],
        groups: [],
      }
      const existingGames = JSON.parse(localStorage.getItem("guest-games") || "[]")
      existingGames.push(guestGame)
      localStorage.setItem("guest-games", JSON.stringify(existingGames))
      router.push(`/games/${guestGame.id}`)
      return
    }

    try {
      const res = await fetch("/api/games", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: gameName,
          playerIds: selectedPlayers.map((p) => p.id),
          totalRounds,
          gameType: "least-count",
        }),
      })

      if (!res.ok) throw new Error("Failed to create game")
      const game = await res.json()
      router.push(`/games/${game.id}`)
    } catch (err) {
      setError("Failed to create game")
      setIsCreating(false)
    }
  }

  if (isPending) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="animate-spin w-10 h-10 border-4 border-green-400 border-t-transparent rounded-full" />
      </div>
    )
  }

  return (
    <div className="max-w-3xl mx-auto space-y-8">
      <div className="flex items-center gap-4">
        <Link
          href="/games/new"
          className="p-2.5 bg-gray-100 dark:bg-white/10 hover:bg-gray-200 dark:hover:bg-white/20 rounded-xl transition-all duration-200 text-gray-700 dark:text-white"
        >
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-green-400 to-green-600 rounded-xl flex items-center justify-center shadow-lg shadow-green-500/30">
            <span className="text-xl">🎯</span>
          </div>
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Least Count Game</h1>
            <p className="text-gray-500 dark:text-green-300/70 text-sm mt-1">Set up a new game session</p>
          </div>
        </div>
      </div>

      {!session && (
        <div className="bg-gray-100 dark:bg-slate-700/50 border border-gray-300 dark:border-slate-600 rounded-2xl p-5">
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-blue-600 dark:text-blue-400 flex-shrink-0 mt-0.5" />
            <div className="flex-1">
              <p className="text-gray-800 dark:text-gray-100 text-sm font-medium mb-1">
                Guest Mode - Your games will not be saved
              </p>
              <p className="text-gray-600 dark:text-gray-300 text-xs">
                You are playing as a guest. Your game data will be lost when you close this browser. 
                <Link href="/sign-in" className="underline ml-1">Sign in</Link> to save your games.
              </p>
            </div>
          </div>
        </div>
      )}

      <div className="bg-white dark:bg-slate-800 backdrop-blur-xl rounded-3xl p-8 shadow-xl border border-gray-200 dark:border-white/10">
        <div className="space-y-8">
          <div className="space-y-3">
            <label className="block text-sm font-medium text-gray-700 dark:text-green-200/90">
              Game Name
            </label>
            <input
              type="text"
              value={gameName}
              onChange={(e) => setGameName(e.target.value)}
              placeholder="Weekend Tournament"
              className="w-full px-5 py-4 bg-gray-50 dark:bg-white/10 border border-gray-200 dark:border-white/20 rounded-2xl text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-green-400/50 focus:border-green-400/50 transition-all duration-200 text-lg"
            />
          </div>

          <div className="space-y-3">
            <label className="block text-sm font-medium text-gray-700 dark:text-green-200/90 flex items-center gap-2">
              <Layers className="w-4 h-4" />
              Number of Rounds
            </label>
            <div className="grid grid-cols-4 gap-3">
              {ROUND_OPTIONS.map((rounds) => (
                <button
                  key={rounds}
                  onClick={() => setTotalRounds(rounds)}
                  className={`py-3 px-4 rounded-xl font-semibold transition-all duration-200 ${
                    totalRounds === rounds
                      ? "bg-green-500 text-white shadow-lg shadow-green-500/30"
                      : "bg-gray-100 dark:bg-white/10 text-gray-700 dark:text-green-200 hover:bg-gray-200 dark:hover:bg-white/20"
                  }`}
                >
                  {rounds}
                </button>
              ))}
            </div>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">
              Play {totalRounds} rounds - lowest total score wins!
            </p>
          </div>

          <div className="h-px bg-gradient-to-r from-transparent via-gray-300 dark:via-white/20 to-transparent" />

          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <label className="text-lg font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                <Users className="w-5 h-5 text-green-500 dark:text-green-400" />
                Players ({selectedPlayers.length}/10)
              </label>
              <div className="flex gap-2">
                <button
                  onClick={() => setShowBulkInput(!showBulkInput)}
                  className={`px-4 py-2 rounded-xl text-sm font-medium transition-all duration-200 flex items-center gap-2 ${
                    showBulkInput
                      ? "bg-purple-500 text-white"
                      : "bg-gray-100 dark:bg-white/10 text-gray-700 dark:text-green-200 hover:bg-gray-200 dark:hover:bg-white/20"
                  }`}
                >
                  <Sparkles className="w-4 h-4" />
                  Bulk Add
                </button>
              </div>
            </div>

            {showBulkInput && (
              <div className="bg-purple-50 dark:bg-purple-500/20 border border-purple-200 dark:border-purple-400/30 rounded-2xl p-5 space-y-4 animate-in fade-in slide-in-from-top-2 duration-300">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-purple-200 mb-2">
                    Enter player names (one per line)
                  </label>
                  <textarea
                    value={bulkPlayers}
                    onChange={(e) => setBulkPlayers(e.target.value)}
                    placeholder="John&#10;Jane&#10;Bob&#10;Alice"
                    rows={5}
                    className="w-full px-4 py-3 bg-white dark:bg-white/10 border border-purple-300 dark:border-purple-400/30 rounded-xl text-gray-900 dark:text-white placeholder-purple-400/40 focus:outline-none focus:ring-2 focus:ring-purple-400/50 transition-all duration-200 resize-none"
                  />
                </div>
                <div className="flex gap-3">
                  <button
                    onClick={() => setShowBulkInput(false)}
                    className="px-4 py-2 bg-gray-100 dark:bg-white/10 text-gray-700 dark:text-green-200 rounded-xl hover:bg-gray-200 dark:hover:bg-white/20 transition-all duration-200"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleBulkAddPlayers}
                    disabled={isLoading || !bulkPlayers.trim()}
                    className="px-6 py-2 bg-purple-500 hover:bg-purple-400 disabled:bg-purple-300 dark:disabled:bg-purple-800 text-white rounded-xl transition-all duration-200 flex items-center gap-2"
                  >
                    <UserPlus className="w-4 h-4" />
                    Add All
                  </button>
                </div>
              </div>
            )}

            <div className="flex gap-3">
              <input
                type="text"
                value={newPlayerName}
                onChange={(e) => setNewPlayerName(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleAddPlayer()}
                placeholder="Add single player..."
                className="flex-1 px-5 py-3.5 bg-gray-50 dark:bg-white/10 border border-gray-200 dark:border-white/20 rounded-xl text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-green-400/50 transition-all duration-200"
              />
              <button
                onClick={handleAddPlayer}
                className="px-5 py-3.5 bg-green-500 hover:bg-green-400 text-white rounded-xl transition-all duration-200 flex items-center gap-2 font-medium shadow-lg shadow-green-500/25"
              >
                <UserPlus className="w-5 h-5" />
                <span className="hidden sm:inline">Add</span>
              </button>
            </div>

            {isLoading ? (
              <div className="flex items-center justify-center py-8">
                <div className="animate-spin w-8 h-8 border-3 border-green-400 border-t-transparent rounded-full" />
              </div>
            ) : availablePlayers.length > 0 ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                {availablePlayers.map((player) => {
                  const isSelected = selectedPlayers.find((p) => p.id === player.id)
                  return (
                    <button
                      key={player.id}
                      onClick={() => togglePlayer(player)}
                      className={`group p-4 rounded-2xl text-left transition-all duration-200 relative overflow-hidden ${
                        isSelected
                          ? "bg-gradient-to-br from-green-500 to-green-600 text-white shadow-lg shadow-green-500/30 scale-[1.02]"
                          : "bg-gray-100 dark:bg-white/10 text-gray-700 dark:text-green-200 hover:bg-gray-200 dark:hover:bg-white/15 hover:scale-[1.01]"
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold text-lg ${
                            isSelected
                              ? "bg-white/20 text-white"
                              : "bg-gray-200 dark:bg-green-500/20 text-gray-600 dark:text-green-400 group-hover:bg-gray-300 dark:group-hover:bg-green-500/30"
                          }`}>
                            {player.name.charAt(0).toUpperCase()}
                          </div>
                          <span className="font-medium truncate">{player.name}</span>
                        </div>
                        {isSelected && (
                          <div className="w-6 h-6 bg-white/30 rounded-full flex items-center justify-center">
                            <X className="w-4 h-4" />
                          </div>
                        )}
                      </div>
                    </button>
                  )
                })}
              </div>
            ) : (
              <div className="text-center py-10 text-gray-500 dark:text-green-300/60">
                <Users className="w-12 h-12 mx-auto mb-3 opacity-50" />
                <p>No players yet. Add some above!</p>
              </div>
            )}
          </div>

          {error && (
            <div className="bg-red-50 dark:bg-red-500/20 border border-red-300 dark:border-red-400/30 rounded-xl p-4 text-red-700 dark:text-red-200 text-sm">
              {error}
            </div>
          )}

          <div className="bg-green-50 dark:bg-green-500/10 border border-green-200 dark:border-green-400/30 rounded-xl p-4">
            <p className="text-sm text-green-700 dark:text-green-300">
              <strong>How it works:</strong> After creating the game, you can create teams. Once teams are set (or skip for individual play), start scoring! The player/team with the <strong>lowest total score</strong> wins.
            </p>
          </div>

          <button
            onClick={handleCreateGame}
            disabled={isCreating || selectedPlayers.length < 2}
            className="w-full py-4 bg-gradient-to-r from-green-500 to-green-600 hover:from-green-400 hover:to-green-500 disabled:from-gray-400 disabled:to-gray-500 disabled:cursor-not-allowed text-white rounded-2xl transition-all duration-300 font-semibold text-lg shadow-xl shadow-green-500/25 flex items-center justify-center gap-3"
          >
            {isCreating ? (
              <>
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                Creating...
              </>
            ) : (
              <>
                <Sparkles className="w-5 h-5" />
                Create Game with {selectedPlayers.length} Players ({totalRounds} rounds)
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  )
}
