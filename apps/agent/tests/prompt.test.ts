import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { componentMetadata, wordCards } from "@workspace/answer/spec";

import { buildSystemPrompt, routingTree } from "../agent/prompt";

const componentNames = new Set(Object.keys(componentMetadata));
const wordCardNames = new Set<string>(wordCards);

function routeSlots(line: string): readonly (readonly string[])[] {
  return line
    .split("->")
    .slice(1)
    .map((slot) => (slot.match(/[A-Z][A-Za-z]+/g) ?? []).filter((name) => componentNames.has(name)))
    .filter((names) => names.length > 0);
}

void describe("system prompt", () => {
  void it("names every registered OpenUI component and requires OpenUI Lang", () => {
    const prompt = buildSystemPrompt();
    assert.ok(prompt.includes("You are Historica"));
    assert.ok(prompt.includes("root = Spread("));
    for (const name of Object.keys(componentMetadata)) {
      assert.ok(prompt.includes(name));
    }
  });

  void it("tells the agent to keep word cards rare", () => {
    const prompt = buildSystemPrompt();
    for (const name of wordCards) {
      assert.ok(prompt.includes(name));
    }
    assert.ok(prompt.includes("at most one word card"));
  });

  void it("routes every question to a picture first and at most one word card", () => {
    const routes = routingTree.map(routeSlots).filter((slots) => slots.length === 3);
    assert.ok(routes.length >= 15);
    for (const [opening = [], ...rest] of routes) {
      assert.deepEqual(
        opening.filter((name) => wordCardNames.has(name)),
        [],
        `opens on a word card: ${opening.join("/")}`,
      );
      const slotsWithWords = rest.filter((names) => names.some((name) => wordCardNames.has(name)));
      assert.ok(slotsWithWords.length <= 1, `more than one word card: ${rest.flat().join(", ")}`);
    }
  });
});
