import { canViewGender, normalizeGender } from "./gender";

test("normalizes only supported gender values", () => {
  expect(normalizeGender(" male ")).toBe("MALE");
  expect(normalizeGender("FEMALE")).toBe("FEMALE");
  expect(normalizeGender("other")).toBeNull();
  expect(normalizeGender(undefined)).toBeNull();
});

test("allows only valid opposite-gender profiles", () => {
  expect(canViewGender("MALE", "FEMALE")).toBe(true);
  expect(canViewGender("FEMALE", "MALE")).toBe(true);
  expect(canViewGender("MALE", "MALE")).toBe(false);
  expect(canViewGender("FEMALE", "FEMALE")).toBe(false);
  expect(canViewGender("MALE", "unknown")).toBe(false);
  expect(canViewGender(null, "FEMALE")).toBe(false);
});