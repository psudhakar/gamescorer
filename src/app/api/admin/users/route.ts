import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { auth } from "@/lib/auth"
import { headers } from "next/headers"

async function isAdminUser() {
  try {
    const headersList = await headers()
    const session = await auth.api.getSession({ headers: headersList })
    if (!session?.user?.email) return false
    
    const email = session.user.email
    const isAdminEmail = email === "sudhakar.parsi123@gmail.com" || email === "sudhakarparsi123@gmail.com"
    
    if (isAdminEmail) return true
    
    const user = await prisma.user.findUnique({
      where: { email },
      select: { isAdmin: true },
    })
    
    return user?.isAdmin ?? false
  } catch (e) {
    console.error("isAdminUser error:", e)
    return false
  }
}

export async function GET() {
  if (!(await isAdminUser())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const users = await prisma.user.findMany({
    select: {
      id: true,
      name: true,
      email: true,
      image: true,
      isAdmin: true,
      createdAt: true,
      players: {
        select: { id: true, name: true },
      },
    },
    orderBy: { createdAt: "desc" },
  })

  return NextResponse.json(users)
}

export async function PATCH(request: Request) {
  if (!(await isAdminUser())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const body = await request.json()
  const { userId, isAdmin } = body

  if (!userId || typeof isAdmin !== "boolean") {
    return NextResponse.json({ error: "userId and isAdmin required" }, { status: 400 })
  }

  const user = await prisma.user.update({
    where: { id: userId },
    data: { isAdmin },
    select: { id: true, email: true, isAdmin: true },
  })

  return NextResponse.json(user)
}

export async function DELETE(request: Request) {
  if (!(await isAdminUser())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const { searchParams } = new URL(request.url)
  const userId = searchParams.get("id")

  if (!userId) {
    return NextResponse.json({ error: "User ID required" }, { status: 400 })
  }

  const adminEmail = "sudhakar.parsi123@gmail.com"
  const protectedEmail = "sudhakarparsi123@gmail.com"
  
  const userToDelete = await prisma.user.findUnique({
    where: { id: userId },
    select: { email: true },
  })

  if (userToDelete?.email === adminEmail || userToDelete?.email === protectedEmail) {
    return NextResponse.json({ error: "Cannot delete the main admin user" }, { status: 403 })
  }

  await prisma.user.delete({
    where: { id: userId },
  })

  return NextResponse.json({ success: true })
}