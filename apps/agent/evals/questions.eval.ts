import { defineEval } from "eve/evals";
import { equals, satisfies } from "eve/evals/expect";

import { beatVisuals, validateOpenUI } from "@workspace/answer/program";
import { visualTierByName } from "@workspace/answer/spec";

interface QuestionCase {
  readonly kind: string;
  readonly ask: readonly string[];
  readonly isPlain?: boolean;
}

function countGraphicVisuals(visuals: readonly string[]): number {
  return visuals.filter((name) => visualTierByName[name] === "graphic").length;
}

function countEditorialVisuals(visuals: readonly string[]): number {
  return visuals.filter((name) => visualTierByName[name] === "editorial").length;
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
      const visuals = beatVisuals(result);
      t.log(`${kind}: ${visuals.join(" -> ")}\n${errors.join(" | ") || "clean"}\n${reply}`);
      t.check(drawable, equals(true));
      t.check(result?.root?.props["mode"] === "plain", equals(isPlain));
      t.check(
        visuals,
        satisfies<readonly string[]>(
          (names) => isPlain || countGraphicVisuals(names) >= 2,
          "at least two graphic visuals",
        ),
      ).soft();
      t.check(
        visuals,
        satisfies<readonly string[]>(
          (names) => countEditorialVisuals(names) <= 1,
          "at most one editorial card",
        ),
      ).soft();
      t.check(errors, equals([])).soft();
    },
  }),
);
