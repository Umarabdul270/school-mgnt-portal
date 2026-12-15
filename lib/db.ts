import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "@/db/schema";

// Postgres connection string (Drizzle uses the pure-JS `postgres` driver, so no
// native binaries are required — it builds and runs anywhere, including Vercel).
const connectionString =
  process.env.DATABASE_URL ?? "postgresql://localhost:5432/school_mgnt";

// Reuse a single postgres client across hot reloads in development to avoid
// exhausting connections.
const globalForDb = globalThis as unknown as {
  client?: ReturnType<typeof postgres>;
};

const client = globalForDb.client ?? postgres(connectionString, { max: 10 });
if (process.env.NODE_ENV !== "production") {
  globalForDb.client = client;
}

export const db = drizzle(client, { schema });
export { client };
