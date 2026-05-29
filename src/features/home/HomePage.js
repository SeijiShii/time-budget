import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState } from 'react';
import { useActivities, useCreateActivity } from '../activity/useActivities';
import { useCreateEntry } from '../time-entry/useEntries';
import { EntryForm } from '../time-entry/EntryForm';
import { MoodFace } from '../mood/MoodFace';
/** ホーム = 記録の入口。O41 リード文 + 活動選択 + 記録入力。 */
export function HomePage() {
    const { data: activities, isLoading } = useActivities();
    const createActivity = useCreateActivity();
    const createEntry = useCreateEntry();
    const [selected, setSelected] = useState(null);
    const [newName, setNewName] = useState('');
    const [saved, setSaved] = useState(false);
    const handleAdd = async () => {
        const name = newName.trim();
        if (!name)
            return;
        const created = await createActivity.mutateAsync(name);
        setNewName('');
        setSelected(created);
    };
    const handleSubmit = async (values) => {
        if (!selected)
            return;
        await createEntry.mutateAsync({ activityId: selected.id, values });
        setSaved(true);
        setSelected(null);
        setTimeout(() => setSaved(false), 2500);
    };
    if (selected) {
        return (_jsxs("div", { className: "py-6", children: [_jsx("button", { onClick: () => setSelected(null), className: "text-sm text-[var(--color-primary)]", children: "\u2190 \u6D3B\u52D5\u3092\u3048\u3089\u3073\u306A\u304A\u3059" }), _jsx("div", { className: "mt-4", children: _jsx(EntryForm, { activityName: selected.name, suggestedMood: selected.avgMood, onSubmit: handleSubmit, submitting: createEntry.isPending }) })] }));
    }
    return (_jsxs("div", { className: "py-6", children: [_jsxs("section", { className: "rounded-[var(--radius-lg)] bg-[var(--color-surface-alt)] p-5", children: [_jsx("h1", { className: "text-xl font-extrabold", children: "\u3084\u3063\u305F\u3053\u3068\u3068\u6C17\u5206\u3092\u3001\u8A18\u9332\u3057\u3088\u3046" }), _jsx("p", { className: "mt-2 text-sm text-[var(--color-ink-muted)]", children: "\u6642\u9593\u306E\u5BB6\u8A08\u7C3F\u306F\u3001\u4F55\u306B\u6642\u9593\u3092\u4F7F\u3063\u305F\u304B\u30FB\u305D\u308C\u304C\u826F\u3044\u6642\u9593\u3060\u3063\u305F\u304B\u3092\u8A18\u9332\u3057\u3066\u3001\u3042\u3068\u304B\u3089\u632F\u308A\u8FD4\u308B\u30A2\u30D7\u30EA\u3067\u3059\u3002\u826F\u3044\u6642\u9593\u3082\u6B8B\u5FF5\u306A\u6642\u9593\u3082\u3001\u6DE1\u3005\u3068\u3002" })] }), saved && (_jsx("p", { role: "status", className: "mt-4 rounded-[var(--radius)] bg-[var(--color-mood-very-good)]/15 px-4 py-2 text-sm", children: "\u8A18\u9332\u3057\u307E\u3057\u305F \uD83C\uDF89" })), _jsxs("section", { className: "mt-6", "aria-label": "\u3084\u3063\u305F\u3053\u3068\u3092\u3048\u3089\u3076", children: [_jsx("h2", { className: "mb-3 text-sm font-bold text-[var(--color-ink-muted)]", children: "\u3084\u3063\u305F\u3053\u3068\u3092\u3048\u3089\u3076" }), isLoading ? (_jsx("p", { className: "text-sm text-[var(--color-ink-muted)]", children: "\u3088\u307F\u3053\u307F\u4E2D\u2026" })) : (_jsx("ul", { className: "flex flex-wrap gap-2", children: activities?.map((a) => (_jsx("li", { children: _jsxs("button", { onClick: () => setSelected(a), className: "flex items-center gap-2 rounded-full border border-[var(--color-line)] bg-[var(--color-surface)] px-4 py-2 text-sm font-bold transition hover:border-[var(--color-primary)]", children: [_jsx(MoodFace, { mood: a.avgMood, size: 20 }), a.name, a.entryCount > 0 && (_jsxs("span", { className: "text-xs font-normal text-[var(--color-ink-muted)]", children: [a.totalMin, "\u5206"] }))] }) }, a.id))) }))] }), _jsx("section", { className: "mt-6", "aria-label": "\u3042\u305F\u3089\u3057\u3044\u3084\u3063\u305F\u3053\u3068\u3092\u8FFD\u52A0", children: _jsxs("div", { className: "flex gap-2", children: [_jsx("input", { value: newName, onChange: (e) => setNewName(e.target.value), onKeyDown: (e) => e.key === 'Enter' && handleAdd(), placeholder: "\u3042\u305F\u3089\u3057\u3044\u3084\u3063\u305F\u3053\u3068(\u4F8B: \u30B8\u30E7\u30AE\u30F3\u30B0)", "aria-label": "\u3042\u305F\u3089\u3057\u3044\u3084\u3063\u305F\u3053\u3068", maxLength: 100, className: "flex-1 rounded-[var(--radius)] border border-[var(--color-line)] px-3 py-2" }), _jsx("button", { onClick: handleAdd, disabled: createActivity.isPending || !newName.trim(), className: "rounded-[var(--radius)] bg-[var(--color-accent)] px-4 py-2 font-bold text-[var(--color-ink)] disabled:opacity-50", children: "\u8FFD\u52A0" })] }) })] }));
}
