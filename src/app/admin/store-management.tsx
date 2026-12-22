"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/api-client";

type AdminStore = {
  _id: string;
  name: string;
  status: "pending" | "active" | "inactive";
  contactNumber?: string;
  address?: { city?: string; district?: string };
  managerId?: { name?: string; email?: string } | null;
};

export function StoreManagement({ onChanged }: { onChanged: () => void }) {
  const queryClient = useQueryClient();
  const storesQuery = useQuery({
    queryKey: ["admin", "stores"],
    queryFn: async () => (await apiRequest<AdminStore[]>("stores/admin/all?limit=50")).data ?? [],
  });
  const statusMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: "active" | "inactive" }) =>
      apiRequest(`stores/${id}/status`, { method: "PATCH", body: JSON.stringify({ status }) }),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["admin", "stores"] });
      onChanged();
    },
  });
  const stores = storesQuery.data ?? [];
  const error = storesQuery.error ?? statusMutation.error;

  return (
    <section className="mt-8">
      <h2 className="text-lg font-bold text-[#173b29]">Store Management</h2>
      <p className="mt-1 text-sm text-gray-500">Approve new stores and activate or deactivate existing ones.</p>
      {error && <p role="alert" className="mt-3 text-sm text-red-700">{error.message}</p>}
      <div className="mt-4 divide-y divide-gray-100 rounded-2xl border border-gray-100 bg-white shadow-sm">
        {storesQuery.isPending && <p className="p-5 text-sm text-gray-500">Loading stores...</p>}
        {storesQuery.isSuccess && stores.length === 0 && <p className="p-5 text-sm text-gray-500">No stores yet.</p>}
        {stores.map((store) => {
          const next = store.status === "active" ? "inactive" : "active";
          return (
            <div key={store._id} className="flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0">
                <p className="font-bold text-[#173b29]">{store.name}</p>
                <p className="break-words text-sm text-gray-500">
                  {[store.managerId?.name, store.managerId?.email, store.address?.district, store.contactNumber].filter(Boolean).join(" · ")}
                </p>
                <p className="text-sm capitalize text-gray-700">Status: {store.status}</p>
              </div>
              <button
                type="button"
                disabled={statusMutation.isPending}
                onClick={() => {
                  if (window.confirm(`${next === "active" ? "Activate" : "Deactivate"} ${store.name}?`)) {
                    statusMutation.mutate({ id: store._id, status: next });
                  }
                }}
                className="rounded-lg border border-[#1f5c3d] px-4 py-2 text-sm font-semibold text-[#1f5c3d] disabled:opacity-50"
              >
                {next === "active" ? "Activate" : "Deactivate"}
              </button>
            </div>
          );
        })}
      </div>
    </section>
  );
}
