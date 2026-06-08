import { describe, it, expect, vi } from "vitest";
import { renderHook, act, waitFor } from "@testing-library/react";
import { useSubmitGuard } from "./useSubmitGuard";

describe("useSubmitGuard (O59 二重押下ガード)", () => {
  it("U-G1: 同期2連打で fn は1回だけ実行（ref ロック）", async () => {
    const fn = vi.fn(() => Promise.resolve());
    const { result } = renderHook(() => useSubmitGuard());
    await act(async () => {
      // await せず同期に2連打
      void result.current.run(fn);
      void result.current.run(fn);
    });
    expect(fn).toHaveBeenCalledTimes(1);
  });

  it("U-G2: 実行中 pending=true、完了で false に戻り再実行可", async () => {
    let resolve!: () => void;
    const slow = () => new Promise<void>((r) => (resolve = r));
    const { result } = renderHook(() => useSubmitGuard());
    let p!: Promise<void>;
    act(() => {
      p = result.current.run(slow);
    });
    await waitFor(() => expect(result.current.pending).toBe(true));
    await act(async () => {
      resolve();
      await p;
    });
    expect(result.current.pending).toBe(false);
    const fn2 = vi.fn(() => Promise.resolve());
    await act(async () => {
      await result.current.run(fn2);
    });
    expect(fn2).toHaveBeenCalledTimes(1);
  });

  it("U-G3: fn が reject でも pending が false に戻る（ロック解除）", async () => {
    const { result } = renderHook(() => useSubmitGuard());
    await act(async () => {
      await result.current.run(() => Promise.reject(new Error("boom")));
    });
    expect(result.current.pending).toBe(false);
  });
});
