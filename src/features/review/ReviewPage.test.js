import { jsx as _jsx } from "react/jsx-runtime";
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
const getReview = vi.fn();
vi.mock('@/lib/api', () => ({ api: { getReview: (f, t) => getReview(f, t) }, ApiError: class extends Error {
    } }));
import { ReviewPage } from './ReviewPage';
function renderReview() {
    const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    return render(_jsx(QueryClientProvider, { client: qc, children: _jsx(ReviewPage, {}) }));
}
beforeEach(() => getReview.mockReset());
describe('ReviewPage', () => {
    it('記録ありで サマリ + 活動別バー', async () => {
        const result = {
            overall: { totalMin: 150, avgMoodValue: 0.5, avgMood: 'good', entryCount: 3 },
            perActivity: [
                { id: 'a1', userId: 'u', name: 'ジョギング', createdAt: '', archivedAt: null, totalMin: 120, avgMoodValue: 1, avgMood: 'good', entryCount: 2 },
                { id: 'a2', userId: 'u', name: 'SNS', createdAt: '', archivedAt: null, totalMin: 30, avgMoodValue: -1, avgMood: 'bad', entryCount: 1 },
            ],
        };
        getReview.mockResolvedValue(result);
        renderReview();
        expect(await screen.findByText('2時間30分')).toBeInTheDocument();
        expect(screen.getByText(/3件/)).toBeInTheDocument();
        expect(screen.getByText('ジョギング')).toBeInTheDocument();
        expect(screen.getByText('SNS')).toBeInTheDocument();
    });
    it('記録ゼロで空状態', async () => {
        getReview.mockResolvedValue({ overall: { totalMin: 0, avgMoodValue: 0, avgMood: 'normal', entryCount: 0 }, perActivity: [] });
        renderReview();
        expect(await screen.findByText(/この期間の記録はまだありません/)).toBeInTheDocument();
    });
});
