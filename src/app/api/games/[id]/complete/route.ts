import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id: gameId } = await params

  const game = await prisma.game.update({
    where: { id: gameId },
    data: { completed: true },
  })

  return NextResponse.json(game)
}
