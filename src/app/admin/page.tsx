"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { authClient } from "@/lib/auth-client"
import { Shield, Users, Trash2, Mail, AlertTriangle, Check, Loader2, X } from "lucide-react"
import { useTheme } from "@/components/ThemeProvider"

type User = {
  id: string
  name: string | null
  email: string | null
  image: string | null
  isAdmin: boolean
  createdAt: string
  players: { id: string; name: string }[]
}

type Game = {
  id: string
  name: string
  gameType: string
  date: string
  completed: boolean
  players: { player: { name: string } }[]
  _count: { rounds: number }
}

export default function AdminPage() {
  const router = useRouter()
  const { data: session, isPending } = authClient.useSession()
  const { theme } = useTheme()
  const [users, setUsers] = useState<User[]>([])
  const [games, setGames] = useState<Game[]>([])
  const [activeTab, setActiveTab] = useState<"users" | "games" | "email">("users")
  const [loading, setLoading] = useState(true)
  const [deleting, setDeleting] = useState<string | null>(null)
  const [emailSubject, setEmailSubject] = useState("")
  const [emailMessage, setEmailMessage] = useState("")
  const [sendingEmail, setSendingEmail] = useState(false)
  const [emailStatus, setEmailStatus] = useState<{ type: "success" | "error"; message: string } | null>(null)

  useEffect(() => {
    if (!isPending && !session) {
      router.push("/sign-in")
    }
  }, [session, isPending, router])

  useEffect(() => {
    const userEmail = session?.user?.email
    const isAdminEmail = userEmail === "sudhakar.parsi123@gmail.com" || userEmail === "sudhakarparsi123@gmail.com"
    
    if (isAdminEmail) {
      fetchData()
    } else if (session?.user?.email) {
      checkAdmin()
    }
  }, [session])

  const checkAdmin = async () => {
    try {
      const res = await fetch("/api/admin/users")
      if (!res.ok) {
        router.push("/")
      } else {
        fetchData()
      }
    } catch {
      router.push("/")
    }
  }

  const fetchData = async () => {
    setLoading(true)
    try {
      const [usersRes, gamesRes] = await Promise.all([
        fetch("/api/admin/users"),
        fetch("/api/admin/games"),
      ])
      if (usersRes.ok) {
        const usersData = await usersRes.json()
        const userEmail = session?.user?.email
        const isAdminEmail = userEmail === "sudhakar.parsi123@gmail.com" || userEmail === "sudhakarparsi123@gmail.com"
        
        if (isAdminEmail) {
          setUsers(usersData)
        } else {
          router.push("/")
          return
        }
      }
      if (gamesRes.ok) {
        setGames(await gamesRes.json())
      }
    } catch (error) {
      console.error("Failed to fetch data:", error)
    }
    setLoading(false)
  }

  const toggleAdmin = async (userId: string, currentStatus: boolean) => {
    if (userId === session?.user?.id) return
    
    const res = await fetch("/api/admin/users", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId, isAdmin: !currentStatus }),
    })
    
    if (res.ok) {
      setUsers(users.map(u => 
        u.id === userId ? { ...u, isAdmin: !currentStatus } : u
      ))
    }
  }

  const deleteUser = async (userId: string) => {
    if (!confirm("Are you sure you want to delete this user? This will also delete all their data. This action cannot be undone.")) return
    
    const res = await fetch(`/api/admin/users?id=${userId}`, { method: "DELETE" })
    
    if (res.ok) {
      setUsers(users.filter(u => u.id !== userId))
    } else {
      const data = await res.json()
      alert(data.error || "Failed to delete user")
    }
  }

  const deleteGame = async (gameId: string) => {
    if (!confirm("Are you sure you want to delete this game? This action cannot be undone.")) return
    
    setDeleting(gameId)
    const res = await fetch(`/api/admin/games?id=${gameId}`, { method: "DELETE" })
    
    if (res.ok) {
      setGames(games.filter(g => g.id !== gameId))
    }
    setDeleting(null)
  }

  const sendEmailToAll = async () => {
    if (!emailSubject.trim() || !emailMessage.trim()) {
      setEmailStatus({ type: "error", message: "Subject and message are required" })
      return
    }

    setSendingEmail(true)
    setEmailStatus(null)

    const res = await fetch("/api/admin/email", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ subject: emailSubject, message: emailMessage }),
    })

    const data = await res.json()
    
    if (res.ok) {
      setEmailStatus({ type: "success", message: `Email sent to ${data.sentTo} users!` })
      setEmailSubject("")
      setEmailMessage("")
    } else {
      setEmailStatus({ type: "error", message: data.error || "Failed to send email" })
    }
    setSendingEmail(false)
  }

  if (isPending || loading) {
    return (
      <div className="min-h-[calc(100vh-200px)] flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-blue-500" />
      </div>
    )
  }

  const isAdminEmail = session?.user?.email === "sudhakar.parsi123@gmail.com" || session?.user?.email === "sudhakarparsi123@gmail.com"

  return (
    <div className="space-y-6 min-h-[calc(100vh-200px)]">
      <div className="flex items-center gap-3">
        <div className="w-12 h-12 bg-gradient-to-br from-red-500 to-orange-500 rounded-xl flex items-center justify-center shadow-lg shadow-red-500/30">
          <Shield className="w-6 h-6 text-white" />
        </div>
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Admin Panel</h1>
          <p className="text-gray-600 dark:text-blue-300/70">Manage users, games, and communications</p>
        </div>
      </div>

      <div className="flex gap-2 border-b border-gray-200 dark:border-blue-800/50">
        <button
          onClick={() => setActiveTab("users")}
          className={`flex items-center gap-2 px-4 py-3 font-medium transition-all border-b-2 ${
            activeTab === "users"
              ? "border-blue-500 text-blue-600 dark:text-blue-300"
              : "border-transparent text-gray-600 dark:text-blue-200/80 hover:text-gray-900 dark:hover:text-white"
          }`}
        >
          <Users className="w-4 h-4" />
          Users ({users.length})
        </button>
        <button
          onClick={() => setActiveTab("games")}
          className={`flex items-center gap-2 px-4 py-3 font-medium transition-all border-b-2 ${
            activeTab === "games"
              ? "border-blue-500 text-blue-600 dark:text-blue-300"
              : "border-transparent text-gray-600 dark:text-blue-200/80 hover:text-gray-900 dark:hover:text-white"
          }`}
        >
          <Trash2 className="w-4 h-4" />
          Delete Games ({games.length})
        </button>
        <button
          onClick={() => setActiveTab("email")}
          className={`flex items-center gap-2 px-4 py-3 font-medium transition-all border-b-2 ${
            activeTab === "email"
              ? "border-blue-500 text-blue-600 dark:text-blue-300"
              : "border-transparent text-gray-600 dark:text-blue-200/80 hover:text-gray-900 dark:hover:text-white"
          }`}
        >
          <Mail className="w-4 h-4" />
          Send Email
        </button>
      </div>

      {activeTab === "users" && (
        <div className="bg-white dark:bg-slate-800 rounded-2xl border border-gray-200 dark:border-white/10 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 dark:bg-slate-700/50">
                <tr>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-gray-900 dark:text-white">User</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-gray-900 dark:text-white">Email</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-gray-900 dark:text-white">Players</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-gray-900 dark:text-white">Joined</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-gray-900 dark:text-white">Admin</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-gray-900 dark:text-white">Delete</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 dark:divide-white/10">
                {users.map((user) => (
                  <tr key={user.id} className="hover:bg-gray-50 dark:hover:bg-white/5">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        {user.image ? (
                          <img src={user.image} alt={user.name || ""} className="w-8 h-8 rounded-full" />
                        ) : (
                          <div className="w-8 h-8 bg-gradient-to-br from-blue-400 to-blue-600 rounded-full flex items-center justify-center text-white text-sm font-medium">
                            {user.name?.charAt(0).toUpperCase() || "?"}
                          </div>
                        )}
                        <span className="font-medium text-gray-900 dark:text-white">{user.name || "N/A"}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-gray-600 dark:text-blue-200/80">{user.email || "N/A"}</td>
                    <td className="px-4 py-3 text-gray-600 dark:text-blue-200/80">
                      {user.players?.length > 0 ? user.players.map(p => p.name).join(", ") : "None"}
                    </td>
                    <td className="px-4 py-3 text-gray-600 dark:text-blue-200/80">
                      {new Date(user.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-4 py-3">
                      <button
                        onClick={() => toggleAdmin(user.id, user.isAdmin)}
                        disabled={user.email === "sudhakar.parsi123@gmail.com" || user.email === "sudhakarparsi123@gmail.com" || user.id === session?.user?.id}
                        className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
                          user.isAdmin
                            ? "bg-red-100 dark:bg-red-500/20 text-red-600 dark:text-red-400"
                            : "bg-gray-100 dark:bg-white/10 text-gray-600 dark:text-blue-200/80"
                        } ${(user.email === "sudhakar.parsi123@gmail.com" || user.email === "sudhakarparsi123@gmail.com" || user.id === session?.user?.id) ? "opacity-50 cursor-not-allowed" : "hover:opacity-80"}`}
                      >
                        {user.isAdmin ? "Admin" : "User"}
                      </button>
                    </td>
                    <td className="px-4 py-3">
                      <button
                        onClick={() => deleteUser(user.id)}
                        disabled={user.email === "sudhakar.parsi123@gmail.com" || user.email === "sudhakarparsi123@gmail.com" || user.id === session?.user?.id}
                        className="p-2 bg-red-100 dark:bg-red-500/20 hover:bg-red-200 dark:hover:bg-red-500/30 text-red-600 dark:text-red-400 rounded-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                        title="Delete user"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === "games" && (
        <div className="bg-white dark:bg-slate-800 rounded-2xl border border-gray-200 dark:border-white/10 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 dark:bg-slate-700/50">
                <tr>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-gray-900 dark:text-white">Game</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-gray-900 dark:text-white">Type</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-gray-900 dark:text-white">Date</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-gray-900 dark:text-white">Players</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-gray-900 dark:text-white">Rounds</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-gray-900 dark:text-white">Status</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-gray-900 dark:text-white">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 dark:divide-white/10">
                {games.map((game) => (
                  <tr key={game.id} className="hover:bg-gray-50 dark:hover:bg-white/5">
                    <td className="px-4 py-3 font-medium text-gray-900 dark:text-white">{game.name}</td>
                    <td className="px-4 py-3 text-gray-600 dark:text-blue-200/80 capitalize">{game.gameType}</td>
                    <td className="px-4 py-3 text-gray-600 dark:text-blue-200/80">
                      {new Date(game.date).toLocaleDateString()}
                    </td>
                    <td className="px-4 py-3 text-gray-600 dark:text-blue-200/80">
                      {game.players.map(p => p.player.name).join(", ")}
                    </td>
                    <td className="px-4 py-3 text-gray-600 dark:text-blue-200/80">{game._count.rounds}</td>
                    <td className="px-4 py-3">
                      <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${
                        game.completed
                          ? "bg-green-100 dark:bg-green-500/20 text-green-600 dark:text-green-400"
                          : "bg-yellow-100 dark:bg-yellow-500/20 text-yellow-600 dark:text-yellow-400"
                      }`}>
                        {game.completed ? "Completed" : "In Progress"}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <button
                        onClick={() => deleteGame(game.id)}
                        disabled={deleting === game.id}
                        className="p-2 bg-red-100 dark:bg-red-500/20 hover:bg-red-200 dark:hover:bg-red-500/30 text-red-600 dark:text-red-400 rounded-lg transition-all disabled:opacity-50"
                      >
                        {deleting === game.id ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          <Trash2 className="w-4 h-4" />
                        )}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === "email" && (
        <div className="bg-white dark:bg-slate-800 rounded-2xl border border-gray-200 dark:border-white/10 p-6">
          <div className="flex items-center gap-3 mb-6">
            <AlertTriangle className="w-5 h-5 text-yellow-500" />
            <p className="text-sm text-gray-600 dark:text-blue-200/80">
              This email will be sent to all {users.filter(u => u.email).length} registered users with email addresses.
            </p>
          </div>

          {emailStatus && (
            <div className={`mb-6 p-4 rounded-xl flex items-center gap-3 ${
              emailStatus.type === "success"
                ? "bg-green-100 dark:bg-green-500/20 text-green-700 dark:text-green-400"
                : "bg-red-100 dark:bg-red-500/20 text-red-700 dark:text-red-400"
            }`}>
              {emailStatus.type === "success" ? <Check className="w-5 h-5" /> : <X className="w-5 h-5" />}
              {emailStatus.message}
            </div>
          )}

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-blue-100 mb-2">
                Subject
              </label>
              <input
                type="text"
                value={emailSubject}
                onChange={(e) => setEmailSubject(e.target.value)}
                placeholder="Enter email subject..."
                className="w-full px-4 py-3 bg-gray-50 dark:bg-white/10 border border-gray-200 dark:border-white/20 rounded-xl text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-blue-100 mb-2">
                Message
              </label>
              <textarea
                value={emailMessage}
                onChange={(e) => setEmailMessage(e.target.value)}
                placeholder="Enter your message..."
                rows={6}
                className="w-full px-4 py-3 bg-gray-50 dark:bg-white/10 border border-gray-200 dark:border-white/20 rounded-xl text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
              />
            </div>

            <button
              onClick={sendEmailToAll}
              disabled={sendingEmail}
              className="w-full px-6 py-3.5 bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-400 hover:to-blue-500 text-white font-semibold rounded-xl transition-all shadow-lg shadow-blue-500/25 disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {sendingEmail ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Sending...
                </>
              ) : (
                <>
                  <Mail className="w-5 h-5" />
                  Send Email to All Users
                </>
              )}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}