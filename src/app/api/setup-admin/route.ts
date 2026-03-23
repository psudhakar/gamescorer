import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

export async function POST(request: Request) {
  const body = await request.json()
  const { email } = body

  if (email !== "sudhakar.parsi123@gmail.com") {
    return NextResponse.json({ error: "Only the specified admin email is allowed" }, { status: 403 })
  }

  const user = await prisma.user.findUnique({
    where: { email },
  })

  if (!user) {
    return NextResponse.json({ error: "User not found. Please sign in first." }, { status: 404 })
  }

  await prisma.user.update({
    where: { email },
    data: { isAdmin: true },
  })

  return NextResponse.json({ success: true, message: `${email} is now an admin` })
}