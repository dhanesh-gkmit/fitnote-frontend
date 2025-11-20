import { describe, it, expect } from "vitest";

// Utility function for formatting arrays (used in PastWorkoutsPage)
export const formatArray = (arr) => {
  if (!Array.isArray(arr) || arr.length === 0) return "-";
  return arr.join(" / ");
};

describe("formatArray utility", () => {
  it("should format array with values", () => {
    expect(formatArray([1, 2, 3])).toBe("1 / 2 / 3");
    expect(formatArray(["a", "b", "c"])).toBe("a / b / c");
  });

  it('should return "-" for empty array', () => {
    expect(formatArray([])).toBe("-");
  });

  it('should return "-" for null', () => {
    expect(formatArray(null)).toBe("-");
  });

  it('should return "-" for undefined', () => {
    expect(formatArray(undefined)).toBe("-");
  });

  it('should return "-" for non-array', () => {
    expect(formatArray("not an array")).toBe("-");
    expect(formatArray(123)).toBe("-");
    expect(formatArray({})).toBe("-");
  });

  it("should handle single element array", () => {
    expect(formatArray([5])).toBe("5");
  });

  it("should handle array with mixed types", () => {
    expect(formatArray([1, "two", 3])).toBe("1 / two / 3");
  });
});
