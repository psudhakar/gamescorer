"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { ArrowLeft, Users, Trophy, CheckCircle2, X, UsersRound, Target, Save, Edit3, AlertTriangle } from "lucide-react"

interface Player {
  id: string
  name: string
}

interface GamePlayer {
  id: string
  player: Player
  totalScore: number
}

interface RoundCount {
  id: string
  gamePlayerId: string
  count: number
  score: number
}

interface Round {
  id: string
  roundNumber: number
  pointsPerCount: number
  counts: RoundCount[]
}

interface GroupPlayer {
  id: string
  playerId: string
  player: Player
  score: number
}

interface Group {
  id: string
  name: string
  players: GroupPlayer[]
}

interface Game {
  id: string
  name: string
  gameType: string
  date: string
  completed: boolean
  totalRounds: number
  players: GamePlayer[]
  rounds: Round[]
  groups: Group[]
}

interface EditableScore {
  roundNumber: number
  gamePlayerId: string
  count: number
  originalCount: number
  hasChanges: boolean
}

export default function LeastCountPlay({ game, gameType: propGameType, isGuest = false }: { game: Game; gameType?: string; isGuest?: boolean }) {
  const gameType = propGameType || game.gameType
  const [showTeamModal, setShowTeamModal] = useState(false)
  const [loading, setLoading] = useState(false)
  const [teamName, setTeamName] = useState("")
  const [selectedPlayers, setSelectedPlayers] = useState<string[]>([])
  const [saving, setSaving] = useState(false)
  const [editableScores, setEditableScores] = useState<Record<string, EditableScore>>({})
  const [currentGame, setCurrentGame] = useState(game)

  const saveGuestGame = (updatedGame: Game) => {
    if (!isGuest) return
    const games = JSON.parse(localStorage.getItem("guest-games") || "[]")
    const index = games.findIndex((g: any) => g.id === game.id)
    if (index >= 0) {
      games[index] = updatedGame
    } else {
      games.push(updatedGame)
    }
    localStorage.setItem("guest-games", JSON.stringify(games))
  }

  const nextRoundNumber = currentGame.rounds.length > 0
    ? Math.max(...currentGame.rounds.map((r: any) => r.roundNumber)) + 1
    : 1

  const hasTeams = currentGame.groups && currentGame.groups.length > 0
  const roundsStarted = currentGame.rounds.length > 0
  const canCreateTeams = !roundsStarted && !currentGame.completed
  const canAddMoreRounds = game.rounds.length < game.totalRounds && !game.completed

  useEffect(() => {
    const scores: Record<string, EditableScore> = {}
    game.rounds.forEach(round => {
      game.players.forEach(gp => {
        const countData = round.counts.find(c => c.gamePlayerId === gp.id)
        const key = `${round.roundNumber}-${gp.id}`
        scores[key] = {
          roundNumber: round.roundNumber,
          gamePlayerId: gp.id,
          count: countData?.count ?? 0,
          originalCount: countData?.count ?? 0,
          hasChanges: false
        }
      })
    })
    setEditableScores(scores)
  }, [game.rounds, game.players])

  const calculateTeamScores = () => {
    if (!hasTeams) return []
    
    return game.groups.map(group => {
      const teamScore = game.players
        .filter(gp => group.players.some(gp2 => gp2.playerId === gp.player.id))
        .reduce((sum, gp) => sum + gp.totalScore, 0)
      return {
        ...group,
        totalScore: teamScore,
        memberNames: group.players.map(gp => gp.player.name)
      }
    }).sort((a, b) => a.totalScore - b.totalScore)
  }

  const togglePlayerSelection = (playerId: string) => {
    if (selectedPlayers.includes(playerId)) {
      setSelectedPlayers(prev => prev.filter(id => id !== playerId))
    } else {
      setSelectedPlayers(prev => [...prev, playerId])
    }
  }

  const getPlayersInTeams = () => {
    return game.groups.flatMap(g => g.players.map(gp => gp.playerId))
  }

  const isPlayerInTeam = (playerId: string) => {
    return getPlayersInTeams().includes(playerId)
  }

  const handleCreateTeam = async () => {
    if (!teamName.trim() || selectedPlayers.length < 2) return
    
    setLoading(true)
    try {
      if (isGuest) {
        const newGroup = {
          id: `group-${Date.now()}`,
          name: teamName,
          players: selectedPlayers.map(playerId => {
            const gp = currentGame.players.find((p: any) => p.id === playerId)
            return {
              id: `gp-${Date.now()}-${playerId}`,
              playerId,
              player: gp!.player,
              score: 0
            }
          }).filter((gp): gp is { id: string; playerId: string; player: Player; score: number } => gp.player !== undefined)
        }
        const updatedGame = {
          ...currentGame,
          groups: [...currentGame.groups, newGroup]
        }
        setCurrentGame(updatedGame)
        saveGuestGame(updatedGame)
        setShowTeamModal(false)
        setTeamName("")
        setSelectedPlayers([])
        return
      }
      await fetch(`/api/games/${game.id}/groups`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: teamName,
          playerIds: selectedPlayers,
        }),
      })
      setShowTeamModal(false)
      setTeamName("")
      setSelectedPlayers([])
      window.location.reload()
    } catch (error) {
      console.error("Failed to create team:", error)
    } finally {
      setLoading(false)
    }
  }

  const handleScoreChange = (roundNumber: number, gamePlayerId: string, value: number) => {
    const key = `${roundNumber}-${gamePlayerId}`
    setEditableScores(prev => ({
      ...prev,
      [key]: {
        ...prev[key],
        count: value,
        hasChanges: prev[key] ? value !== prev[key].originalCount : true
      }
    }))
  }

  const getScore = (roundNumber: number, gamePlayerId: string) => {
    const round = game.rounds.find(r => r.roundNumber === roundNumber)
    const key = `${roundNumber}-${gamePlayerId}`
    const editable = editableScores[key]
    const count = editable?.count ?? 0
    return {
      count,
      score: count * (round?.pointsPerCount || 1),
      hasChanges: editable?.hasChanges ?? false
    }
  }

  const hasAnyChanges = () => {
    return Object.values(editableScores).some(s => s.hasChanges)
  }

  const handleSaveAll = async () => {
    const roundsToSave: Record<number, Record<string, number>> = {}
    
    Object.entries(editableScores).forEach(([key, score]) => {
      if (score.hasChanges) {
        if (!roundsToSave[score.roundNumber]) {
          roundsToSave[score.roundNumber] = {}
        }
        roundsToSave[score.roundNumber][score.gamePlayerId] = score.count
      }
    })

    if (Object.keys(roundsToSave).length === 0) return

    setSaving(true)
    try {
      if (isGuest) {
        const updatedRounds = [...currentGame.rounds]
        for (const [roundNum, counts] of Object.entries(roundsToSave)) {
          const existingRound = updatedRounds.find(r => r.roundNumber === parseInt(roundNum))
          const newRound = {
            ...(existingRound || {}),
            id: existingRound?.id || `round-${roundNum}`,
            roundNumber: parseInt(roundNum),
            pointsPerCount: 1,
            counts: Object.entries(counts).map(([gpId, count]) => {
              const score = count as number
              return { id: `rc-${roundNum}-${gpId}`, gamePlayerId: gpId, count, score }
            })
          }
          if (existingRound) {
            const idx = updatedRounds.findIndex(r => r.roundNumber === parseInt(roundNum))
            updatedRounds[idx] = newRound
          } else {
            updatedRounds.push(newRound)
          }
        }
        const updatedPlayers = currentGame.players.map((gp: any) => {
          const totalScore = updatedRounds.reduce((sum, round) => {
            const cnt = round.counts?.find((c: any) => c.gamePlayerId === gp.id)
            return sum + (cnt?.score || 0)
          }, 0)
          return { ...gp, totalScore }
        })
        const updatedGame = { ...currentGame, rounds: updatedRounds, players: updatedPlayers }
        setCurrentGame(updatedGame)
        saveGuestGame(updatedGame)
        window.location.reload()
        return
      }
      for (const [roundNum, counts] of Object.entries(roundsToSave)) {
        await fetch(`/api/games/${game.id}/least-count/rounds`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            roundNumber: parseInt(roundNum),
            pointsPerCount: 1,
            counts,
          }),
        })
      }
      window.location.reload()
    } catch (error) {
      console.error("Failed to save scores:", error)
    } finally {
      setSaving(false)
    }
  }

  const handleAddNewRound = async () => {
    setSaving(true)
    try {
      if (isGuest) {
        const newRound = {
          id: `round-${nextRoundNumber}`,
          roundNumber: nextRoundNumber,
          pointsPerCount: 1,
          counts: []
        }
        const updatedGame = { ...currentGame, rounds: [...currentGame.rounds, newRound] }
        setCurrentGame(updatedGame)
        saveGuestGame(updatedGame)
        window.location.reload()
        return
      }
      await fetch(`/api/games/${game.id}/least-count/rounds`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          roundNumber: nextRoundNumber,
          pointsPerCount: 1,
          counts: {},
        }),
      })
      window.location.reload()
    } catch (error) {
      console.error("Failed to add round:", error)
    } finally {
      setSaving(false)
    }
  }

  const teamScores = calculateTeamScores()
  const sortedPlayers = [...game.players].sort((a, b) => a.totalScore - b.totalScore)
  const lowestScore = sortedPlayers.length > 0 ? sortedPlayers[0].totalScore : 0

  return (
    <div className="space-y-6">
      {isGuest && (
        <div className="bg-gray-100 dark:bg-slate-700/50 border border-gray-300 dark:border-slate-600 rounded-2xl p-4">
          <div className="flex items-center gap-3">
            <AlertTriangle className="w-5 h-5 text-blue-600 dark:text-blue-400 flex-shrink-0" />
            <div className="flex-1">
              <p className="text-gray-800 dark:text-gray-100 text-sm font-medium">
                Guest Mode - Your games will not be saved
              </p>
              <p className="text-gray-600 dark:text-gray-300 text-xs">
                You are playing as a guest. Your game data will be lost when you close this browser.
              </p>
            </div>
          </div>
        </div>
      )}
      <div className="flex items-center gap-4">
        <Link
          href="/"
          className="p-2 rounded-xl bg-white/10 dark:bg-white/5 hover:bg-white/20 transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-green-400 to-green-600 rounded-xl flex items-center justify-center">
            <Target className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
              <span className={gameType === "least-count" ? "text-green-600 dark:text-green-400" : "text-blue-600 dark:text-blue-400"}>
                {gameType === "least-count" ? "Least Count" : "Trump Game"}
              </span>
              {game.name && `: ${game.name}`}
            </h1>
            <p className="text-sm text-gray-500 dark:text-green-300/60">
              {new Date(game.date).toLocaleDateString()} • {game.rounds.length}/{game.totalRounds} rounds
            </p>
          </div>
        </div>
        {game.completed && (
          <div className="ml-auto flex items-center gap-1.5 px-3 py-1.5 bg-green-100 dark:bg-green-500/20 rounded-full">
            <CheckCircle2 className="w-4 h-4 text-green-600 dark:text-green-400" />
            <span className="text-xs font-medium text-green-700 dark:text-green-300">Completed</span>
          </div>
        )}
      </div>

      <div className="bg-green-50 dark:bg-green-500/10 border border-green-200 dark:border-green-400/30 rounded-xl p-4">
        <p className="text-sm text-green-700 dark:text-green-300 text-center">
          <strong>Least Count:</strong> Lowest total score wins! Enter counts for each player in the table below.
          {hasAnyChanges() && <span className="ml-2 text-amber-600 dark:text-amber-400 font-medium">(Unsaved changes)</span>}
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 border border-gray-200 dark:border-white/10">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              {hasTeams ? <UsersRound className="w-5 h-5 text-purple-500" /> : <Users className="w-5 h-5 text-green-500" />}
              <h2 className="font-semibold text-gray-900 dark:text-white">{hasTeams ? "Teams" : "Players"}</h2>
            </div>
            {canCreateTeams && (
              <button
                onClick={() => setShowTeamModal(true)}
                className="text-xs px-3 py-1.5 bg-purple-500 hover:bg-purple-600 text-white rounded-lg transition-colors flex items-center gap-1"
              >
                <UsersRound className="w-3.5 h-3.5" />
                {hasTeams ? "Add Team" : "Create Teams"}
              </button>
            )}
          </div>
          <div className="space-y-2">
            {hasTeams ? (
              teamScores.map((team, i) => (
                <div
                  key={team.id}
                  className={`flex items-center justify-between p-3 rounded-xl ${
                    i === 0 ? "bg-purple-100 dark:bg-purple-500/20" : "bg-gray-50 dark:bg-white/5"
                  }`}
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className={`w-5 h-5 rounded-full flex items-center justify-center text-xs font-bold ${
                        i === 0 ? "bg-purple-500 text-white" : "bg-gray-300 dark:bg-gray-600 text-gray-600 dark:text-gray-300"
                      }`}>
                        {i + 1}
                      </span>
                      <span className="font-medium text-gray-900 dark:text-white">{team.name}</span>
                    </div>
                    <div className="text-xs text-gray-500 dark:text-gray-400 mt-1 ml-7">
                      {team.memberNames.join(", ")}
                    </div>
                  </div>
                  <span className="font-bold text-purple-600 dark:text-purple-400">{team.totalScore}</span>
                </div>
              ))
            ) : (
              game.players.map((gp) => (
                <div
                  key={gp.id}
                  className={`flex items-center justify-between p-3 rounded-xl ${
                    gp.totalScore === lowestScore && lowestScore > 0 
                      ? "bg-green-100 dark:bg-green-500/20" 
                      : "bg-gray-50 dark:bg-white/5"
                  }`}
                >
                  <span className="text-gray-900 dark:text-white">{gp.player.name}</span>
                  <span className={`font-bold ${
                    gp.totalScore === lowestScore && lowestScore > 0 
                      ? "text-green-600 dark:text-green-400" 
                      : "text-gray-600 dark:text-gray-400"
                  }`}>{gp.totalScore}</span>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 border border-gray-200 dark:border-white/10">
          <div className="flex items-center gap-2 mb-4">
            <Trophy className="w-5 h-5 text-yellow-500" />
            <h2 className="font-semibold text-gray-900 dark:text-white">Leaderboard</h2>
            <span className="ml-auto text-xs text-gray-500 dark:text-gray-400">(Lowest wins)</span>
          </div>
          <div className="space-y-2">
            {hasTeams ? (
              teamScores.map((team, i) => (
                <div
                  key={team.id}
                  className={`flex items-center justify-between p-3 rounded-xl ${
                    i === 0 ? "bg-yellow-100 dark:bg-yellow-500/20" : "bg-gray-50 dark:bg-white/5"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                      i === 0 ? "bg-yellow-500 text-white" : "bg-gray-200 dark:bg-gray-700 text-gray-600 dark:text-gray-300"
                    }`}>
                      {i + 1}
                    </span>
                    <span className="text-gray-900 dark:text-white">{team.name}</span>
                  </div>
                  <span className="font-bold text-gray-900 dark:text-white">{team.totalScore}</span>
                </div>
              ))
            ) : (
              sortedPlayers.map((gp, i) => (
                <div
                  key={gp.id}
                  className={`flex items-center justify-between p-3 rounded-xl ${
                    i === 0 ? "bg-yellow-100 dark:bg-yellow-500/20" : "bg-gray-50 dark:bg-white/5"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                      i === 0 ? "bg-yellow-500 text-white" : "bg-gray-200 dark:bg-gray-700 text-gray-600 dark:text-gray-300"
                    }`}>
                      {i + 1}
                    </span>
                    <span className="text-gray-900 dark:text-white">{gp.player.name}</span>
                  </div>
                  <span className="font-bold text-gray-900 dark:text-white">{gp.totalScore}</span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {canCreateTeams && (
        <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 border border-gray-200 dark:border-white/10">
          <h2 className="font-semibold text-gray-900 dark:text-white mb-4">Enter Round Scores</h2>
          <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
            Create teams first (optional), then start scoring to begin Round 1.
          </p>
          <button
            onClick={handleAddNewRound}
            disabled={saving}
            className="w-full py-4 bg-gradient-to-r from-green-500 to-green-600 hover:from-green-400 hover:to-green-500 disabled:from-gray-400 disabled:to-gray-500 disabled:cursor-not-allowed text-white rounded-xl transition-all duration-300 font-semibold flex items-center justify-center gap-3"
          >
            <Edit3 className="w-5 h-5" />
            Start Scoring Round 1
          </button>
        </div>
      )}

      {!canCreateTeams && (
        <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 border border-gray-200 dark:border-white/10">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-gray-900 dark:text-white">Score Table</h2>
            <div className="flex items-center gap-2">
              {hasAnyChanges() && (
                <button
                  onClick={handleSaveAll}
                  disabled={saving}
                  className="flex items-center gap-2 px-4 py-2 bg-green-500 hover:bg-green-600 disabled:bg-green-300 text-white rounded-xl transition-colors"
                >
                  <Save className="w-4 h-4" />
                  {saving ? "Saving..." : "Save All"}
                </button>
              )}
              {canAddMoreRounds && (
                <button
                  onClick={handleAddNewRound}
                  disabled={saving}
                  className="flex items-center gap-2 px-4 py-2 bg-blue-500 hover:bg-blue-600 disabled:bg-blue-300 text-white rounded-xl transition-colors"
                >
                  + Add Round {nextRoundNumber}
                </button>
              )}
              {game.rounds.length >= game.totalRounds && !game.completed && (
                <span className="text-sm text-amber-500 font-medium">All rounds completed</span>
              )}
            </div>
          </div>

          {game.rounds.length === 0 ? (
            <p className="text-gray-500 dark:text-gray-400 text-center py-8">
              No rounds yet. Click &quot;Start Scoring Round 1&quot; to begin.
            </p>
          ) : (
            <div className="overflow-x-auto -mx-4 px-4 sm:mx-0 sm:px-0">
              <table className="w-full min-w-[600px]">
                <thead>
                  <tr className="border-b-2 border-gray-200 dark:border-white/20">
                    <th className="text-left py-2 sm:py-3 px-2 sm:px-3 text-xs sm:text-sm font-bold text-gray-700 dark:text-gray-200 sticky left-0 bg-white dark:bg-slate-800 z-10 w-28 sm:w-40">
                      Player
                    </th>
                    {game.rounds.map((round) => (
                      <th key={round.id} className="text-center py-2 sm:py-3 px-1 sm:px-2 text-xs sm:text-sm font-bold text-gray-700 dark:text-gray-200 min-w-[60px] sm:min-w-[80px]">
                        <div className="text-xs sm:text-sm">R{round.roundNumber}</div>
                        <div className="text-[10px] sm:text-xs font-normal text-gray-400">{round.pointsPerCount}pt</div>
                      </th>
                    ))}
                    <th className="text-center py-2 sm:py-3 px-2 sm:px-3 text-xs sm:text-sm font-bold text-gray-700 dark:text-gray-200 bg-green-50 dark:bg-green-500/20 min-w-[60px] sm:min-w-[80px]">
                      Total
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {game.players.map((gp) => {
                    const playerTotal = game.rounds.reduce((sum, round) => {
                      const score = getScore(round.roundNumber, gp.id)
                      return sum + score.score
                    }, 0)
                    
                    return (
                      <tr key={gp.id} className="border-b border-gray-100 dark:border-white/5 hover:bg-gray-50 dark:hover:bg-white/5">
                        <td className="py-2 sm:py-3 px-2 sm:px-3 text-xs sm:text-sm text-gray-900 dark:text-white font-medium sticky left-0 bg-white dark:bg-slate-800 z-10 truncate max-w-[100px] sm:max-w-none">
                          {gp.player.name}
                        </td>
                        {game.rounds.map((round) => {
                          const score = getScore(round.roundNumber, gp.id)
                          return (
                            <td key={round.id} className="py-1 sm:py-2 px-0.5 sm:px-2 text-center">
                              <input
                                type="number"
                                min="0"
                                value={score.count}
                                onChange={(e) => handleScoreChange(round.roundNumber, gp.id, parseInt(e.target.value) || 0)}
                                disabled={game.completed}
                                className={`w-10 sm:w-14 px-1 sm:px-2 py-0.5 sm:py-1.5 rounded-lg border text-center text-xs sm:text-sm transition-all touch-manipulation ${
                                  score.hasChanges
                                    ? "border-amber-400 bg-amber-50 dark:bg-amber-500/20"
                                    : "border-gray-200 dark:border-white/20 bg-white dark:bg-slate-700"
                                } text-gray-900 dark:text-white disabled:opacity-60`}
                              />
                            </td>
                          )
                        })}
                        <td className="py-2 sm:py-3 px-2 sm:px-3 text-center bg-green-50 dark:bg-green-500/10">
                          <span className={`font-bold text-base sm:text-lg ${
                            gp.totalScore === lowestScore && lowestScore > 0
                              ? "text-green-600 dark:text-green-400"
                              : "text-gray-700 dark:text-gray-200"
                          }`}>
                            {gp.totalScore}
                          </span>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
                {hasTeams && (
                  <tfoot>
                    <tr className="border-t-2 border-purple-200 dark:border-purple-500/30 bg-purple-50 dark:bg-purple-500/10">
                      <td className="py-2 px-2 sm:px-3 font-bold text-gray-700 dark:text-purple-200 sticky left-0 bg-purple-50 dark:bg-purple-500/10 z-10 text-xs sm:text-sm">
                        Teams Total
                      </td>
                      {game.rounds.map((round) => {
                        const roundTotal = game.players.reduce((sum, gp) => {
                          const score = getScore(round.roundNumber, gp.id)
                          return sum + score.score
                        }, 0)
                        return (
                          <td key={round.id} className="py-2 px-1 sm:px-2 text-center">
                            <span className="font-semibold text-purple-600 dark:text-purple-300 text-xs sm:text-sm">
                              {roundTotal}
                            </span>
                          </td>
                        )
                      })}
                      <td className="py-2 px-2 sm:px-3 text-center">
                        <span className="font-bold text-purple-600 dark:text-purple-300 text-xs sm:text-sm">
                          {teamScores.reduce((sum, t) => sum + t.totalScore, 0)}
                        </span>
                      </td>
                    </tr>
                  </tfoot>
                )}
              </table>
            </div>
          )}

          {game.rounds.length > 0 && (
            <div className="mt-4 flex items-center justify-between text-sm text-gray-500 dark:text-gray-400">
              <div>
                <span className="inline-block w-4 h-4 border border-amber-400 bg-amber-50 dark:bg-amber-500/20 rounded mr-1" />
                Yellow = unsaved changes
              </div>
              <div>
                {game.rounds.length}/{game.totalRounds} rounds played
              </div>
            </div>
          )}
        </div>
      )}

      {showTeamModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 w-full max-w-md">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white">Create Teams</h2>
              <button onClick={() => setShowTeamModal(false)} className="p-2 hover:bg-gray-100 dark:hover:bg-white/10 rounded-lg">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Team Name
                </label>
                <input
                  type="text"
                  value={teamName}
                  onChange={(e) => setTeamName(e.target.value)}
                  placeholder="Team Alpha"
                  className="w-full px-4 py-2 rounded-xl border border-gray-200 dark:border-white/20 bg-white dark:bg-slate-700 text-gray-900 dark:text-white"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Select Players (at least 2)
                </label>
                <div className="grid grid-cols-2 gap-2 max-h-60 overflow-y-auto">
                  {game.players.map((gp) => {
                    const inTeam = isPlayerInTeam(gp.player.id)
                    const isSelected = selectedPlayers.includes(gp.player.id)
                    
                    return (
                      <button
                        key={gp.id}
                        onClick={() => !inTeam && togglePlayerSelection(gp.player.id)}
                        disabled={inTeam}
                        className={`p-3 rounded-xl border transition-all text-left ${
                          isSelected
                            ? "border-purple-500 bg-purple-50 dark:bg-purple-500/20"
                            : inTeam
                            ? "border-gray-200 dark:border-white/5 bg-gray-50 dark:bg-gray-800/50 opacity-50 cursor-not-allowed"
                            : "border-gray-200 dark:border-white/10 hover:border-purple-500/50"
                        }`}
                      >
                        <div className="flex items-center gap-2">
                          <div className={`w-5 h-5 rounded border flex items-center justify-center ${
                            isSelected
                              ? "bg-purple-500 border-purple-500"
                              : "border-gray-300 dark:border-gray-600"
                          }`}>
                            {isSelected && (
                              <span className="text-white text-xs">✓</span>
                            )}
                          </div>
                          <span className="text-sm text-gray-900 dark:text-white">{gp.player.name}</span>
                          {inTeam && (
                            <span className="text-xs text-gray-500 ml-auto">(in team)</span>
                          )}
                        </div>
                      </button>
                    )
                  })}
                </div>
                {hasTeams && game.players.every(gp => isPlayerInTeam(gp.player.id)) && (
                  <p className="text-sm text-green-600 dark:text-green-400 mt-2">
                    All players are now in teams. You can start the game!
                  </p>
                )}
              </div>
            </div>

            <div className="flex gap-3 mt-6">
              <button
                onClick={() => setShowTeamModal(false)}
                className="flex-1 px-4 py-2 border border-gray-200 dark:border-white/20 rounded-xl text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-white/5 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleCreateTeam}
                disabled={loading || !teamName.trim() || selectedPlayers.length < 2}
                className="flex-1 px-4 py-2 bg-purple-500 hover:bg-purple-600 disabled:bg-purple-300 text-white rounded-xl transition-colors"
              >
                {loading ? "Creating..." : "Create Team"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
