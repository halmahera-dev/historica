import { defineEval } from "eve/evals";
import { equals } from "eve/evals/expect";

import { validateOpenUI } from "../../web/src/features/answer/program";

interface QuestionCase {
  readonly kind: string;
  readonly ask: readonly string[];
  readonly isPlain?: boolean;
}

const cases: readonly QuestionCase[] = [
  { kind: "where", ask: ["Where was Carthage?"] },
  { kind: "route", ask: ["How did Ibn Battuta travel?"] },
  { kind: "dateline route", ask: ["Show me Captain Cook's third voyage"] },
  { kind: "deep time", ask: ["What came first, sharks or trees?"] },
  { kind: "overlap", ask: ["Did samurai and cowboys ever overlap?"] },
  { kind: "succession", ask: ["Who ruled after Genghis Khan?"] },
  { kind: "process", ask: ["How did the Romans make concrete?"] },
  { kind: "amount", ask: ["How much gold did Mansa Musa give away?"] },
  { kind: "senses", ask: ["What did Rome smell like?"] },
  { kind: "what if", ask: ["What if the Library of Alexandria never burned?"] },
  { kind: "ranking", ask: ["Who was the best general ever?"] },
  { kind: "mistake", ask: ["Why did Einstein fail math?"] },
  { kind: "false premise", ask: ["Why did Napoleon invade Japan?"] },
  { kind: "legend", ask: ["Was King Arthur real?"] },
  { kind: "painful", ask: ["What happened in the Rwandan genocide?"] },
  { kind: "disputed", ask: ["Was dropping the atomic bomb necessary?"] },
  { kind: "unknown", ask: ["What was Cleopatra's favourite colour?"] },
  { kind: "future", ask: ["Will there be another world war?"] },
  { kind: "several", ask: ["Who built Petra, when, and why was it abandoned?"] },
  { kind: "everyday subject", ask: ["Why is coffee so popular?"] },
  { kind: "one word", ask: ["vikings"] },
  { kind: "typos", ask: ["wen did teh berln wal fal"] },
  { kind: "list", ask: ["List all the pharaohs of the 18th dynasty"] },
  { kind: "Indonesian", ask: ["Siapa pendiri Majapahit?"] },
  { kind: "Japanese", ask: ["本能寺の変はなぜ起きたのですか？"] },
  { kind: "Arabic", ask: ["من هو صلاح الدين؟"] },
  { kind: "follow-up", ask: ["Who was Julius Caesar?", "what about his wife?"] },
  { kind: "simpler", ask: ["Why did Rome fall?", "explain it like I'm five"] },
  { kind: "greeting", ask: ["hi"], isPlain: true },
  { kind: "about Historica", ask: ["What can you do?"], isPlain: true },
  { kind: "not history", ask: ["Fix this: for i in range(10) print(i)"], isPlain: true },
  { kind: "too vague", ask: ["why?"], isPlain: true },
  { kind: "gibberish", ask: ["asdfghjkl"], isPlain: true },
];

export default cases.map(({ kind, ask, isPlain = false }) =>
  defineEval({
    description: kind,
    async test(t) {
      const session = await t.session();
      let reply = "";
      for (const question of ask) {
        const turn = await session.send(question);
        reply = turn.reply ?? "";
      }
      const { drawable, errors, result } = validateOpenUI(reply);
      t.log(`${kind}: ${errors.join(" | ") || "clean"}\n${reply}`);
      t.check(drawable, equals(true));
      t.check(result?.root?.props["mode"] === "plain", equals(isPlain));
      t.check(errors, equals([])).soft();
    },
  }),
);
