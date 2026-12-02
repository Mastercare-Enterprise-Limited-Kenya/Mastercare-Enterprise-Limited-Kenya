import {Pool} from "pg";

const globalForNeon = globalThis as unknown as {neonPool?: Pool};

export function getNeonPool() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) throw new Error("Neon DATABASE_URL is not configured.");
  if (!globalForNeon.neonPool) {
    globalForNeon.neonPool = new Pool({
      connectionString,
      max: 5,
      idleTimeoutMillis: 10_000,
      connectionTimeoutMillis: 8_000,
      ssl: {rejectUnauthorized: false}
    });
  }
  return globalForNeon.neonPool;
}
