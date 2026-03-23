import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id: gameId } = await params
  const body = await request.json()
  const { roundNumber, cardsCount, trumpSuit, predictions, actualWins } = body

  const game = await prisma.game.findUnique({
    where: { id: gameId },
    include: { players: true },
  })

  if (!game) {
    return NextResponse.json({ error: "Game not found" }, { status: 404 })
  }

  const existingRound = await prisma.round.findFirst({
    where: { gameId, roundNumber },
    include: {
      predictions: true,
      actualResults: true,
    },
  })

  if (existingRound) {
    await prisma.roundPrediction.deleteMany({
      where: { roundId: existingRound.id },
    })
    await prisma.roundResult.deleteMany({
      where: { roundId: existingRound.id },
    })
    await prisma.round.delete({
      where: { id: existingRound.id },
    })
  }

  const round = await prisma.round.create({
    data: {
      gameId,
      roundNumber,
      cardsCount,
      trumpSuit,
      predictions: {
        create: game.players.map((gp) => ({
          gamePlayerId: gp.id,
          prediction: predictions[gp.id] || 0,
        })),
      },
      actualResults: {
        create: game.players.map((gp) => {
          const prediction = predictions[gp.id] || 0
          const wins = actualWins?.[gp.id] ?? null
          const score = (wins !== null && prediction === wins) ? (prediction === 0 ? 10 : prediction * 10) : 0
          return {
            gamePlayerId: gp.id,
            actualWins: wins,
            score,
          }
        }),
      },
    },
    include: {
      predictions: true,
      actualResults: true,
    },
  })

  for (const result of round.actualResults) {
    await prisma.gamePlayer.update({
      where: { id: result.gamePlayerId },
      data: {
        totalScore: {
          increment: result.score,
        },
      },
    })
  }

  return NextResponse.json(round)
}
