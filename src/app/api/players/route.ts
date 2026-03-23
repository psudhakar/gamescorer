import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

export async function GET() {
  const players = await prisma.player.findMany({
    orderBy: { name: "asc" },
  })
  return NextResponse.json(players)
}

export async function POST(request: Request) {
  const body = await request.json()
  const { names, name } = body

  if (names && Array.isArray(names)) {
    const validNames = names
      .map((n) => String(n).trim())
      .filter((n) => n.length > 0)
      .filter((n, i, arr) => arr.indexOf(n) === i)

    if (validNames.length === 0) {
      return NextResponse.json({ error: "At least one valid name required" }, { status: 400 })
    }

    const players = await Promise.all(
      validNames.map((n) =>
        prisma.player.create({
          data: { name: n },
        })
      )
    )

    return NextResponse.json(players)
  }

  if (name && typeof name === "string") {
    const player = await prisma.player.create({
      data: { name: name.trim() },
    })
    return NextResponse.json(player)
  }

  return NextResponse.json({ error: "Name or names required" }, { status: 400 })
}
