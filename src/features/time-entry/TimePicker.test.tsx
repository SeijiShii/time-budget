import { describe, it, expect } from "vitest";
import { useState } from "react";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { TimePicker } from "./TimePicker";

function Harness({ initial = "" }: { initial?: string }) {
  const [v, setV] = useState(initial);
  return (
    <>
      <TimePicker label="開始" value={v} onChange={setV} />
      <output data-testid="val">{v}</output>
    </>
  );
}

const pickTime = async (hh: string, mm: string) => {
  await userEvent.click(screen.getByRole("button", { name: "開始を選ぶ" }));
  const dialog = screen.getByRole("dialog", { name: "開始の時刻選択" });
  await userEvent.click(
    within(within(dialog).getByRole("list", { name: "時" })).getByRole("button", { name: hh }),
  );
  await userEvent.click(
    within(within(dialog).getByRole("list", { name: "分" })).getByRole("button", { name: mm }),
  );
  await userEvent.click(within(dialog).getByRole("button", { name: "決定" }));
};

describe("TimePicker", () => {
  it("時+分を選んで決定すると HH:MM", async () => {
    render(<Harness />);
    await pickTime("09", "30");
    expect(screen.getByTestId("val")).toHaveTextContent("09:30");
    // 決定でポップオーバーが閉じる
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("分は 00/15/30/45 のみ（15分粒度）", async () => {
    render(<Harness />);
    await userEvent.click(screen.getByRole("button", { name: "開始を選ぶ" }));
    const minCol = within(screen.getByRole("dialog")).getByRole("list", { name: "分" });
    const labels = within(minCol)
      .getAllByRole("button")
      .map((b) => b.textContent);
    expect(labels).toEqual(["00", "15", "30", "45"]);
  });

  it("✕ で値をクリア", async () => {
    render(<Harness initial="14:15" />);
    expect(screen.getByRole("button", { name: "開始を選ぶ" })).toHaveTextContent("14:15");
    await userEvent.click(screen.getByRole("button", { name: "開始をクリア" }));
    expect(screen.getByTestId("val")).toHaveTextContent("");
    expect(screen.getByRole("button", { name: "開始を選ぶ" })).toHaveTextContent("時刻を選ぶ");
  });

  it("23:45 端の時刻も選べる", async () => {
    render(<Harness />);
    await pickTime("23", "45");
    expect(screen.getByTestId("val")).toHaveTextContent("23:45");
  });
});
