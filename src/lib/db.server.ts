import { neon } from "@neondatabase/serverless";

const DATABASE_URL = process.env.DATABASE_URL;

if (!DATABASE_URL) {
  throw new Error("Missing DATABASE_URL environment variable. Set it in Vercel/`.env.local`.");
}

// Server-only Neon SQL client. Load inside server handlers:
// const { sql } = await import("@/lib/db.server");
export const sql = neon(DATABASE_URL);
