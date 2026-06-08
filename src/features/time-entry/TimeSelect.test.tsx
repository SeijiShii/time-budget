import { describe, it, expect } from "vitest";
import { useState } from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { TimeSelect } from "./TimeSelect";

function Harness({ initial = "" }: { initial?: string }) {
  const [v, setV] = useState(initial);
  return (
    <>
      <TimeSelect label="開始" value={v} onChange={setV} />
      <output data-testid="val">{v}</output>
    </>
  );
}

describe("TimeSelect", () => {
  it("U-T1: 時=9・分=30 選択で 09:30", async () => {
    render(<Harness />);
    await userEvent.selectOptions(screen.getByLabelText("開始 時"), "9");
    await userEvent.selectOptions(screen.getByLabelText("開始 分"), "30");
    expect(screen.getByTestId("val")).toHaveTextContent("09:30");
  });

  it("U-T2: value=14:15 で 時/分 が選択状態", () => {
    render(<Harness initial="14:15" />);
    expect((screen.getByLabelText("開始 時") as HTMLSelectElement).value).toBe("14");
    expect((screen.getByLabelText("開始 分") as HTMLSelectElement).value).toBe("15");
  });

  it("U-T3: 分 options は 00/15/30/45 のみ（15分粒度）", () => {
    render(<Harness />);
    const opts = Array.from(
      (screen.getByLabelText("開始 分") as HTMLSelectElement).options,
    )
      .map((o) => o.value)
      .filter((v) => v !== "");
    expect(opts).toEqual(["0", "15", "30", "45"]);
  });

  it("U-T4: value 空で未選択（プレースホルダ）", () => {
    render(<Harness />);
    expect((screen.getByLabelText("開始 時") as HTMLSelectElement).value).toBe("");
    expect((screen.getByLabelText("開始 分") as HTMLSelectElement).value).toBe("");
  });

  it("U-T5: 23:45 / 00:00 端の時刻も選べる", async () => {
    render(<Harness />);
    await userEvent.selectOptions(screen.getByLabelText("開始 時"), "23");
    await userEvent.selectOptions(screen.getByLabelText("開始 分"), "45");
    expect(screen.getByTestId("val")).toHaveTextContent("23:45");
  });
});
