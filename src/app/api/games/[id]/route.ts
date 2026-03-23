import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { auth } from "@/lib/auth"
import { headers } from "next/headers"

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params

  try {
    const game = await prisma.game.findUnique({
      where: { id },
      include: {
        players: {
          include: { player: true },
          orderBy: { id: "asc" },
        },
        rounds: {
          include: {
            predictions: {
              include: { gamePlayer: { include: { player: true } } },
            },
            actualResults: {
              include: { gamePlayer: { include: { player: true } } },
            },
            counts: {
              include: { gamePlayer: { include: { player: true } } },
            },
          },
          orderBy: { roundNumber: "asc" },
        },
        groups: {
          include: {
            players: {
              include: { player: true },
            },
          },
        },
      },
    })

    if (!game) {
      return NextResponse.json({ error: "Game not found" }, { status: 404 })
    }

    return NextResponse.json(game)
  } catch (err) {
    return NextResponse.json({ error: "Failed to fetch game" }, { status: 500 })
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const headersList = await headers()
  const session = await auth.api.getSession({ headers: headersList })
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const { id } = await params

  try {
    const game = await prisma.game.findUnique({ where: { id } })
    if (!game) {
      return NextResponse.json({ error: "Game not found" }, { status: 404 })
    }

    if (game.createdById && game.createdById !== session.user.id) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 })
    }

    await prisma.game.delete({ where: { id } })
    return NextResponse.json({ success: true })
  } catch (err) {
    return NextResponse.json({ error: "Failed to delete game" }, { status: 500 })
  }
}
