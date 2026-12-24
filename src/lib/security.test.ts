import { describe, expect, it } from "vitest";
import { createOtp, hashOtp, safeEqual } from "./security";
process.env.AUTH_SECRET = "test-only-secret-longer-than-thirty-two-characters";
describe("OTP security primitives", () => {
  it("creates exactly six numeric digits", () => {
    for (let i = 0; i < 100; i++) expect(createOtp()).toMatch(/^\d{6}$/);
  });
  it("hashes codes in a purpose and account scoped way", () => {
    const v = hashOtp("a@example.test", "VERIFY_EMAIL", "123456");
    expect(v).not.toContain("123456");
    expect(hashOtp("a@example.test", "RESET_PASSWORD", "123456")).not.toBe(v);
    expect(hashOtp("b@example.test", "VERIFY_EMAIL", "123456")).not.toBe(v);
  });
  it("compares hashes without accepting mismatches", () => {
    expect(safeEqual("abcd", "abcd")).toBe(true);
    expect(safeEqual("abcd", "abce")).toBe(false);
    expect(safeEqual("abc", "abcd")).toBe(false);
  });
});
