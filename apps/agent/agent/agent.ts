import { google } from "@ai-sdk/google";
import { meta } from "@ai-sdk/meta";
import { openrouter } from "@openrouter/ai-sdk-provider";
import { defineAgent } from "eve";
import { defineDynamic } from "eve/models";
import { anthropic } from "eve/models/anthropic";

export default defineAgent({
  defaultTools: false,
  limits: { sessionTimeoutMs: false },
  experimental: { workflow: { retention: "default" } },
  model: defineDynamic(() => {
    const customModel = process.env.SAGA_MODEL?.trim();
    if (customModel) {
      return { model: customModel, modelContextWindowTokens: 128_000 };
    }
    if (process.env.ANTHROPIC_API_KEY?.trim()) {
      return { model: anthropic("claude-sonnet-4-5"), modelContextWindowTokens: 200_000 };
    }
    if (process.env.META_API_KEY?.trim()) {
      return {
        model: meta("muse-ember-1.1"),
        reasoning: "minimal",
        modelContextWindowTokens: 1_048_576,
      };
    }
    if (process.env.GOOGLE_GENERATIVE_AI_API_KEY?.trim()) {
      return { model: google("gemini-3.5-flash-lite"), modelContextWindowTokens: 1_048_576 };
    }
    if (process.env.OPENROUTER_API_KEY?.trim()) {
      return {
        model: openrouter("deepseek/deepseek-v4.1-flash-1017"),
        modelContextWindowTokens: 1_048_576,
      };
    }
    return "deepseek/deepseek-v4.1-flash-1017";
  }),
});
