import type { ReactNode } from "react";

/**
 * O59 + O45: pending 中に children へのポインタ操作をオーバーレイで遮断し、
 * 進捗（スピナー + 文言）を見せる。aria-busy で支援技術にも伝える。
 */
export function BlockingOverlay({
  active,
  label = "処理中…",
  children,
}: {
  active: boolean;
  label?: string;
  children: ReactNode;
}) {
  return (
    <div className="relative" aria-busy={active}>
      {children}
      {active && (
        <div
          role="status"
          aria-live="polite"
          className="absolute inset-0 z-10 flex items-center justify-center rounded-[var(--radius)] bg-[var(--color-surface)]/70 backdrop-blur-[1px]"
        >
          <span className="flex items-center gap-2 text-sm font-bold text-[var(--color-ink)]">
            <span
              aria-hidden
              className="h-4 w-4 animate-spin rounded-full border-2 border-[var(--color-primary)] border-t-transparent"
            />
            {label}
          </span>
        </div>
      )}
    </div>
  );
}
