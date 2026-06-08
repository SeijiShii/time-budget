import { describe, it, expect, vi } from "vitest";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { EntryForm } from "./EntryForm";

const setTime = async (label: string, hh: string, mm: string) => {
  await userEvent.click(screen.getByRole("button", { name: `${label}を選ぶ` }));
  const dialog = screen.getByRole("dialog", { name: `${label}の時刻選択` });
  await userEvent.click(
    within(within(dialog).getByRole("list", { name: "時" })).getByRole(
      "button",
      { name: hh },
    ),
  );
  await userEvent.click(
    within(within(dialog).getByRole("list", { name: "分" })).getByRole(
      "button",
      { name: mm },
    ),
  );
  await userEvent.click(within(dialog).getByRole("button", { name: "決定" }));
};

describe("EntryForm", () => {
  it("提案ムードが prefill 表示される", () => {
    render(
      <EntryForm
        activityName="ジョギング"
        suggestedMood="good"
        onSubmit={() => {}}
      />,
    );
    expect(screen.getByRole("radio", { name: "良い" })).toBeChecked();
  });

  it("開始+終了を入れると経過が自動算出(自動バッジ)", async () => {
    render(
      <EntryForm
        activityName="散歩"
        defaultDate="2026-05-01"
        onSubmit={() => {}}
      />,
    );
    await setTime("開始", "09", "00");
    await setTime("終了", "10", "00");
    expect(screen.getByLabelText("経過時間(自動)")).toHaveTextContent("60");
  });

  it("経過のみ入力で記録(submit payload)", async () => {
    const onSubmit = vi.fn();
    render(
      <EntryForm
        activityName="読書"
        defaultDate="2026-05-01"
        suggestedMood="normal"
        onSubmit={onSubmit}
      />,
    );
    await userEvent.click(screen.getByRole("radio", { name: "とても良い" }));
    await userEvent.click(screen.getByRole("button", { name: /記録する/ }));
    expect(onSubmit).toHaveBeenCalledTimes(1);
    const v = onSubmit.mock.calls[0]![0];
    expect(v).toMatchObject({
      durationMin: 30,
      mood: "very_good",
      loggedDate: "2026-05-01",
      startedAt: null,
    });
  });

  it("終了<開始 はエラー表示 + submit 無効", async () => {
    const onSubmit = vi.fn();
    render(
      <EntryForm
        activityName="x"
        defaultDate="2026-05-01"
        onSubmit={onSubmit}
      />,
    );
    await setTime("開始", "10", "00");
    await setTime("終了", "09", "00");
    expect(screen.getByText("終了は開始より後に")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: /記録する/ }));
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("O59: 記録するの素早い2連打でも onSubmit は1回だけ", async () => {
    let resolve!: () => void;
    const onSubmit = vi.fn(() => new Promise<void>((r) => (resolve = r)));
    render(
      <EntryForm
        activityName="瞑想"
        defaultDate="2026-05-01"
        onSubmit={onSubmit}
      />,
    );
    const btn = screen.getByRole("button", { name: /記録する/ });
    await userEvent.click(btn);
    await userEvent.click(btn);
    expect(onSubmit).toHaveBeenCalledTimes(1);
    resolve();
  });
});
