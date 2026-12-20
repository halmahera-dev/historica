import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { pickModel } from "../agent/lib/model";

function modelIdOf(selection: ReturnType<typeof pickModel>): string {
  if (typeof selection === "string") return selection;
  const { model } = selection;
  return typeof model === "string" ? model : model.modelId;
}

void describe("model choice", () => {
  void it("prefers Muse Ember over every other key, because it costs the least", () => {
    const selection = pickModel({
      META_API_KEY: "meta",
      ANTHROPIC_API_KEY: "anthropic",
      GOOGLE_GENERATIVE_AI_API_KEY: "google",
      OPENROUTER_API_KEY: "openrouter",
    });
    assert.equal(modelIdOf(selection), "muse-ember-1.1");
    assert.ok(typeof selection !== "string");
    assert.equal(selection.reasoning, "minimal");
    assert.deepEqual(selection.modelOptions?.providerOptions?.["meta"], {
      promptCacheKey: "historica-answer",
      promptCacheRetention: "24h",
    });
  });

  void it("lets SAGA_MODEL override every key", () => {
    assert.equal(
      modelIdOf(pickModel({ SAGA_MODEL: "custom/model", META_API_KEY: "meta" })),
      "custom/model",
    );
  });

  void it("ignores keys that are only whitespace", () => {
    assert.equal(
      modelIdOf(pickModel({ META_API_KEY: "  ", GOOGLE_GENERATIVE_AI_API_KEY: "google" })),
      "gemini-3.5-flash-lite",
    );
  });

  void it("falls back to the gateway model when no key is set", () => {
    assert.equal(modelIdOf(pickModel({})), "deepseek/deepseek-v4.1-flash-1017");
  });
});
