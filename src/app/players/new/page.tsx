"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { ArrowLeft, UserPlus, Sparkles } from "lucide-react"

export default function NewPlayerPage() {
  const router = useRouter()
  const [name, setName] = useState("")
  const [bulkNames, setBulkNames] = useState("")
  const [showBulk, setShowBulk] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState("")

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim()) {
      setError("Name is required")
      return
    }

    setIsSubmitting(true)
    setError("")

    try {
      const res = await fetch("/api/players", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: name.trim() }),
      })

      if (!res.ok) throw new Error("Failed to create player")
      router.push("/players")
    } catch (err) {
      setError("Failed to create player")
      setIsSubmitting(false)
    }
  }

  const handleBulkSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const names = bulkNames.split("\n").map((n) => n.trim()).filter((n) => n)
    if (names.length === 0) {
      setError("At least one name is required")
      return
    }

    setIsSubmitting(true)
    setError("")

    try {
      const res = await fetch("/api/players", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ names }),
      })

      if (!res.ok) throw new Error("Failed to create players")
      router.push("/players")
    } catch (err) {
      setError("Failed to create players")
      setIsSubmitting(false)
    }
  }

  return (
    <div className="max-w-xl mx-auto space-y-8">
      <div className="flex items-center gap-4">
        <Link
          href="/players"
          className="p-2.5 bg-gray-100 dark:bg-white/10 hover:bg-gray-200 dark:hover:bg-white/20 rounded-xl transition-all duration-200 text-gray-700 dark:text-white"
        >
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Add Player</h1>
          <p className="text-gray-500 dark:text-blue-300/70 text-sm mt-1">Add new players to the game</p>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-800 backdrop-blur-xl rounded-3xl p-8 border border-gray-200 dark:border-white/10 space-y-6">
        <div className="flex gap-3">
          <button
            onClick={() => setShowBulk(false)}
            className={`flex-1 py-3 rounded-xl font-medium transition-all duration-200 ${
              !showBulk
                ? "bg-blue-500 text-white shadow-lg shadow-blue-500/25"
                : "bg-gray-100 dark:bg-white/10 text-gray-700 dark:text-blue-200 hover:bg-gray-200 dark:hover:bg-white/20"
            }`}
          >
            Single
          </button>
          <button
            onClick={() => setShowBulk(true)}
            className={`flex-1 py-3 rounded-xl font-medium transition-all duration-200 flex items-center justify-center gap-2 ${
              showBulk
                ? "bg-purple-500 text-white shadow-lg shadow-purple-500/25"
                : "bg-gray-100 dark:bg-white/10 text-gray-700 dark:text-blue-200 hover:bg-gray-200 dark:hover:bg-white/20"
            }`}
          >
            <Sparkles className="w-4 h-4" />
            Bulk
          </button>
        </div>

        {!showBulk ? (
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-blue-200/90 mb-2">
                Player Name
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Enter player name"
                className="w-full px-5 py-4 bg-gray-50 dark:bg-white/10 border border-gray-200 dark:border-white/20 rounded-2xl text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-400/50 focus:border-blue-400/50 transition-all duration-200 text-lg"
                autoFocus
              />
            </div>

            {error && (
              <div className="bg-red-50 dark:bg-red-500/20 border border-red-300 dark:border-red-400/30 rounded-xl p-4 text-red-700 dark:text-red-200 text-sm">
                {error}
              </div>
            )}

            <div className="flex gap-3">
              <Link
                href="/players"
                className="flex-1 py-4 border border-gray-200 dark:border-white/20 text-gray-700 dark:text-blue-200 rounded-2xl transition-all duration-200 text-center hover:bg-gray-50 dark:hover:bg-white/10"
              >
                Cancel
              </Link>
              <button
                type="submit"
                disabled={isSubmitting}
                className="flex-1 py-4 bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-400 hover:to-blue-500 disabled:from-gray-400 disabled:to-gray-500 text-white rounded-2xl transition-all duration-200 font-semibold shadow-lg shadow-blue-500/25 flex items-center justify-center gap-2"
              >
                {isSubmitting ? (
                  <>
                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Adding...
                  </>
                ) : (
                  <>
                    <UserPlus className="w-5 h-5" />
                    Add Player
                  </>
                )}
              </button>
            </div>
          </form>
        ) : (
          <form onSubmit={handleBulkSubmit} className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-purple-200/90 mb-2">
                Player Names (one per line)
              </label>
              <textarea
                value={bulkNames}
                onChange={(e) => setBulkNames(e.target.value)}
                placeholder="John&#10;Jane&#10;Bob&#10;Alice"
                rows={6}
                className="w-full px-5 py-4 bg-gray-50 dark:bg-white/10 border border-gray-200 dark:border-purple-400/30 rounded-2xl text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-400/50 transition-all duration-200 resize-none"
              />
              <p className="text-xs text-gray-500 dark:text-purple-300/60 mt-2">
                Add multiple players at once, one name per line
              </p>
            </div>

            {error && (
              <div className="bg-red-50 dark:bg-red-500/20 border border-red-300 dark:border-red-400/30 rounded-xl p-4 text-red-700 dark:text-red-200 text-sm">
                {error}
              </div>
            )}

            <div className="flex gap-3">
              <Link
                href="/players"
                className="flex-1 py-4 border border-gray-200 dark:border-white/20 text-gray-700 dark:text-blue-200 rounded-2xl transition-all duration-200 text-center hover:bg-gray-50 dark:hover:bg-white/10"
              >
                Cancel
              </Link>
              <button
                type="submit"
                disabled={isSubmitting}
                className="flex-1 py-4 bg-gradient-to-r from-purple-500 to-purple-600 hover:from-purple-400 hover:to-purple-500 disabled:from-gray-400 disabled:to-gray-500 text-white rounded-2xl transition-all duration-200 font-semibold shadow-lg shadow-purple-500/25 flex items-center justify-center gap-2"
              >
                {isSubmitting ? (
                  <>
                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Adding...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-5 h-5" />
                    Add All
                  </>
                )}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  )
}
