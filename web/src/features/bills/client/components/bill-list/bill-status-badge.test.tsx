// @vitest-environment jsdom
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { BillStatusBadge } from "./bill-status-badge";

describe("BillStatusBadge", () => {
  it("reported は「報告」と表示する", () => {
    render(<BillStatusBadge status="reported" />);

    expect(screen.getByText("報告")).toBeDefined();
    expect(screen.queryByText("専決処分報告")).toBeNull();
  });

  it.each([
    ["submitted", "上程済み"],
    ["in_committee", "委員会審査中"],
    ["plenary_session", "本会議採決中"],
    ["approved", "可決"],
    ["rejected", "否決"],
    ["adopted", "採択"],
    ["partially_adopted", "趣旨採択"],
    ["preparing", "議案上程前"],
  ] as const)("%s は「%s」と表示する", (status, expected) => {
    render(<BillStatusBadge status={status} />);

    expect(screen.getByText(expected)).toBeDefined();
  });
});
