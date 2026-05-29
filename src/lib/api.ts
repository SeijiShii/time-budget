/** API クライアント。Vercel Functions (/api/*) を叩く。認証は Clerk が Cookie/Authorization で付与(release 配線)。 */
import type { ActivityWithStats, TimeEntry } from '@/types/models';
import type { ReviewResult } from '@/features/review/reviewService';
import type { EntryFormValues } from '@/features/time-entry/EntryForm';

async function req<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(path, {
    headers: { 'Content-Type': 'application/json' },
    ...init,
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new ApiError(res.status, (body as { error?: string }).error ?? res.statusText);
  }
  return res.status === 204 ? (undefined as T) : ((await res.json()) as T);
}

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

export const api = {
  listActivities: () => req<ActivityWithStats[]>('/api/activities'),
  createActivity: (name: string) =>
    req<ActivityWithStats>('/api/activities', { method: 'POST', body: JSON.stringify({ name }) }),
  createEntry: (activityId: string, v: EntryFormValues) =>
    req<TimeEntry>('/api/entries', {
      method: 'POST',
      body: JSON.stringify({
        activityId,
        durationMin: v.durationMin,
        mood: v.mood,
        loggedDate: v.loggedDate,
        startedAt: v.startedAt,
        endedAt: v.endedAt,
      }),
    }),
  getReview: (from: string, to: string) =>
    req<ReviewResult>(`/api/review?from=${from}&to=${to}`),
  createSupportCheckout: () =>
    req<{ url: string }>('/api/support/checkout', { method: 'POST' }),
};
