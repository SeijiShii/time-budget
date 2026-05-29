import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
export function useActivities() {
    return useQuery({ queryKey: ['activities'], queryFn: api.listActivities });
}
export function useCreateActivity() {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: (name) => api.createActivity(name),
        onSuccess: () => qc.invalidateQueries({ queryKey: ['activities'] }),
    });
}
