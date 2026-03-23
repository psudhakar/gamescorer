import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { auth } from "@/lib/auth"
import { headers } from "next/headers"

export async function GET() {
  const headersList = await headers()
  const session = await auth.api.getSession({ headers: headersList })

  if (!session?.user?.id) {
    return NextResponse.json([])
  }

  const games = await prisma.game.findMany({
    where: { createdById: session.user.id },
    include: {
      players: {
        include: { player: true },
      },
      rounds: true,
    },
    orderBy: { date: "desc" },
  })
  return NextResponse.json(games)
}

export async function POST(request: Request) {
  const headersList = await headers()
  const session = await auth.api.getSession({ headers: headersList })

  const body = await request.json()
  const { name, playerIds, totalRounds, gameType } = body

  if (!name || !playerIds || playerIds.length < 2) {
    return NextResponse.json(
      { error: "Name and at least 2 players required" },
      { status: 400 }
    )
  }

  if (playerIds.length > 10) {
    return NextResponse.json(
      { error: "Maximum 10 players allowed" },
      { status: 400 }
    )
  }

  const rounds = totalRounds || 12
  const type = gameType || "trump"

  const game = await prisma.game.create({
    data: {
      name,
      gameType: type,
      totalRounds: rounds,
      createdById: session?.user?.id || null,
      players: {
        create: playerIds.map((playerId: string) => ({
          player: { connect: { id: playerId } },
        })),
      },
    },
    include: {
      players: {
        include: { player: true },
      },
    },
  })

  return NextResponse.json(game)
}
