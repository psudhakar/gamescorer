import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id: gameId } = await params
  const body = await request.json()
  const { name, playerIds } = body

  const game = await prisma.game.findUnique({
    where: { id: gameId },
    include: {
      players: {
        where: {
          playerId: { in: playerIds },
        },
      },
    },
  })

  if (!game) {
    return NextResponse.json({ error: "Game not found" }, { status: 404 })
  }

  const group = await prisma.group.create({
    data: {
      name,
      gameId,
      players: {
        create: game.players.map((gp) => ({
          playerId: gp.playerId,
        })),
      },
    },
    include: {
      players: {
        include: { player: true },
      },
    },
  })

  return NextResponse.json(group)
}
