"use client"

import { useRouter } from "next/navigation"
import { Trash2 } from "lucide-react"

export default function DeletePlayerButton({ playerId, playerName }: { playerId: string; playerName: string }) {
  const router = useRouter()

  const handleDelete = async () => {
    if (!confirm(`Delete ${playerName}?`)) return
    await fetch(`/api/players/${playerId}`, { method: "DELETE" })
    router.refresh()
  }

  return (
    <button
      onClick={handleDelete}
      className="p-2 bg-red-50 dark:bg-red-500/20 hover:bg-red-100 dark:hover:bg-red-500/40 text-red-500 dark:text-red-400 rounded-lg transition-all duration-200 opacity-0 group-hover:opacity-100"
      title="Delete player"
    >
      <Trash2 className="w-4 h-4" />
    </button>
  )
}
