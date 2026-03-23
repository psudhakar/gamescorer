import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { auth } from "@/lib/auth"
import { headers } from "next/headers"

async function isAdminUser() {
  const headersList = await headers()
  const session = await auth.api.getSession({ headers: headersList })
  if (!session?.user?.email) return false
  
  const email = session.user.email
  const isAdminEmail = email === "sudhakar.parsi123@gmail.com" || email === "sudhakarparsi123@gmail.com"
  
  if (isAdminEmail) return true
  
  const user = await prisma.user.findUnique({
    where: { email: session.user.email },
    select: { isAdmin: true },
  })
  
  return user?.isAdmin ?? false
}

export async function GET() {
  if (!(await isAdminUser())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const games = await prisma.game.findMany({
    select: {
      id: true,
      name: true,
      gameType: true,
      date: true,
      completed: true,
      createdAt: true,
      players: {
        include: { player: true },
      },
      _count: {
        select: { rounds: true },
      },
    },
    orderBy: { date: "desc" },
  })

  return NextResponse.json(games)
}

export async function DELETE(request: Request) {
  if (!(await isAdminUser())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const { searchParams } = new URL(request.url)
  const gameId = searchParams.get("id")

  if (!gameId) {
    return NextResponse.json({ error: "Game ID required" }, { status: 400 })
  }

  await prisma.game.delete({
    where: { id: gameId },
  })

  return NextResponse.json({ success: true })
}