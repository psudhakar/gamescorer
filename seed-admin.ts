import { PrismaClient } from "./src/generated/prisma/client"
import { PrismaLibSql } from "@prisma/adapter-libsql"

const adapter = new PrismaLibSql({
  url: "file:./dev.db",
})

const prisma = new PrismaClient({ adapter })

async function main() {
  const adminEmails = ["sudhakar.parsi123@gmail.com", "sudhakarparsi123@gmail.com"]
  
  for (const email of adminEmails) {
    let user = await prisma.user.findUnique({
      where: { email },
    })
    
    if (!user) {
      user = await prisma.user.create({
        data: {
          email,
          name: "Sudhakar Parsi",
          isAdmin: true,
        },
      })
      console.log(`Created user ${email} with admin access.`)
    } else {
      await prisma.user.update({
        where: { email },
        data: { isAdmin: true },
      })
      console.log(`Updated user ${email} to admin.`)
    }
  }
  
  console.log("\nAll users:")
  console.log(await prisma.user.findMany())
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })