"use client";

import { useEffect, useState, type ReactNode } from "react";
import { useCartStore } from "@/features/cart/cart-store";
import {
  QueryClient,
  QueryClientProvider,
} from "@tanstack/react-query";

interface AppProvidersProps {
  children: ReactNode;
}

export function AppProviders({ children }: AppProvidersProps) {
    useEffect(() => {
    void useCartStore.persist.rehydrate();
  }, []);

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
      {children}
    </QueryClientProvider>
  );
}