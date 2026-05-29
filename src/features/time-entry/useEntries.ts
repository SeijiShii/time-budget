import { useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import type { EntryFormValues } from './EntryForm';

export function useCreateEntry() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ activityId, values }: { activityId: string; values: EntryFormValues }) =>
      api.createEntry(activityId, values),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['activities'] });
      qc.invalidateQueries({ queryKey: ['review'] });
    },
  });
}
