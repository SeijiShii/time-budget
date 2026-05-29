import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Link } from 'react-router-dom';
/** フッタ常設導線(O55: legal を全画面から到達可能に)。 */
export function Footer() {
    return (_jsxs("footer", { className: "mt-8 border-t border-[var(--color-line)] px-4 py-6 text-center text-xs text-[var(--color-ink-muted)]", children: [_jsxs("nav", { className: "flex flex-wrap justify-center gap-x-4 gap-y-2", children: [_jsx(Link, { to: "/legal/privacy", className: "hover:text-[var(--color-primary)]", children: "\u30D7\u30E9\u30A4\u30D0\u30B7\u30FC\u30DD\u30EA\u30B7\u30FC" }), _jsx(Link, { to: "/legal/terms", className: "hover:text-[var(--color-primary)]", children: "\u5229\u7528\u898F\u7D04" }), _jsx(Link, { to: "/legal/specified-commercial-transactions", className: "hover:text-[var(--color-primary)]", children: "\u7279\u5B9A\u5546\u53D6\u5F15\u6CD5\u8868\u8A18" })] }), _jsx("p", { className: "mt-3", children: "\u6642\u9593\u306E\u5BB6\u8A08\u7C3F" })] }));
}
