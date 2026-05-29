import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { NavLink, Route, Routes } from 'react-router-dom';
import { Footer } from './components/Footer';
import { PrivacyPage, TermsPage, CommercialTransactionsPage } from './features/legal/pages';
import { HomePage } from './features/home/HomePage';
import { ReviewPage } from './features/review/ReviewPage';
function TopNav() {
    const cls = ({ isActive }) => 'rounded-full px-4 py-1.5 text-sm font-bold transition ' +
        (isActive
            ? 'bg-[var(--color-primary)] text-white'
            : 'text-[var(--color-ink-muted)] hover:text-[var(--color-primary)]');
    return (_jsxs("header", { className: "sticky top-0 z-10 flex items-center justify-between gap-2 bg-[var(--color-bg)]/90 px-4 py-3 backdrop-blur", children: [_jsx("span", { className: "text-lg font-extrabold text-[var(--color-primary)]", children: "\u6642\u9593\u306E\u5BB6\u8A08\u7C3F" }), _jsxs("nav", { className: "flex gap-1", children: [_jsx(NavLink, { to: "/", className: cls, end: true, children: "\u304D\u308D\u304F" }), _jsx(NavLink, { to: "/review", className: cls, children: "\u3075\u308A\u304B\u3048\u308A" })] })] }));
}
export function App() {
    return (_jsxs("div", { className: "mx-auto flex min-h-full max-w-screen-sm flex-col", children: [_jsx(TopNav, {}), _jsx("main", { className: "flex-1 px-4 pb-8", children: _jsxs(Routes, { children: [_jsx(Route, { path: "/", element: _jsx(HomePage, {}) }), _jsx(Route, { path: "/review", element: _jsx(ReviewPage, {}) }), _jsx(Route, { path: "/legal/privacy", element: _jsx(PrivacyPage, {}) }), _jsx(Route, { path: "/legal/terms", element: _jsx(TermsPage, {}) }), _jsx(Route, { path: "/legal/specified-commercial-transactions", element: _jsx(CommercialTransactionsPage, {}) }), _jsx(Route, { path: "*", element: _jsx("p", { className: "py-16 text-center text-[var(--color-ink-muted)]", children: "\u30DA\u30FC\u30B8\u304C\u898B\u3064\u304B\u308A\u307E\u305B\u3093" }) })] }) }), _jsx(Footer, {})] }));
}
