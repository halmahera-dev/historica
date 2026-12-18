import { defineInstructions } from "eve/instructions";

import { buildSystemPrompt } from "../../web/src/features/answer/spec";

export default defineInstructions({ content: buildSystemPrompt() });
