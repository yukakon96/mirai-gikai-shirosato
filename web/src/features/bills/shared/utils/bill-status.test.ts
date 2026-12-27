import { describe, expect, it } from "vitest";
import { getCardStatusLabel, getStatusVariant } from "./bill-status";

describe("getCardStatusLabel", () => {
  it.each([
    ["submitted", "議会審議中"],
    ["in_committee", "議会審議中"],
    ["plenary_session", "議会審議中"],
  ] as const)("審議中ステータス %s → %s", (status, expected) => {
    expect(getCardStatusLabel(status)).toBe(expected);
  });

  it("approved → 可決", () => {
    expect(getCardStatusLabel("approved")).toBe("可決");
  });

  it("rejected → 否決", () => {
    expect(getCardStatusLabel("rejected")).toBe("否決");
  });

  it("reported → 報告", () => {
    expect(getCardStatusLabel("reported")).toBe("報告");
  });

  it("adopted → 採択", () => {
    expect(getCardStatusLabel("adopted")).toBe("採択");
  });

  it("partially_adopted → 趣旨採択", () => {
    expect(getCardStatusLabel("partially_adopted")).toBe("趣旨採択");
  });

  it("preparing → 議案上程前", () => {
    expect(getCardStatusLabel("preparing")).toBe("議案上程前");
  });
});

describe("getStatusVariant", () => {
  it.each([
    ["submitted", "light"],
    ["in_committee", "light"],
    ["plenary_session", "light"],
  ] as const)("審議中ステータス %s → %s", (status, expected) => {
    expect(getStatusVariant(status)).toBe(expected);
  });

  it("approved → default", () => {
    expect(getStatusVariant("approved")).toBe("default");
  });

  it("rejected → dark", () => {
    expect(getStatusVariant("rejected")).toBe("dark");
  });

  it("reported → default", () => {
    expect(getStatusVariant("reported")).toBe("default");
  });

  it.each([
    ["adopted", "default"],
    ["partially_adopted", "default"],
  ] as const)("%s → %s", (status, expected) => {
    expect(getStatusVariant(status)).toBe(expected);
  });

  it("preparing → muted", () => {
    expect(getStatusVariant("preparing")).toBe("muted");
  });
});
