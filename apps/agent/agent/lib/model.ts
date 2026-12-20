import type { ModelSelection } from "eve/models";

import { google } from "@ai-sdk/google";
import { meta } from "@ai-sdk/meta";
import { openrouter } from "@openrouter/ai-sdk-provider";
import { anthropic } from "eve/models/anthropic";

type Env = Readonly<Record<string, string | undefined>>;

const gatewayFallback = "deepseek/deepseek-v4.1-flash-1017";

/**
 * How Muse Ember is called. Muse always reasons and defaults to its highest effort, which delays the
 * first word and bills as output, so it runs at `minimal`. Meta caches the shared prefix (system
 * prompt, then the chat so far) by itself: one key for every session keeps requests on the cache
 * that holds the system prompt, and 24 hours keeps a chat's history cached between visits.
 * https://dev.meta.ai/docs/prompt-caching
 */
export const museEmber: ModelSelection = {
  model: meta("muse-ember-1.1"),
  reasoning: "minimal",
  modelContextWindowTokens: 1_048_576,
  modelOptions: {
    providerOptions: {
      meta: { promptCacheKey: "historica-answer", promptCacheRetention: "24h" },
    },
  },
};

function has(env: Env, key: string): boolean {
  return (env[key]?.trim() ?? "") !== "";
}

/**
 * The model for the next call, first match wins: `SAGA_MODEL`, then Muse Ember 1.1 (the cheapest),
 * Claude Sonnet 4.5, Gemini 3.5 Flash-Lite, DeepSeek through OpenRouter, and otherwise DeepSeek by
 * its gateway id.
 */
export function pickModel(env: Env): ModelSelection | string {
  const customModel = env["SAGA_MODEL"]?.trim();
  if (customModel) {
    return { model: customModel, modelContextWindowTokens: 128_000 };
  }
  if (has(env, "META_API_KEY")) {
    return museEmber;
  }
  if (has(env, "ANTHROPIC_API_KEY")) {
    return { model: anthropic("claude-sonnet-4-5"), modelContextWindowTokens: 200_000 };
  }
  if (has(env, "GOOGLE_GENERATIVE_AI_API_KEY")) {
    return { model: google("gemini-3.5-flash-lite"), modelContextWindowTokens: 1_048_576 };
  }
  if (has(env, "OPENROUTER_API_KEY")) {
    return { model: openrouter(gatewayFallback), modelContextWindowTokens: 1_048_576 };
  }
  return gatewayFallback;
}
