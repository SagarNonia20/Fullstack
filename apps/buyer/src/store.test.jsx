import { describe, it, expect } from "vitest";
import { formatINR } from "@cartnest/shared";

describe("CartNest formatting", () => {
  it("formats integer paise as INR", () => {
    expect(formatINR(1849900)).toContain("18,499");
  });
});
