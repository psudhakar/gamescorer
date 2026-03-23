"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Trash2 } from "lucide-react"

interface DeleteButtonProps {
  gameId: string
  completed?: boolean
  createdById?: string | null
  userId?: string
}

export default function DeleteButton({ gameId, completed, createdById, userId }: DeleteButtonProps) {
  const [isDeleting, setIsDeleting] = useState(false)
  const router = useRouter()

  const canDelete = !completed && userId && (!createdById || createdById === userId)

  if (!canDelete) {
    console.log("DeleteButton hidden:", { completed, userId, createdById, canDelete })
    return null
  }

  const handleDelete = async () => {
    if (!confirm("Delete this game? This cannot be undone.")) return
    
    setIsDeleting(true)
    try {
      const res = await fetch(`/api/games/${gameId}`, { method: "DELETE" })
      if (res.ok) {
        router.refresh()
      } else {
        const data = await res.json()
        alert(data.error || "Failed to delete")
      }
    } catch {
      alert("Failed to delete game")
    } finally {
      setIsDeleting(false)
    }
  }

  return (
    <button
      onClick={(e) => {
        e.preventDefault()
        e.stopPropagation()
        handleDelete()
      }}
      disabled={isDeleting}
      className="p-2 rounded-lg bg-red-100 dark:bg-red-500/20 text-red-600 dark:text-red-400 hover:bg-red-200 dark:hover:bg-red-500/30 transition-colors disabled:opacity-50"
      title="Delete game"
    >
      <Trash2 className="w-4 h-4" />
    </button>
  )
}
