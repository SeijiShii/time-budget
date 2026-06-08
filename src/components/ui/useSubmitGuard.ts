import { useCallback, useRef, useState } from "react";

/**
 * O59: mutation 送信の二重押下ガード。
 * ref ロックが防御主体 — setState は非同期なので、速い2連打が state チェックを両方通過しうる。
 * ref は同期更新なので1回目で確実にロックし2回目以降を即弾く。完了まで await。
 */
export function useSubmitGuard(): {
  pending: boolean;
  run: (fn: () => void | Promise<void>) => Promise<void>;
} {
  const locked = useRef(false);
  const [pending, setPending] = useState(false);

  const run = useCallback(async (fn: () => void | Promise<void>) => {
    if (locked.current) return; // 同期ロック: 2回目以降を即無視
    locked.current = true;
    setPending(true);
    try {
      await fn();
    } catch (e) {
      // fire-and-forget の送信ガード: 例外で unhandled rejection にしない。
      // ユーザー向けエラー表示は各 onSubmit 側 (try/catch) の責務。
      console.error(e);
    } finally {
      locked.current = false;
      setPending(false);
    }
  }, []);

  return { pending, run };
}
