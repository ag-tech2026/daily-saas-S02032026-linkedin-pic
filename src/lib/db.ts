import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import * as schema from "@/db/schema";

// Use HTTP driver (not WebSocket) for serverless compatibility
const sql = neon(process.env.POSTGRES_URL!);

export const db = drizzle(sql, { schema });
