import { describe, expect, it } from "vitest";
import { predictRequestSchema, registerSchema } from "@/lib/schemas";
import { escapeRegex, parsePositiveInt } from "@/lib/utils";

describe("registerSchema", () => {
  it("normalises email and accepts a valid payload", () => {
    const r = registerSchema.parse({ name: " Ali ", email: " ALI@Example.COM ", password: "longenough" });
    expect(r.email).toBe("ali@example.com");
    expect(r.name).toBe("Ali");
  });

  it("rejects short passwords, bad emails and >72 char passwords", () => {
    expect(registerSchema.safeParse({ name: "a", email: "a@b.co", password: "short" }).success).toBe(false);
    expect(registerSchema.safeParse({ name: "a", email: "nope", password: "longenough" }).success).toBe(false);
    expect(registerSchema.safeParse({ name: "a", email: "a@b.co", password: "x".repeat(73) }).success).toBe(false);
  });
});

describe("predictRequestSchema", () => {
  it("enforces story length bounds", () => {
    expect(predictRequestSchema.safeParse({ story: "short" }).success).toBe(false);
    expect(predictRequestSchema.safeParse({ story: "x".repeat(3001) }).success).toBe(false);
    expect(predictRequestSchema.safeParse({ story: "x".repeat(50) }).success).toBe(true);
  });

  it("rejects non-string stories", () => {
    expect(predictRequestSchema.safeParse({ story: { $ne: "" } }).success).toBe(false);
  });
});

describe("escapeRegex", () => {
  it("neutralises regex metacharacters", () => {
    const evil = "(a+)+$";
    expect(new RegExp(escapeRegex(evil)).test("(a+)+$")).toBe(true);
    expect(escapeRegex(".*")).toBe("\\.\\*");
  });
});

describe("parsePositiveInt", () => {
  it("falls back for junk and negatives", () => {
    expect(parsePositiveInt("abc")).toBe(1);
    expect(parsePositiveInt("-4")).toBe(1);
    expect(parsePositiveInt(null)).toBe(1);
    expect(parsePositiveInt("3")).toBe(3);
  });
});
