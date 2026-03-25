"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { Gamepad2, Users, History, Trophy, Menu, X, Home, Sun, Moon, Shield } from "lucide-react"
import { authClient } from "@/lib/auth-client"
import { useState } from "react"
import { useTheme } from "@/components/ThemeProvider"

export default function Header() {
  const pathname = usePathname()
  const { data: session, isPending } = authClient.useSession()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const { theme, toggleTheme } = useTheme()

  const isGameFlow = pathname?.startsWith("/games/")

  const navItems = [
    { href: "/", label: "Home", icon: Home },
    { href: "/players", label: "Players", icon: Users },
    { href: "/history", label: "History", icon: History },
    { href: "/leaderboard", label: "Leaderboard", icon: Trophy },
  ]

  const user = session?.user
  const userImage = user?.image || (session as any)?.session?.user?.image
  const userName = user?.name || (session as any)?.session?.user?.name
  const userEmail = user?.email || (session as any)?.session?.user?.email
  
  const isAdmin = userEmail === "sudhakar.parsi123@gmail.com" || userEmail === "sudhakarparsi123@gmail.com"

  const handleSignOut = async () => {
    await authClient.signOut()
    window.location.href = "/"
  }

  return (
    <header className="sticky top-0 z-50 bg-white dark:bg-slate-900 border-b border-gray-200 dark:border-blue-800/50 backdrop-blur-xl transition-colors duration-300">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16 lg:h-20">
          {isGameFlow ? (
            <Link href="/" className="flex items-center gap-3 group">
              <div className="w-10 h-10 lg:w-12 lg:h-12 bg-gradient-to-br from-blue-400 to-blue-600 rounded-xl flex items-center justify-center shadow-lg shadow-blue-500/30 group-hover:scale-105 transition-transform duration-200">
                <span className="text-xl lg:text-2xl">🃏</span>
              </div>
              <div>
                <span className="text-lg lg:text-xl font-bold text-gray-900 dark:text-white">Game Scorer</span>
                <span className="hidden sm:block text-xs text-gray-500 dark:text-blue-400/70">Score Tracker</span>
              </div>
            </Link>
          ) : (
            <Link href="/" className="flex items-center gap-3 group">
              <div className="w-10 h-10 lg:w-12 lg:h-12 bg-gradient-to-br from-amber-400 to-orange-500 rounded-xl flex items-center justify-center shadow-lg shadow-amber-500/30 group-hover:scale-105 transition-transform duration-200">
                <span className="text-xl lg:text-2xl">🏆</span>
              </div>
              <span className="text-lg lg:text-xl font-bold text-gray-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-300 transition-colors">Game Scorer</span>
            </Link>
          )}

          <nav className="hidden lg:flex items-center gap-1">
            {navItems.map((item) => {
              const Icon = item.icon
              const isActive = pathname === item.href
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-2 px-4 py-2.5 rounded-xl transition-all duration-200 font-semibold ${
                    isActive
                      ? "bg-blue-500/20 text-blue-600 dark:bg-blue-500/30 dark:text-blue-300 shadow-lg shadow-blue-500/10"
                      : "text-gray-600 dark:text-blue-200/80 hover:bg-gray-100 dark:hover:bg-white/10 hover:text-gray-900 dark:hover:text-white"
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {item.label}
                </Link>
              )
            })}
            {isAdmin && (
              <Link
                href="/admin"
                className={`flex items-center gap-2 px-4 py-2.5 rounded-xl transition-all duration-200 font-semibold ${
                  pathname === "/admin"
                    ? "bg-red-500/20 text-red-600 dark:bg-red-500/30 dark:text-red-300 shadow-lg shadow-red-500/10"
                    : "text-gray-600 dark:text-blue-200/80 hover:bg-gray-100 dark:hover:bg-white/10 hover:text-gray-900 dark:hover:text-white"
                }`}
              >
                <Shield className="w-4 h-4" />
                Admin
              </Link>
            )}
          </nav>

          <div className="flex items-center gap-3">
            <button
              onClick={() => {
                toggleTheme()
              }}
              className="p-2.5 bg-gray-100 dark:bg-white/10 hover:bg-gray-200 dark:hover:bg-white/20 rounded-xl transition-all duration-200 text-gray-700 dark:text-blue-200 hover:text-gray-900 dark:hover:text-white"
              title={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
            >
              {theme === "dark" ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            </button>

            {!isPending && session && (
              <div className="hidden md:flex items-center gap-3">
                <div className="flex items-center gap-2">
                  {userImage ? (
                    <img
                      src={userImage}
                      alt={userName || "User"}
                      className="w-9 h-9 rounded-xl border-2 border-blue-400/50 dark:border-blue-500/50 object-cover"
                    />
                  ) : (
                    <div className="w-9 h-9 bg-gradient-to-br from-blue-400 to-blue-600 rounded-xl flex items-center justify-center font-bold text-white text-sm">
                      {userName ? userName.charAt(0).toUpperCase() : "?"}
                    </div>
                  )}
                  <span className="text-gray-700 dark:text-blue-100 text-sm font-medium">{userName}</span>
                </div>
                <button
                  onClick={handleSignOut}
                  className="p-2.5 bg-gray-100 dark:bg-white/10 hover:bg-gray-200 dark:hover:bg-white/20 rounded-xl transition-all duration-200 text-gray-700 dark:text-blue-200 hover:text-gray-900 dark:hover:text-white"
                  title="Sign out"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                  </svg>
                </button>
              </div>
            )}

            {!isPending && !session && (
              <Link
                href="/sign-in"
                className="px-5 py-2.5 bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-400 hover:to-blue-500 text-white rounded-xl transition-all duration-200 font-medium shadow-lg shadow-blue-500/25"
              >
                Sign in
              </Link>
            )}

            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-2.5 bg-gray-100 dark:bg-white/10 hover:bg-gray-200 dark:hover:bg-white/20 rounded-xl transition-all duration-200 text-gray-700 dark:text-blue-200"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <nav className="lg:hidden pb-4 space-y-1 animate-in fade-in slide-in-from-top-2 duration-200">
            {session && (
              <div className="flex items-center gap-3 px-4 py-3 bg-gray-50 dark:bg-white/5 rounded-xl mb-2">
                {userImage ? (
                  <img
                    src={userImage}
                    alt={userName || "User"}
                    className="w-9 h-9 rounded-xl border-2 border-blue-400/50 dark:border-blue-500/50 object-cover"
                  />
                ) : (
                  <div className="w-9 h-9 bg-gradient-to-br from-blue-400 to-blue-600 rounded-xl flex items-center justify-center font-bold text-white text-sm">
                    {userName ? userName.charAt(0).toUpperCase() : "?"}
                  </div>
                )}
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-900 dark:text-white truncate">{userName}</p>
                  <p className="text-xs text-gray-500 dark:text-blue-300/60 truncate">{userEmail}</p>
                </div>
              </div>
            )}
            {navItems.map((item) => {
              const Icon = item.icon
              const isActive = pathname === item.href
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 ${
                    isActive
                      ? "bg-blue-500/20 dark:bg-blue-500/30 text-blue-600 dark:text-blue-300"
                      : "text-gray-600 dark:text-blue-200/80 hover:bg-gray-100 dark:hover:bg-white/10 hover:text-gray-900 dark:hover:text-white"
                  }`}
                >
                  <Icon className="w-5 h-5" />
                  {item.label}
                </Link>
              )
            })}
            {isAdmin && (
              <Link
                href="/admin"
                onClick={() => setMobileMenuOpen(false)}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 ${
                  pathname === "/admin"
                    ? "bg-red-500/20 dark:bg-red-500/30 text-red-600 dark:text-red-300"
                    : "text-gray-600 dark:text-blue-200/80 hover:bg-gray-100 dark:hover:bg-white/10 hover:text-gray-900 dark:hover:text-white"
                }`}
              >
                <Shield className="w-5 h-5" />
                Admin
              </Link>
            )}
            {session && (
              <button
                onClick={() => {
                  handleSignOut()
                  setMobileMenuOpen(false)
                }}
                className="flex items-center gap-3 px-4 py-3 w-full text-left rounded-xl transition-all duration-200 text-gray-600 dark:text-blue-200/80 hover:bg-gray-100 dark:hover:bg-white/10 hover:text-gray-900 dark:hover:text-white"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                </svg>
                Sign out
              </button>
            )}
          </nav>
        )}
      </div>
    </header>
  )
}
