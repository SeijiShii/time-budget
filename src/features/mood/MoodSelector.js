import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { MOODS, MOOD_LABEL_JA } from '@/types/mood';
import { MoodFace } from './MoodFace';
/**
 * 5段階ムードセレクタ(design-system §5)。横並びの5ボタン、選択中は拡大 + リング。
 * 提案ムード(活動別平均)を value で prefill して使う。
 */
export function MoodSelector({ value, onChange }) {
    return (_jsx("div", { role: "radiogroup", "aria-label": "\u30E0\u30FC\u30C9", className: "flex justify-between gap-2", children: MOODS.map((mood) => {
            const selected = mood === value;
            return (_jsxs("button", { type: "button", role: "radio", "aria-checked": selected, "aria-label": MOOD_LABEL_JA[mood], onClick: () => onChange(mood), className: 'flex flex-1 flex-col items-center gap-1 rounded-[var(--radius)] py-2 transition ' +
                    (selected
                        ? 'scale-110 bg-[var(--color-primary-soft)] ring-2 ring-[var(--color-primary)]'
                        : 'opacity-70 hover:opacity-100'), children: [_jsx(MoodFace, { mood: mood, size: selected ? 40 : 32 }), _jsx("span", { className: "text-xs text-[var(--color-ink-muted)]", children: MOOD_LABEL_JA[mood] })] }, mood));
        }) }));
}
