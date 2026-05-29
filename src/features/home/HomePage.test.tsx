import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import type { ActivityWithStats, TimeEntry } from '@/types/models';

const listActivities = vi.fn();
const createActivity = vi.fn();
const createEntry = vi.fn();
vi.mock('@/lib/api', () => ({
  api: {
    listActivities: () => listActivities(),
    createActivity: (n: string) => createActivity(n),
    createEntry: (id: string, v: unknown) => createEntry(id, v),
  },
  ApiError: class extends Error {},
}));

import { HomePage } from './HomePage';

const activity = (over: Partial<ActivityWithStats> = {}): ActivityWithStats => ({
  id: 'a1', userId: 'u', name: 'ジョギング', createdAt: '', archivedAt: null,
  totalMin: 60, avgMoodValue: 1, avgMood: 'good', entryCount: 2, ...over,
});

function renderHome() {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={qc}>
      <HomePage />
    </QueryClientProvider>,
  );
}

beforeEach(() => {
  listActivities.mockReset();
  createActivity.mockReset();
  createEntry.mockReset();
});

describe('HomePage record flow', () => {
  it('活動を表示 → 選択 → 提案ムードで記録', async () => {
    listActivities.mockResolvedValue([activity()]);
    createEntry.mockResolvedValue({ id: 'e1' } as TimeEntry);
    renderHome();

    const chip = await screen.findByRole('button', { name: /ジョギング/ });
    await userEvent.click(chip);

    // EntryForm: 提案ムード good prefill
    expect(await screen.findByRole('radio', { name: '良い' })).toBeChecked();
    await userEvent.click(screen.getByRole('button', { name: /記録する/ }));

    await waitFor(() => expect(createEntry).toHaveBeenCalledTimes(1));
    expect(createEntry.mock.calls[0]![0]).toBe('a1');
    expect(createEntry.mock.calls[0]![1]).toMatchObject({ mood: 'good', durationMin: 30 });
    // 記録後に成功表示
    expect(await screen.findByRole('status')).toHaveTextContent('記録しました');
  });

  it('新規活動を追加すると記録画面へ', async () => {
    listActivities.mockResolvedValue([]);
    createActivity.mockResolvedValue(activity({ id: 'a2', name: '瞑想', avgMood: 'normal' }));
    renderHome();

    await userEvent.type(await screen.findByLabelText('あたらしいやったこと'), '瞑想');
    await userEvent.click(screen.getByRole('button', { name: '追加' }));

    expect(await screen.findByRole('heading', { name: '瞑想' })).toBeInTheDocument();
    expect(createActivity).toHaveBeenCalledWith('瞑想');
  });
});
