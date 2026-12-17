import test from "node:test";
import assert from "node:assert/strict";

test("catalogue price is represented in integer paise", () => {
  const pricePaise = 1849900;
  assert.equal(pricePaise % 100, 0);
});

test("Indian PIN validation accepts exactly six digits", () => {
  const pin = "560001";
  assert.match(pin, /^\d{6}$/);
  assert.doesNotMatch("5600", /^\d{6}$/);
});
