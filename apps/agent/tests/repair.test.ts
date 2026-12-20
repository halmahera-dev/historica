import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { maxRepairAttempts, nextRepairStep } from "../agent/lib/repair";

void describe("when a reply gets rewritten", () => {
  void it("keeps a reply that can be drawn, even when its writing breaks a rule", () => {
    assert.equal(nextRepairStep({ drawable: true }, 0), "ok");
    assert.equal(nextRepairStep({ drawable: true }, maxRepairAttempts), "ok");
  });

  void it("asks again only for a reply that can't be drawn, up to the limit", () => {
    assert.equal(nextRepairStep({ drawable: false }, 0), "repair");
    assert.equal(nextRepairStep({ drawable: false }, maxRepairAttempts - 1), "repair");
    assert.equal(nextRepairStep({ drawable: false }, maxRepairAttempts), "exhausted");
  });
});
