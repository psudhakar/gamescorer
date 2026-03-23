import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { auth } from "@/lib/auth"
import { headers } from "next/headers"
import { sendEmail } from "@/lib/email"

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

export async function POST(request: Request) {
  if (!(await isAdminUser())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const body = await request.json()
  const { subject, message } = body

  if (!subject || !message) {
    return NextResponse.json({ error: "Subject and message required" }, { status: 400 })
  }

  const users = await prisma.user.findMany({
    where: { email: { not: null } },
    select: { email: true },
  })

  const emails = users
    .map((u) => u.email)
    .filter((e): e is string => e !== null)

  if (emails.length === 0) {
    return NextResponse.json({ error: "No users with email found" }, { status: 400 })
  }

  const htmlContent = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <div style="background: linear-gradient(135deg, #3b82f6, #2563eb); padding: 20px; border-radius: 12px 12px 0 0;">
        <h1 style="color: white; margin: 0; font-size: 24px;">Game Scorer</h1>
      </div>
      <div style="background: #f8fafc; padding: 30px; border: 1px solid #e2e8f0; border-top: none; border-radius: 0 0 12px 12px;">
        ${message.split("\n").map((line: string) => `<p style="margin: 0 0 15px; line-height: 1.6; color: #334155;">${line}</p>`).join("")}
        <hr style="border: none; border-top: 1px solid #e2e8f0; margin: 25px 0;">
        <p style="color: #64748b; font-size: 14px; margin: 0;">
          This email was sent to all users of Game Scorer.
        </p>
      </div>
    </div>
  `

  try {
    await sendEmail({
      to: emails,
      subject,
      html: htmlContent,
    })

    return NextResponse.json({
      success: true,
      sentTo: emails.length,
    })
  } catch (error) {
    console.error("Failed to send email:", error)
    return NextResponse.json(
      { error: "Failed to send email. Check SMTP configuration." },
      { status: 500 }
    )
  }
}