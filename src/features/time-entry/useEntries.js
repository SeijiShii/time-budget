import { useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
export function useCreateEntry() {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: ({ activityId, values }) => api.createEntry(activityId, values),
        onSuccess: () => {
            qc.invalidateQueries({ queryKey: ['activities'] });
            qc.invalidateQueries({ queryKey: ['review'] });
        },
    });
}
