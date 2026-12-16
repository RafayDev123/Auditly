import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import { env } from "@/lib/env";

const databaseUrl = env.databaseUrl;

// Build-safe database setup:
// - Production (Vercel) must have a real DATABASE_URL; fail fast there.
// - Preview/local builds without DATABASE_URL should still compile and serve
//   non-database pages (landing, widget). Queries will fail at runtime with a
//   connection error until DATABASE_URL is set for that environment.
if (!databaseUrl && process.env.VERCEL_ENV === "production") {
  throw new Error(
    "DATABASE_URL is required. Add a valid PostgreSQL URL to your .env file, for example: postgresql://user:password@host:5432/database"
  );
}

if (databaseUrl && !/^postgres(?:ql)?:\/\//i.test(databaseUrl)) {
  throw new Error(
    "DATABASE_URL must start with postgresql:// or postgres://. Example: postgresql://user:password@host:5432/database"
  );
}

const globalForDb = globalThis as typeof globalThis & {
  __arenaNextJsPostgresqlPool?: Pool;
};

export const pool =
  globalForDb.__arenaNextJsPostgresqlPool ??
  new Pool({
    // Placeholder never connects during build; Pool connects lazily on first query.
    connectionString: databaseUrl || "postgresql://placeholder:placeholder@localhost:5432/placeholder",
  });

if (process.env.NODE_ENV !== "production") {
  globalForDb.__arenaNextJsPostgresqlPool = pool;
}

export const db = drizzle(pool);
