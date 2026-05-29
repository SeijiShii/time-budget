import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { rangeFor } from './period';
import { MoodFace } from '../mood/MoodFace';
import { MOOD_LABEL_JA } from '@/types/mood';
function fmtMin(min) {
    const h = Math.floor(min / 60);
    const m = min % 60;
    return h > 0 ? `${h}時間${m > 0 ? `${m}分` : ''}` : `${m}分`;
}
function ActivityBar({ a, max }) {
    const pct = max > 0 ? Math.max(4, (a.totalMin / max) * 100) : 0;
    return (_jsxs("li", { className: "flex items-center gap-3 py-2", children: [_jsx(MoodFace, { mood: a.avgMood, size: 28 }), _jsxs("div", { className: "min-w-0 flex-1", children: [_jsxs("div", { className: "flex justify-between text-sm", children: [_jsx("span", { className: "truncate font-bold", children: a.name }), _jsx("span", { className: "text-[var(--color-ink-muted)]", children: fmtMin(a.totalMin) })] }), _jsx("div", { className: "mt-1 h-2.5 rounded-full bg-[var(--color-surface-alt)]", children: _jsx("div", { className: "h-2.5 rounded-full", style: { width: `${pct}%`, background: `var(--mood-${a.avgMood.replace('_', '-')})` }, "aria-label": `${a.name} ${fmtMin(a.totalMin)} ムード平均 ${MOOD_LABEL_JA[a.avgMood]}` }) })] })] }));
}
export function ReviewPage() {
    const [period, setPeriod] = useState('month');
    const range = useMemo(() => rangeFor(period, new Date()), [period]);
    const { data, isLoading } = useQuery({
        queryKey: ['review', range.from, range.to],
        queryFn: () => api.getReview(range.from, range.to),
    });
    const max = data ? Math.max(0, ...data.perActivity.map((a) => a.totalMin)) : 0;
    const hasData = !!data && data.overall.entryCount > 0;
    return (_jsxs("div", { className: "py-6", children: [_jsx("h1", { className: "text-xl font-extrabold", children: "\u3075\u308A\u304B\u3048\u308A" }), _jsx("p", { className: "mt-1 text-sm text-[var(--color-ink-muted)]", children: "\u6D3B\u52D5\u3054\u3068\u306B\u3001\u3069\u308C\u3060\u3051\u6642\u9593\u3092\u4F7F\u3044\u3001\u305D\u308C\u306F\u826F\u3044\u6642\u9593\u3060\u3063\u305F\u304B\u3092\u898B\u8FD4\u305B\u307E\u3059\u3002" }), _jsx("div", { role: "tablist", "aria-label": "\u671F\u9593", className: "mt-4 flex gap-2", children: ['week', 'month'].map((k) => (_jsx("button", { role: "tab", "aria-selected": period === k, onClick: () => setPeriod(k), className: 'rounded-full px-4 py-1.5 text-sm font-bold ' +
                        (period === k ? 'bg-[var(--color-primary)] text-white' : 'bg-[var(--color-surface-alt)] text-[var(--color-ink-muted)]'), children: k === 'week' ? '今週' : '今月' }, k))) }), isLoading ? (_jsx("p", { className: "mt-8 text-sm text-[var(--color-ink-muted)]", children: "\u3088\u307F\u3053\u307F\u4E2D\u2026" })) : !hasData ? (_jsx("div", { className: "mt-12 text-center text-sm text-[var(--color-ink-muted)]", children: "\u3053\u306E\u671F\u9593\u306E\u8A18\u9332\u306F\u307E\u3060\u3042\u308A\u307E\u305B\u3093\u3002\u8A18\u9332\u3059\u308B\u3068\u3001\u3053\u3053\u306B\u6642\u9593\u3068\u6C17\u5206\u306E\u3075\u308A\u304B\u3048\u308A\u304C\u51FA\u307E\u3059\u3002" })) : (_jsxs(_Fragment, { children: [_jsxs("div", { className: "mt-5 flex items-center gap-4 rounded-[var(--radius-lg)] bg-[var(--color-surface-alt)] p-4", children: [_jsx(MoodFace, { mood: data.overall.avgMood, size: 44 }), _jsxs("div", { children: [_jsx("p", { className: "text-2xl font-extrabold", children: fmtMin(data.overall.totalMin) }), _jsxs("p", { className: "text-sm text-[var(--color-ink-muted)]", children: [data.overall.entryCount, "\u4EF6 \u30FB \u5E73\u5747 ", MOOD_LABEL_JA[data.overall.avgMood]] })] })] }), _jsx("ul", { className: "mt-4 divide-y divide-[var(--color-line)]", children: data.perActivity
                            .filter((a) => a.entryCount > 0)
                            .map((a) => (_jsx(ActivityBar, { a: a, max: max }, a.id))) })] }))] }));
}
