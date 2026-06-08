import { describe, it, expect, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { SubmitButton } from "./SubmitButton";

describe("SubmitButton (O59)", () => {
  it("U-S1: 処理中の素早い2連打でも onSubmit は1回だけ", async () => {
    let resolve!: () => void;
    const onSubmit = vi.fn(() => new Promise<void>((r) => (resolve = r)));
    render(<SubmitButton onSubmit={onSubmit}>追加</SubmitButton>);
    const btn = screen.getByRole("button", { name: "追加" });
    await userEvent.click(btn); // 1回目で in-flight (pending)
    await userEvent.click(btn); // 処理中の2回目はガードで無視
    expect(onSubmit).toHaveBeenCalledTimes(1);
    resolve();
  });

  it("U-O1: 処理中は overlay（aria-busy）+ disabled", async () => {
    let resolve!: () => void;
    const onSubmit = () => new Promise<void>((r) => (resolve = r));
    const { container } = render(
      <SubmitButton onSubmit={onSubmit}>支援</SubmitButton>,
    );
    await userEvent.click(screen.getByRole("button", { name: "支援" }));
    await waitFor(() =>
      expect(container.querySelector('[aria-busy="true"]')).toBeTruthy(),
    );
    expect(screen.getByRole("button", { name: "支援" })).toBeDisabled();
    resolve();
    await waitFor(() =>
      expect(container.querySelector('[aria-busy="true"]')).toBeFalsy(),
    );
  });

  it("disabled 指定時は onSubmit を呼ばない", async () => {
    const onSubmit = vi.fn(() => Promise.resolve());
    render(
      <SubmitButton onSubmit={onSubmit} disabled>
        追加
      </SubmitButton>,
    );
    await userEvent.click(screen.getByRole("button", { name: "追加" }));
    expect(onSubmit).not.toHaveBeenCalled();
  });
});
