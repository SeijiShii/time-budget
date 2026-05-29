import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useMemo, useState } from 'react';
import { MoodSelector } from '../mood/MoodSelector';
import { roundTo15, resolveDuration } from '@/lib/timeCalc';
/** HH:MM(ローカル)→ その日の Date。空なら null。 */
function timeToDate(date, hhmm) {
    if (!hhmm)
        return null;
    return new Date(`${date}T${hhmm}:00`);
}
export function EntryForm({ activityName, suggestedMood = 'normal', defaultDate, onSubmit, submitting, }) {
    const today = defaultDate ?? new Date().toISOString().slice(0, 10);
    const [loggedDate, setLoggedDate] = useState(today);
    const [start, setStart] = useState('');
    const [end, setEnd] = useState('');
    const [durationInput, setDurationInput] = useState(30);
    const [mood, setMood] = useState(suggestedMood);
    // 開始・終了が両方あれば duration は自動算出(read-only 表示、SPEC UC1-algo)
    const autoDuration = useMemo(() => {
        const s = timeToDate(loggedDate, start);
        const e = timeToDate(loggedDate, end);
        if (s && e) {
            const min = (e.getTime() - s.getTime()) / 60000;
            return min >= 0 ? roundTo15(min) : null;
        }
        return null;
    }, [loggedDate, start, end]);
    const effectiveDuration = autoDuration ?? durationInput;
    const invalid = start && end && autoDuration === null; // 終了<開始
    const handleSubmit = (e) => {
        e.preventDefault();
        if (invalid)
            return;
        const s = timeToDate(loggedDate, start);
        const en = timeToDate(loggedDate, end);
        const durationMin = resolveDuration({ startedAt: s, endedAt: en, durationMin: durationInput }) ?? durationInput;
        onSubmit({
            durationMin,
            mood,
            loggedDate,
            startedAt: s ? s.toISOString() : null,
            endedAt: en ? en.toISOString() : null,
        });
    };
    return (_jsxs("form", { onSubmit: handleSubmit, className: "space-y-5", "aria-label": `${activityName} の記録`, children: [_jsx("h2", { className: "text-lg font-extrabold", children: activityName }), _jsxs("div", { className: "flex items-center gap-2", children: [_jsx("label", { className: "text-sm text-[var(--color-ink-muted)]", htmlFor: "logged-date", children: "\u65E5\u4ED8" }), _jsx("input", { id: "logged-date", type: "date", value: loggedDate, onChange: (e) => setLoggedDate(e.target.value), className: "rounded-[var(--radius-sm)] border border-[var(--color-line)] px-2 py-1" })] }), _jsxs("fieldset", { className: "grid grid-cols-3 gap-2", children: [_jsxs("label", { className: "flex flex-col text-xs text-[var(--color-ink-muted)]", children: ["\u958B\u59CB", _jsx("input", { type: "time", value: start, step: 900, onChange: (e) => setStart(e.target.value), className: "mt-1 rounded-[var(--radius-sm)] border border-[var(--color-line)] px-2 py-1" })] }), _jsxs("label", { className: "flex flex-col text-xs text-[var(--color-ink-muted)]", children: ["\u7D42\u4E86", _jsx("input", { type: "time", value: end, step: 900, onChange: (e) => setEnd(e.target.value), className: "mt-1 rounded-[var(--radius-sm)] border border-[var(--color-line)] px-2 py-1" })] }), _jsxs("label", { className: "flex flex-col text-xs text-[var(--color-ink-muted)]", children: ["\u7D4C\u904E(\u5206)", autoDuration !== null ? (_jsxs("span", { "aria-label": "\u7D4C\u904E\u6642\u9593(\u81EA\u52D5)", className: "mt-1 rounded-[var(--radius-sm)] bg-[var(--color-surface-alt)] px-2 py-1 text-[var(--color-ink)]", children: [autoDuration, " ", _jsx("span", { className: "text-[10px] text-[var(--color-primary)]", children: "\u81EA\u52D5" })] })) : (_jsx("input", { type: "number", min: 15, step: 15, value: durationInput, onChange: (e) => setDurationInput(roundTo15(Number(e.target.value) || 15) || 15), "aria-label": "\u7D4C\u904E\u6642\u9593(\u5206)", className: "mt-1 rounded-[var(--radius-sm)] border border-[var(--color-line)] px-2 py-1" }))] })] }), invalid && _jsx("p", { className: "text-sm text-[var(--color-danger)]", children: "\u7D42\u4E86\u306F\u958B\u59CB\u3088\u308A\u5F8C\u306B\u3057\u3066\u306D" }), _jsxs("div", { children: [_jsx("p", { className: "mb-2 text-sm text-[var(--color-ink-muted)]", children: "\u3069\u3093\u306A\u6C17\u5206\u3060\u3063\u305F?" }), _jsx(MoodSelector, { value: mood, onChange: setMood })] }), _jsxs("button", { type: "submit", disabled: submitting || !!invalid, className: "w-full rounded-[var(--radius)] bg-[var(--color-primary)] py-3 font-bold text-white transition active:scale-[0.98] disabled:opacity-50", children: [effectiveDuration, "\u5206\u3092\u8A18\u9332\u3059\u308B"] })] }));
}
