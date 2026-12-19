import { defineInstructions } from "eve/instructions";

import { buildSystemPrompt } from "./prompt";

export default defineInstructions({ content: buildSystemPrompt() });
