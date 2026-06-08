import type { ReactNode } from "react";
import { useSubmitGuard } from "./useSubmitGuard";
import { BlockingOverlay } from "./BlockingOverlay";

/**
 * O59: 二重押下ガード内蔵の送信ボタン（onClick 型 = フォーム外の mutation 用）。
 * 押下 → ref 同期ロック → onSubmit を await → 解除。pending 中は disabled + BlockingOverlay。
 * フォーム submit は EntryForm のように useSubmitGuard を form onSubmit に直接適用する。
 */
export function SubmitButton({
  onSubmit,
  disabled,
  children,
  className,
  overlayLabel,
}: {
  onSubmit: () => void | Promise<void>;
  disabled?: boolean;
  children: ReactNode;
  className?: string;
  overlayLabel?: string;
}) {
  const { pending, run } = useSubmitGuard();
  return (
    <BlockingOverlay active={pending} label={overlayLabel}>
      <button
        type="button"
        disabled={disabled || pending}
        onClick={() => {
          void run(onSubmit);
        }}
        className={className}
      >
        {children}
      </button>
    </BlockingOverlay>
  );
}
