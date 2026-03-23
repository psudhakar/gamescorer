import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id: gameId } = await params
  const body = await request.json()
  const { roundNumber, pointsPerCount, counts } = body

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
      counts: true,
    },
  })

  if (existingRound) {
    for (const count of existingRound.counts) {
      await prisma.gamePlayer.update({
        where: { id: count.gamePlayerId },
        data: {
          totalScore: {
            decrement: count.score,
          },
        },
      })
    }
    await prisma.roundPrediction.deleteMany({
      where: { roundId: existingRound.id },
    })
    await prisma.roundResult.deleteMany({
      where: { roundId: existingRound.id },
    })
    await prisma.roundCount.deleteMany({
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
      cardsCount: 0,
      trumpSuit: "None",
      pointsPerCount: pointsPerCount || 1,
      counts: {
        create: game.players.map((gp) => {
          const count = counts[gp.id] || 0
          const score = count * (pointsPerCount || 1)
          return {
            gamePlayerId: gp.id,
            count,
            score,
          }
        }),
      },
    },
    include: {
      counts: true,
    },
  })

  for (const count of round.counts) {
    await prisma.gamePlayer.update({
      where: { id: count.gamePlayerId },
      data: {
        totalScore: {
          increment: count.score,
        },
      },
    })
  }

  return NextResponse.json(round)
}
