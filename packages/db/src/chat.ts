import { database } from "./database";

/** A saved chat. The id is the agent's session id, which holds the messages. */
export interface ChatRecord {
  readonly id: string;
  readonly title: string | null;
  readonly question: string;
  readonly updatedAt: Date;
}

const maxQuestionLength = 500;
const maxListedChats = 50;

/** Saves a chat on its first turn and moves it to the top of the list on later ones. */
export async function recordChat(chat: {
  readonly id: string;
  readonly userId: string;
  readonly question: string;
}): Promise<void> {
  await database.query(
    `insert into chat (id, user_id, question) values ($1, $2, $3)
     on conflict (user_id, id) do update set updated_at = now()`,
    [chat.id, chat.userId, chat.question.slice(0, maxQuestionLength)],
  );
}

/** Names a chat once. Later answers leave the title alone. */
export async function titleChat(userId: string, id: string, title: string): Promise<void> {
  await database.query(
    "update chat set title = $3 where user_id = $1 and id = $2 and title is null",
    [userId, id, title],
  );
}

/** A person's chats, most recently used first. */
export async function listChats(userId: string): Promise<readonly ChatRecord[]> {
  const { rows } = await database.query<ChatRecord>(
    'select id, title, question, updated_at as "updatedAt" from chat where user_id = $1 order by updated_at desc limit $2',
    [userId, maxListedChats],
  );
  return rows;
}

/** Whether this person owns a chat with this id. */
export async function hasChat(userId: string, id: string): Promise<boolean> {
  const { rows } = await database.query("select 1 from chat where user_id = $1 and id = $2", [
    userId,
    id,
  ]);
  return rows.length > 0;
}
