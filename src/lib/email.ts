import nodemailer from "nodemailer"

export async function sendEmail({
  to,
  subject,
  html,
}: {
  to: string | string[]
  subject: string
  html: string
}) {
  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT) || 587,
    secure: false,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  })

  const recipients = Array.isArray(to) ? to : [to]
  
  await transporter.sendMail({
    from: process.env.SMTP_USER,
    to: recipients.join(","),
    subject,
    html,
  })
}