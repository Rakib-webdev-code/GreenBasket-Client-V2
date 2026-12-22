"use client";

import { useEffect, useState, type ReactNode } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useCurrentUser } from "@/features/auth/use-current-user";
import { useCartStore } from "@/features/cart/cart-store";

interface AppProvidersProps {
  children: ReactNode;
}

function CartAccountSync({ children }: { children: ReactNode }) {
  const { data: user, isPending } = useCurrentUser();
  const [hydrated, setHydrated] = useState(
    () => useCartStore.persist.hasHydrated(),
  );

  useEffect(() => {
    const unsubscribe = useCartStore.persist.onFinishHydration(() => {
      setHydrated(true);
    });

    if (!useCartStore.persist.hasHydrated()) {
      void useCartStore.persist.rehydrate();
    }

    return unsubscribe;
  }, []);

  useEffect(() => {
    if (!hydrated || isPending) return;

    const accountId = user?.role === "customer" ? user.id : null;
    useCartStore.getState().switchAccount(accountId);
  }, [hydrated, isPending, user?.id, user?.role]);

  if (!hydrated || isPending) {
    return (
      <main className="flex min-h-screen items-center justify-center">
        <p className="text-sm text-green-800">Preparing GreenBasket...</p>
      </main>
    );
  }

  return <>{children}</>;
}

export function AppProviders({ children }: AppProvidersProps) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 60 * 1000,
            retry: 1,
            refetchOnWindowFocus: false,
          },
        },
      }),
  );

  return (
    <QueryClientProvider client={queryClient}>
      <CartAccountSync>{children}</CartAccountSync>
    </QueryClientProvider>
  );
}