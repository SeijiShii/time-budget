import { jsx as _jsx } from "react/jsx-runtime";
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import './index.css';
import { App } from './App';
import { AuthBridge } from './features/auth/AuthBridge';
const queryClient = new QueryClient({
    defaultOptions: { queries: { staleTime: 30_000, retry: 1 } },
});
const clerkKey = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY;
function Root() {
    const tree = (_jsx(QueryClientProvider, { client: queryClient, children: _jsx(BrowserRouter, { children: _jsx(App, {}) }) }));
    // Clerk キーがあれば認証を有効化(AuthBridge が token を api に橋渡し)。
    // 無ければゲストモードのみで動作(progressive auth: まず触れる)。
    return _jsx(AuthBridge, { clerkKey: clerkKey, children: tree });
}
createRoot(document.getElementById('root')).render(_jsx(StrictMode, { children: _jsx(Root, {}) }));
