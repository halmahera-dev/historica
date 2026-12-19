import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { componentMetadata } from "@workspace/answer/spec";

import { buildSystemPrompt } from "../agent/prompt";

void describe("system prompt", () => {
  void it("names every registered OpenUI component and requires OpenUI Lang", () => {
    const prompt = buildSystemPrompt();
    assert.ok(prompt.includes("You are Historica"));
    assert.ok(prompt.includes("root = Spread("));
    for (const name of Object.keys(componentMetadata)) {
      assert.ok(prompt.includes(name));
    }
  });
});
