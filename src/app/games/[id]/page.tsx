"use client"

import { useEffect, useState } from "react"
import { notFound } from "next/navigation"
import GamePlay from "@/components/GamePlay"
import LeastCountPlay from "@/components/LeastCountPlay"

interface GameProps {
  params: Promise<{ id: string }>
}

export default function GamePage({ params }: GameProps) {
  const [game, setGame] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [gameType, setGameType] = useState<string>("trump")

  useEffect(() => {
    const loadGame = async () => {
      const { id } = await params

      if (id.startsWith("guest-")) {
        const games = JSON.parse(localStorage.getItem("guest-games") || "[]")
        const guestGame = games.find((g: any) => g.id === id)
        if (guestGame) {
          setGame(guestGame)
          setGameType(guestGame.gameType || "trump")
        }
        setLoading(false)
        return
      }

      try {
        const res = await fetch(`/api/games/${id}`)
        if (!res.ok) {
          notFound()
          return
        }
        const data = await res.json()
        setGame(data)
        setGameType(data.gameType || "trump")
      } catch (err) {
        notFound()
      } finally {
        setLoading(false)
      }
    }

    loadGame()
  }, [params])

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="animate-spin w-10 h-10 border-4 border-blue-400 border-t-transparent rounded-full" />
      </div>
    )
  }

  if (!game) {
    notFound()
  }

  const isGuest = game.id.startsWith("guest-")

  if (gameType === "least-count") {
    return <LeastCountPlay game={game} gameType={gameType} isGuest={isGuest} />
  }

  return <GamePlay game={game} isGuest={isGuest} />
}