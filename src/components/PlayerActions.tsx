"use client"

import { useRouter } from "next/navigation"
import { Trash2, Edit2 } from "lucide-react"

export default function PlayerActions({ playerId }: { playerId: string }) {
  const router = useRouter()

  const handleDelete = async () => {
    if (!confirm("Delete this player?")) return
    await fetch(`/api/players/${playerId}`, { method: "DELETE" })
    router.refresh()
  }

  return (
    <button
      onClick={handleDelete}
      className="p-2 hover:bg-red-500/20 rounded-lg transition-colors text-red-400"
      title="Delete player"
    >
      <Trash2 className="w-5 h-5" />
    </button>
  )
}
