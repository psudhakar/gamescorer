import { betterAuth } from "better-auth"
import { nextCookies } from "better-auth/next-js"
import { prismaAdapter } from "better-auth/adapters/prisma"
import { prisma } from "@/lib/prisma"

export const auth = betterAuth({
  baseURL: process.env.BETTER_AUTH_URL || "https://www.gamescorer.cloud",
  trustedOrigins: [
    "https://www.gamescorer.cloud",
    "https://gamescorer.cloud",
  ],
  adapter: prismaAdapter(prisma, {
    provider: "sqlite",
  }),
  plugins: [nextCookies()],
  secret: process.env.BETTER_AUTH_SECRET || "fallback-secret-for-dev",
  socialProviders: {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID || "",
      clientSecret: process.env.GOOGLE_CLIENT_SECRET || "",
    },
  },
})
