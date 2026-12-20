import { defineAgent } from "eve";
import { defineDynamic } from "eve/models";

import { pickModel } from "./lib/model";

export default defineAgent({
  defaultTools: false,
  limits: { sessionTimeoutMs: false },
  experimental: { workflow: { retention: "default" } },
  model: defineDynamic(() => pickModel(process.env)),
});
