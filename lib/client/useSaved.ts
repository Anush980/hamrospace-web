'use client';
import { useCallback } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useSession } from '@/components/providers/SessionProvider';
import { api } from './api';

const KEY = 'hs-saved';

function readLocal(): string[] {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) ?? '[]');
    return Array.isArray(v) ? v.filter((x) => typeof x === 'string') : [];
  } catch {
    return [];
  }
}
function writeLocal(ids: string[]) {
  try {
    localStorage.setItem(KEY, JSON.stringify(ids));
  } catch {}
}

/** Saved places. Signed in: the API (`/v1/bookmarks`). Guest: this device (localStorage). */
export function useSaved() {
  const { user, loading } = useSession();
  const qc = useQueryClient();
  const scope = user ? 'user' : 'guest';

  const q = useQuery({
    queryKey: ['saved', 'ids', scope],
    enabled: !loading,
    queryFn: async (): Promise<string[]> => {
      if (!user) return readLocal();
      const ids = await api<string[]>('v1/bookmarks/ids');
      return Array.isArray(ids) ? ids : [];
    },
  });

  const m = useMutation({
    mutationFn: async ({ id, save }: { id: string; save: boolean }) => {
      if (!user) {
        const cur = readLocal().filter((x) => x !== id);
        writeLocal(save ? [id, ...cur] : cur);
        return;
      }
      await api(`v1/bookmarks/${id}`, { method: save ? 'POST' : 'DELETE' });
    },
    onMutate: async ({ id, save }) => {
      const key = ['saved', 'ids', scope];
      await qc.cancelQueries({ queryKey: key });
      const prev = qc.getQueryData<string[]>(key) ?? [];
      qc.setQueryData<string[]>(key, save ? [id, ...prev.filter((x) => x !== id)] : prev.filter((x) => x !== id));
      return { prev, key };
    },
    onError: (_e, _v, ctx) => {
      if (ctx) qc.setQueryData(ctx.key, ctx.prev);
    },
    onSettled: () => {
      qc.invalidateQueries({ queryKey: ['saved', 'list'] });
    },
  });

  const ids = q.data ?? [];
  const isSaved = useCallback((id: string) => ids.includes(id), [ids]);
  const toggle = useCallback((id: string) => m.mutate({ id, save: !ids.includes(id) }), [ids, m]);
  return { ids, isSaved, toggle, ready: !loading && !q.isLoading };
}
