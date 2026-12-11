import { attachDatabasePool } from "@vercel/functions";
import { Pool } from "pg";

const globalForPg = globalThis;

export function getPool() {
  if (!process.env.DATABASE_URL) {
    throw new Error("DATABASE_URL environment variable is not set");
  }
  if (!globalForPg.__pgPool) {
    globalForPg.__pgPool = new Pool({
      connectionString: process.env.DATABASE_URL,
    });
    attachDatabasePool(globalForPg.__pgPool);
  }
  return globalForPg.__pgPool;
}

export function formatUser(row) {
  return {
    id: String(row.id),
    name: row.name,
    email: row.email,
    phone: row.phone,
    address: row.address,
    message: row.message,
  };
}

export function parseBody(req) {
  if (!req.body) return {};
  return typeof req.body === "string" ? JSON.parse(req.body) : req.body;
}
