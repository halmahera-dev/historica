import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  dailyQuestionLimit,
  defaultDailyQuestions,
  isOverDailyLimit,
} from "../agent/lib/daily-limit";

void describe("daily question limit", () => {
  void it("reads a whole positive number from the environment", () => {
    assert.equal(dailyQuestionLimit("20"), 20);
    assert.equal(dailyQuestionLimit(" 75 "), 75);
  });

  void it("falls back to the default when the value is missing or not usable", () => {
    for (const raw of [undefined, "", "abc", "0", "-3", "2.5"]) {
      assert.equal(dailyQuestionLimit(raw), defaultDailyQuestions);
    }
  });

  void it("lets the last allowed question through and stops the one after it", () => {
    assert.equal(isOverDailyLimit(50, 50), false);
    assert.equal(isOverDailyLimit(51, 50), true);
  });
});
