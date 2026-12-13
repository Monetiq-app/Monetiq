'use client';

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useEffect, useState, type ReactNode } from 'react';

import { ToastProvider } from '@/components/ui/overlay';
import { clearSessionCache } from '@/lib/api/session';
import { createClient } from '@/lib/supabase/client';
import { api } from '@/lib/api';
import { ApiError } from '@/lib/api/errors';

export function Providers({ children }: { children: ReactNode }) {
  // Created once per browser session, not per render.
  const [client] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 30_000,
            refetchOnWindowFocus: false,
            // Retrying a 403 or a validation failure just delays the error
            // state the user needs to see. Only transient failures retry.
            retry: (failureCount, error) => {
              if (error instanceof ApiError) {
                const permanent = [
                  'unauthenticated',
                  'forbidden',
                  'account_blocked',
                  'invalid_input',
                  'not_found',
                  'quota_exhausted',
                  'pdf_not_supported',
                  'unparsable_statement',
                  'provider_not_configured',
                ];
                if (permanent.includes(error.code)) return false;
              }
              return failureCount < 1;
            },
          },
          mutations: { retry: false },
        },
      }),
  );

  // Records session activity once per page load. Fire-and-forget: the value
  // only feeds an admin metric read at day granularity, so it must never sit
  // in the path of a render.
  useEffect(() => {
    if (process.env.NODE_ENV === 'production' && 'serviceWorker' in navigator) {
      void navigator.serviceWorker.register('/sw.js', { updateViaCache: 'none' })
        .catch(() => console.warn('Offline fallback unavailable'));
    }
    void api.touchActivity();
    let current: string | null | undefined;
    const { data } = createClient().auth.onAuthStateChange((event, session) => {
      const next = session?.user.id ?? null;
      if (event === 'SIGNED_OUT' || (current !== undefined && next !== current)) {
        clearSessionCache();
        client.clear();
        // A different tab can change accounts while private views are mounted.
        if (!next && (current || event === 'SIGNED_OUT') && window.location.pathname !== '/login') {
          window.location.replace('/login');
        } else if (current && next && next !== current) {
          window.location.reload();
        }
      }
      current = next;
    });
    return () => data.subscription.unsubscribe();
  }, [client]);

  return (
    <QueryClientProvider client={client}>
      <ToastProvider>{children}</ToastProvider>
    </QueryClientProvider>
  );
}
