import { defineConfig } from "prisma/config"

export default defineConfig({
  schema: "prisma/schema.prisma",
  // Only migrate and studio need it: `prisma generate` runs without a database.
  datasource: { url: process.env.DATABASE_URL ?? "" }
})
