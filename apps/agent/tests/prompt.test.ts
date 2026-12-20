import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { componentMetadata, visualTierByName } from "@workspace/answer/spec";

import { buildSystemPrompt, routingTree } from "../agent/prompt";

const componentNames = new Set(Object.keys(componentMetadata));
const isEditorial = (name: string): boolean => visualTierByName[name] === "editorial";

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

  void it("tells the agent to use at least 2 graphic visuals and at most 1 editorial card", () => {
    const prompt = buildSystemPrompt();
    assert.ok(prompt.includes("at least 2 of the 3 Beats MUST use graphic visuals"));
    assert.ok(prompt.includes("at most 1 editorial card"));
  });

  void it("routes every question to at least 2 graphic visuals and at most 1 editorial card", () => {
    const routes = routingTree.map(routeSlots).filter((slots) => slots.length === 3);
    assert.ok(routes.length >= 15);
    for (const slots of routes) {
      const editorialSlots = slots.filter((names) => names.some(isEditorial));
      assert.ok(
        editorialSlots.length <= 1,
        `more than one editorial slot: ${slots.map((names) => names.join("/")).join(" -> ")}`,
      );
    }
  });
});
