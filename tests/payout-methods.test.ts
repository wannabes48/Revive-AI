// Run with: npm test
import { test, describe } from "node:test";
import assert from "node:assert/strict";

import { payoutMethodSchema } from "../lib/validators";
import { maskDetails } from "../lib/utils";

describe("payoutMethodSchema", () => {
  test("accepts valid wise, payoneer, and paypal payout methods", () => {
    for (const type of ["wise", "payoneer", "paypal"] as const) {
      const result = payoutMethodSchema.safeParse({
        type,
        email: "contributor@example.com",
        label: "Primary USD",
      });
      assert.equal(result.success, true, `Expected ${type} to pass validation`);
      if (result.success) {
        assert.equal(result.data.type, type);
        assert.equal(result.data.email, "contributor@example.com");
      }
    }
  });

  test("rejects invalid PayPal email with a PayPal-specific message", () => {
    const result = payoutMethodSchema.safeParse({
      type: "paypal",
      email: "not-an-email",
    });
    assert.equal(result.success, false);
    if (!result.success) {
      const msg = result.error.issues[0]?.message;
      assert.equal(msg, "Please enter a valid PayPal email address");
    }
  });
});

describe("maskDetails", () => {
  test("masks email addresses for wise, payoneer, and paypal", () => {
    for (const type of ["wise", "payoneer", "paypal"]) {
      const masked = maskDetails(type, { email: "alexandra@example.com" });
      assert.equal(masked, "a***a@example.com");
    }
  });
});
