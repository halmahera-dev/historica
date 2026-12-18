import { Pool } from "pg";

const database = new Pool({
  connectionString: process.env.DATABASE_URL_UNPOOLED ?? process.env.DATABASE_URL,
});

await database.query(`
  create table if not exists chat (
    id text not null,
    user_id text not null,
    question text not null,
    title text,
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now(),
    primary key (user_id, id)
  );
  create index if not exists chat_recent on chat (user_id, updated_at desc);
`);

await database.end();
console.log("Database is ready.");
