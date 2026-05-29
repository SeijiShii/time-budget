import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { api, ApiError } from "@/lib/api";

/**
 * 作者を支援(tip-jar、support/001_SPEC §1.1 導線)。
 * O43: 金額 + 対価を CTA 前に明示。押し付けない控えめな配置。
 * Stripe / サインイン UI は後続のため、ゲストでの 401 はやさしく案内。
 */
export function SupportButton() {
  const [note, setNote] = useState<string | null>(null);
  const checkout = useMutation({
    mutationFn: () => api.createSupportCheckout(),
    onSuccess: ({ url }) => {
      window.location.href = url;
    },
    onError: (e) => {
      if (e instanceof ApiError && e.status === 401) {
        setNote(
          "支援にはサインインが必要です(準備中です。もう少しお待ちください)",
        );
      } else {
        setNote("うまくいきませんでした。時間をおいて試してね");
      }
    },
  });

  return (
    <section className="mt-8 rounded-[var(--radius-lg)] border border-[var(--color-line)] bg-[var(--color-surface)] p-5 text-center">
      <p className="text-sm text-[var(--color-ink)]">
        このアプリが役に立ったら、
        <br className="sm:hidden" />
        <span className="font-bold">100円で作者を支援</span>できます。
      </p>
      <p className="mt-1 text-xs text-[var(--color-ink-muted)]">
        アプリはずっと無料です。支援は気が向いたときだけで大丈夫。
      </p>
      <button
        type="button"
        onClick={() => {
          setNote(null);
          checkout.mutate();
        }}
        disabled={checkout.isPending}
        className="mt-3 rounded-full bg-[var(--color-accent)] px-6 py-2 text-sm font-bold text-[var(--color-ink)] transition active:scale-95 disabled:opacity-50"
      >
        {checkout.isPending ? "準備中…" : "作者を支援する"}
      </button>
      {note && (
        <p className="mt-2 text-xs text-[var(--color-ink-muted)]">{note}</p>
      )}
    </section>
  );
}
