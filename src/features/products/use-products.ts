"use client";

import { useQuery } from "@tanstack/react-query";
import { apiRequest } from "@/lib/api-client";
import type { ApiProduct, ProductsResult } from "./product-types";

export const PRODUCTS_QUERY_KEY = ["products"] as const;

export function useProducts(search = "", page = 1) {
  return useQuery({
    queryKey: [...PRODUCTS_QUERY_KEY, search, page],
    queryFn: async () => {
      const params = new URLSearchParams({
        page: String(page),
        limit: "24",
      });
      if (search.trim()) params.set("search", search.trim());

      const response = await apiRequest<ProductsResult>(
        `products?${params.toString()}`,
      );
      return response.data;
    },
    staleTime: 30_000,
    retry: 1,
  });
}

export function useProduct(id: string) {
  return useQuery({
    queryKey: [...PRODUCTS_QUERY_KEY, "detail", id],
    queryFn: async () => {
      const response = await apiRequest<ApiProduct>(
        `products/${encodeURIComponent(id)}`,
      );
      return response.data;
    },
    enabled: /^[a-f\d]{24}$/i.test(id),
    staleTime: 30_000,
    retry: false,
  });
}