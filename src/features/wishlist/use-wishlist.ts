import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useCurrentUser } from "@/features/auth/use-current-user";
import { apiRequest } from "@/lib/api-client";

export type WishlistProduct = {
  _id: string;
  name: string;
  price: number;
  compareAtPrice?: number;
  unit: string;
  stock: number;
  images?: string[];
};

export function useWishlist() {
  const { data: user } = useCurrentUser();
  const queryClient = useQueryClient();
  const isCustomer = user?.role === "customer";
  const query = useQuery({
    queryKey: ["wishlist", user?.email],
    queryFn: async () => (await apiRequest<WishlistProduct[]>("wishlist")).data ?? [],
    enabled: isCustomer,
  });
  const toggle = useMutation({
    mutationFn: ({ id, saved }: { id: string; saved: boolean }) =>
      apiRequest(`wishlist/${id}`, { method: saved ? "DELETE" : "PUT" }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["wishlist"] }),
  });

  return { isCustomer, query, toggle };
}
