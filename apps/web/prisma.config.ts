import "dotenv/config";
import { defineConfig } from "prisma/config";

// The CLI (migrations, Studio) uses the direct connection; the app uses the pooled DATABASE_URL.
// Both fall back to empty so `prisma generate` works on machines with no database set up.
export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: { path: "prisma/migrations" },
  datasource: { url: process.env.DIRECT_URL ?? process.env.DATABASE_URL ?? "" },
});
