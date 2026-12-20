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
  create table if not exists usage_day (
    user_id text not null,
    day date not null,
    questions integer not null default 0,
    input_tokens bigint not null default 0,
    cached_tokens bigint not null default 0,
    output_tokens bigint not null default 0,
    primary key (user_id, day)
  );
`);

await database.end();
console.log("Database is ready.");
