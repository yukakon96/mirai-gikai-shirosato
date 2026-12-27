// @vitest-environment jsdom
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { BillStatusProgress } from "./bill-status-progress";

// バッジの下向き三角形は進捗バーを指すので、バーを出さないときは付かない
function countPointers(container: HTMLElement): number {
  return container.querySelectorAll('[style*="border-top"]').length;
}

describe("BillStatusProgress", () => {
  it("reported は進捗バーを出さず、状態と備考だけを出す", () => {
    const { container } = render(
      <BillStatusProgress
        status="reported"
        statusNote="議会への報告です。採決はしません"
      />
    );

    expect(screen.getByText("報告")).toBeDefined();
    expect(screen.getByText("議会への報告です。採決はしません")).toBeDefined();
    // 議案上程→可決/否決のステップは出ない
    expect(screen.queryByText("議案 上程")).toBeNull();
    expect(screen.queryByText("可決 /否決")).toBeNull();
    // バーを指す下向き三角形も出さない
    expect(countPointers(container)).toBe(0);
  });

  it("approved は進捗バーと下向き三角形を出す", () => {
    const { container } = render(<BillStatusProgress status="approved" />);

    expect(countPointers(container)).toBe(1);
    expect(screen.getByText("可決")).toBeDefined();
    expect(screen.getByText("議案 上程")).toBeDefined();
    expect(screen.getByText("可決 /否決")).toBeDefined();
  });

  it("adopted は「採択」と進捗バーを出す", () => {
    render(<BillStatusProgress status="adopted" />);

    expect(screen.getByText("採択")).toBeDefined();
    expect(screen.getByText("可決 /否決")).toBeDefined();
  });
});
