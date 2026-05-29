import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Link } from 'react-router-dom';
export function LegalLayout({ title, children }) {
    return (_jsxs("article", { className: "mx-auto max-w-2xl px-4 py-8", children: [_jsx(Link, { to: "/", className: "text-sm text-[var(--color-primary)]", children: "\u2190 \u3082\u3069\u308B" }), _jsx("h1", { className: "mt-4 mb-6 text-2xl font-extrabold", children: title }), _jsx("div", { className: "space-y-4 leading-relaxed text-[var(--color-ink)]", children: children })] }));
}
