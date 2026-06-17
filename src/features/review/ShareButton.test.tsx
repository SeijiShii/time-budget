import { describe, it, expect, vi, afterEach } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ShareButton, APP_URL } from "./ShareButton";

afterEach(() => {
  vi.restoreAllMocks();
  // navigator.share をテスト間でリセット
  // @ts-expect-error - テスト用クリーンアップ
  delete navigator.share;
});

describe("ShareButton", () => {
  it("navigator.share があれば OS シェアシートを URL 付きで呼ぶ", async () => {
    const share = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "share", {
      value: share,
      configurable: true,
    });

    render(<ShareButton summary="今月は3時間記録しました。" />);
    await userEvent.click(screen.getByRole("button", { name: "シェアする" }));

    expect(share).toHaveBeenCalledOnce();
    const arg = share.mock.calls[0]![0] as { url: string; text: string };
    expect(arg.url).toBe(APP_URL);
    expect(arg.text).toContain(APP_URL);
  });

  it("navigator.share が無ければクリップボードへコピーし表示が変わる", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", {
      value: { writeText },
      configurable: true,
    });

    render(<ShareButton summary="今週は1時間記録しました。" />);
    await userEvent.click(screen.getByRole("button", { name: "シェアする" }));

    expect(writeText).toHaveBeenCalledOnce();
    expect(writeText.mock.calls[0]![0]).toContain(APP_URL);
    expect(
      await screen.findByRole("button", { name: "コピーしました" }),
    ).toBeInTheDocument();
  });
});
