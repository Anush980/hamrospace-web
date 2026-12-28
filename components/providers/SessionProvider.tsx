'use client';
import { createContext, useCallback, useContext, type ReactNode } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import type { SessionUser } from '@/lib/types';

interface SessionValue {
  user: SessionUser | null;
  loading: boolean;
  refresh: () => Promise<void>;
}

const Ctx = createContext<SessionValue>({ user: null, loading: true, refresh: async () => {} });
export const useSession = () => useContext(Ctx);

export function SessionProvider({ children }: { children: ReactNode }) {
  const qc = useQueryClient();
  const q = useQuery({
    queryKey: ['me'],
    queryFn: async (): Promise<SessionUser | null> => {
      const res = await fetch('/api/me', { cache: 'no-store' });
      if (!res.ok) return null;
      const json = await res.json();
      return json.user ?? null;
    },
    staleTime: 60_000,
    retry: false,
  });
  const refresh = useCallback(async () => {
    await qc.invalidateQueries({ queryKey: ['me'] });
    await qc.invalidateQueries({ queryKey: ['saved'] });
  }, [qc]);
  return <Ctx.Provider value={{ user: q.data ?? null, loading: q.isLoading, refresh }}>{children}</Ctx.Provider>;
}
