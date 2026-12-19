import { Pool } from "pg";

/** The Postgres pool for accounts and the chat list. It connects on the first query. */
export const database = new Pool({ connectionString: process.env.DATABASE_URL });

database.on("error", (error) => {
  console.error("An idle Postgres connection failed.", error);
});
