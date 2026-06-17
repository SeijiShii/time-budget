import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { AccountPage } from "./AccountPage";
import { api } from "@/lib/api";
import * as guest from "@/features/auth/guest";

vi.mock("@/lib/api", () => ({
  api: { deleteAllData: vi.fn() },
}));

function renderPage(onComplete = vi.fn()) {
  render(
    <MemoryRouter>
      <AccountPage onComplete={onComplete} />
    </MemoryRouter>,
  );
  return onComplete;
}

describe("AccountPage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("削除ボタンは理解チェック前は無効", () => {
    renderPage();
    expect(screen.getByRole("button", { name: "全データを削除する" })).toBeDisabled();
  });

  it("理解チェック後に有効化される", async () => {
    renderPage();
    await userEvent.click(screen.getByRole("checkbox"));
    expect(screen.getByRole("button", { name: "全データを削除する" })).toBeEnabled();
  });

  it("削除実行で API 呼び出し → ゲスト id 破棄 → onComplete", async () => {
    vi.mocked(api.deleteAllData).mockResolvedValue({ deletedEntries: 3, deletedActivities: 1 });
    const clearSpy = vi.spyOn(guest, "clearGuestId").mockImplementation(() => {});
    const onComplete = renderPage();

    await userEvent.click(screen.getByRole("checkbox"));
    await userEvent.click(screen.getByRole("button", { name: "全データを削除する" }));

    expect(api.deleteAllData).toHaveBeenCalledOnce();
    expect(clearSpy).toHaveBeenCalledOnce();
    expect(onComplete).toHaveBeenCalledOnce();
  });

  it("削除失敗時はエラー表示し onComplete を呼ばない", async () => {
    vi.mocked(api.deleteAllData).mockRejectedValue(new Error("boom"));
    const onComplete = renderPage();

    await userEvent.click(screen.getByRole("checkbox"));
    await userEvent.click(screen.getByRole("button", { name: "全データを削除する" }));

    expect(await screen.findByRole("alert")).toBeInTheDocument();
    expect(onComplete).not.toHaveBeenCalled();
  });
});
