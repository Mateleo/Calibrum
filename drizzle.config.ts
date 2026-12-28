import { defineConfig } from "drizzle-kit"

export default defineConfig({
  dialect: "postgresql",
  schema: "./server/db/schema.ts",
  dbCredentials: { url: process.env.DATABASE_URL ?? "" },
  // left over from Prisma: never drop it
  tablesFilter: ["!_prisma_migrations"]
})
