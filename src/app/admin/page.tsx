"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/api-client";
import { useCurrentUser } from "@/features/auth/use-current-user";

interface AdminOverview {
  users: {
    customers: number;
    managers: number;
  };
  managers: {
    pending: number;
    approved: number;
    rejected: number;
    activeAccounts: number;
    deactivatedAccounts: number;
  };
  stores: {
    total: number;
    pending: number;
    active: number;
  };
  products: {
    total: number;
    active: number;
  };
}

interface Manager {
  _id: string;
  name: string;
  email: string;
  photoURL?: string;
  managerApprovalStatus?: "pending" | "approved" | "rejected";
  accountStatus: "active" | "deactivated";
  createdAt?: string;
  lastLoginAt?: string;
}

interface ManagersResponse {
  managers: Manager[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

interface ManagerAction {
  id: string;
  action: "approval" | "status";
  value: "approved" | "rejected" | "active" | "deactivated";
}

const cardClass =
  "rounded-2xl border border-[#e9ede7] bg-white p-5 shadow-sm";

const buttonClass =
  "rounded-lg px-3 py-2 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-50";

function StatCard({
  title,
  value,
  description
}: {
  title: string;
  value: number;
  description: string;
}) {
  return (
    <div className={cardClass}>
      <p className="text-sm font-medium text-gray-500">{title}</p>
      <p className="mt-3 text-3xl font-bold text-[#24583d]">{value.toLocaleString()}</p>
      <p className="mt-2 text-xs text-gray-500">{description}</p>
    </div>
  );
}

function statusClass(status?: string) {
  if (status === "approved" || status === "active") {
    return "bg-green-100 text-green-800";
  }
  if (status === "rejected" || status === "deactivated") {
    return "bg-red-100 text-red-800";
  }
  return "bg-amber-100 text-amber-800";
}

export default function AdminDashboardPage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { data: user, isLoading: userLoading, isError: userError } = useCurrentUser();

  useEffect(() => {
    if (userLoading) return;

    if (!user) {
      router.replace("/login?next=/admin");
      return;
    }

    if (user.role !== "admin") {
      router.replace("/");
    }
  }, [user, userLoading, router]);

  const isAdmin = user?.role === "admin";

  const overviewQuery = useQuery({
    queryKey: ["admin", "overview"],
    queryFn: async () => {
      const response = await apiRequest<AdminOverview>("admin/overview");
      return response.data;
    },
    enabled: isAdmin,
    retry: false
  });

  const managersQuery = useQuery({
    queryKey: ["admin", "managers", "pending"],
    queryFn: async () => {
      const response = await apiRequest<ManagersResponse>(
        "admin/managers?status=pending&page=1&limit=20"
      );
      return response.data;
    },
    enabled: isAdmin,
    retry: false
  });

  const allManagersQuery = useQuery({
    queryKey: ["admin", "managers", "all"],
    queryFn: async () => {
      const response = await apiRequest<ManagersResponse>(
        "admin/managers?page=1&limit=100"
      );
      return response.data;
    },
    enabled: isAdmin,
    retry: false
  });
  const actionMutation = useMutation({
    mutationFn: async ({ id, action, value }: ManagerAction) => {
      const endpoint =
        action === "approval"
          ? `admin/managers/${encodeURIComponent(id)}/approval`
          : `admin/managers/${encodeURIComponent(id)}/status`;

      const body =
        action === "approval"
          ? { status: value }
          : { accountStatus: value };

      return apiRequest(endpoint, {
        method: "PATCH",
        body: JSON.stringify(body)
      });
    },
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["admin", "overview"] }),
        queryClient.invalidateQueries({ queryKey: ["admin", "managers"] })
      ]);
    }
  });

  if (userLoading || (!user && !userError)) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#faf9f4] p-6">
        <p className="text-sm font-medium text-[#24583d]">Checking administrator access...</p>
      </main>
    );
  }

  if (!isAdmin) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#faf9f4] p-6">
        <p className="text-sm text-gray-600">
          {userError ? "Unable to verify your account. Please try again." : "Redirecting..."}
        </p>
      </main>
    );
  }

  const overview = overviewQuery.data;
  const managers = managersQuery.data?.managers ?? [];

  return (
    <main className="min-h-screen bg-[#faf9f4] px-4 py-8 sm:px-6 lg:px-10">
      <div className="mx-auto max-w-7xl">
        <header className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[#6c8b70]">
              GreenBasket Control Center
            </p>
            <h1 className="mt-2 text-3xl font-bold text-[#173b29]">
              Admin Dashboard
            </h1>
            <p className="mt-2 text-sm text-gray-500">
              Welcome, {user.name}. Manage your marketplace from here.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              void Promise.all([
                overviewQuery.refetch(),
                managersQuery.refetch()
              ]);
            }}
            className={`${buttonClass} border border-[#24583d] bg-white text-[#24583d]`}
          >
            Refresh data
          </button>
        </header>

        {overviewQuery.isLoading ? (
          <div className="rounded-2xl border border-[#e9ede7] bg-white p-8 text-center text-sm text-gray-500">
            Loading dashboard statistics...
          </div>
        ) : overviewQuery.isError ? (
          <div className="rounded-2xl border border-red-200 bg-red-50 p-5 text-sm text-red-700">
            Could not load dashboard statistics. Check the backend connection and try refreshing.
          </div>
        ) : overview ? (
          <>
            <section>
              <h2 className="mb-4 text-lg font-bold text-[#173b29]">
                Marketplace overview
              </h2>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <StatCard title="Customers" value={overview.users.customers} description="Registered customer accounts" />
                <StatCard title="Store Managers" value={overview.users.managers} description="Registered manager accounts" />
                <StatCard title="Pending Managers" value={overview.managers.pending} description="Waiting for administrator approval" />
                <StatCard title="Approved Managers" value={overview.managers.approved} description="Approved manager accounts" />
                <StatCard title="Total Stores" value={overview.stores.total} description="All registered stores" />
                <StatCard title="Active Stores" value={overview.stores.active} description="Currently active stores" />
                <StatCard title="Total Products" value={overview.products.total} description="Products in the database" />
                <StatCard title="Active Products" value={overview.products.active} description="Products marked active" />
              </div>
            </section>

            <section className="mt-8 grid gap-4 md:grid-cols-2">
              <div className={cardClass}>
                <h2 className="font-bold text-[#173b29]">Manager account status</h2>
                <div className="mt-5 grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-2xl font-bold text-green-700">{overview.managers.activeAccounts}</p>
                    <p className="mt-1 text-sm text-gray-500">Active accounts</p>
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-red-700">{overview.managers.deactivatedAccounts}</p>
                    <p className="mt-1 text-sm text-gray-500">Deactivated accounts</p>
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-amber-700">{overview.managers.pending}</p>
                    <p className="mt-1 text-sm text-gray-500">Pending approval</p>
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-gray-700">{overview.managers.rejected}</p>
                    <p className="mt-1 text-sm text-gray-500">Rejected applications</p>
                  </div>
                </div>
              </div>

              <div className={cardClass}>
                <h2 className="font-bold text-[#173b29]">Store status</h2>
                <div className="mt-5 grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-2xl font-bold text-amber-700">{overview.stores.pending}</p>
                    <p className="mt-1 text-sm text-gray-500">Pending stores</p>
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-green-700">{overview.stores.active}</p>
                    <p className="mt-1 text-sm text-gray-500">Active stores</p>
                  </div>
                </div>
              </div>
            </section>
          </>
        ) : null}

        <section className="mt-8">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-bold text-[#173b29]">
                Store Manager Applications
              </h2>
              <p className="mt-1 text-sm text-gray-500">
                Review and approve pending manager registrations.
              </p>
            </div>
            <span className="rounded-full bg-amber-100 px-3 py-1 text-sm font-semibold text-amber-800">
              {managersQuery.data?.pagination.total ?? 0} pending
            </span>
          </div>

          {managersQuery.isLoading ? (
            <div className={cardClass}>Loading manager applications...</div>
          ) : managersQuery.isError ? (
            <div className="rounded-xl border border-red-200 bg-red-50 p-5 text-sm text-red-700">
              Could not load manager applications. Please refresh.
            </div>
          ) : managers.length === 0 ? (
            <div className={`${cardClass} py-12 text-center`}>
              <p className="font-semibold text-[#24583d]">No pending applications</p>
              <p className="mt-2 text-sm text-gray-500">
                New Store Manager applications will appear here.
              </p>
            </div>
          ) : (
            <div className="overflow-hidden rounded-2xl border border-[#e9ede7] bg-white">
              <div className="overflow-x-auto">
                <table className="w-full min-w-[760px] text-left text-sm">
                  <thead className="bg-[#f1f5ef] text-xs uppercase tracking-wide text-gray-600">
                    <tr>
                      <th className="px-5 py-4">Manager</th>
                      <th className="px-5 py-4">Registered</th>
                      <th className="px-5 py-4">Approval</th>
                      <th className="px-5 py-4">Account</th>
                      <th className="px-5 py-4">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#e9ede7]">
                    {managers.map((manager) => {
                      const busy =
                        actionMutation.isPending &&
                        actionMutation.variables?.id === manager._id;

                      return (
                        <tr key={manager._id}>
                          <td className="px-5 py-4">
                            <p className="font-semibold text-gray-800">{manager.name}</p>
                            <p className="mt-1 text-xs text-gray-500">{manager.email}</p>
                          </td>
                          <td className="px-5 py-4 text-gray-600">
                            {manager.createdAt
                              ? new Date(manager.createdAt).toLocaleDateString()
                              : "â€”"}
                          </td>
                          <td className="px-5 py-4">
                            <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${statusClass(manager.managerApprovalStatus)}`}>
                              {manager.managerApprovalStatus ?? "pending"}
                            </span>
                          </td>
                          <td className="px-5 py-4">
                            <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${statusClass(manager.accountStatus)}`}>
                              {manager.accountStatus}
                            </span>
                          </td>
                          <td className="px-5 py-4">
                            <div className="flex flex-wrap gap-2">
                              <button
                                type="button"
                                disabled={actionMutation.isPending}
                                onClick={() => actionMutation.mutate({
                                  id: manager._id,
                                  action: "approval",
                                  value: "approved"
                                })}
                                className={`${buttonClass} bg-[#24583d] text-white`}
                              >
                                {busy && actionMutation.variables?.value === "approved" ? "Saving..." : "Approve"}
                              </button>
                              <button
                                type="button"
                                disabled={actionMutation.isPending}
                                onClick={() => actionMutation.mutate({
                                  id: manager._id,
                                  action: "approval",
                                  value: "rejected"
                                })}
                                className={`${buttonClass} border border-red-200 bg-white text-red-700`}
                              >
                                Reject
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {actionMutation.isError && (
            <p className="mt-3 rounded-lg bg-red-50 p-3 text-sm text-red-700">
              The manager action failed. Please try again.
            </p>
          )}
          {actionMutation.isSuccess && (
            <p className="mt-3 rounded-lg bg-green-50 p-3 text-sm text-green-800">
              Manager information updated successfully.
            </p>
          )}
        </section>

        <section className="mt-10">
          <div className="mb-4">
            <h2 className="text-xl font-bold text-[#173b29]">
              Manager Account Management
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              Review every manager account and control account access.
            </p>
          </div>

          {allManagersQuery.isLoading ? (
            <div className={cardClass}>Loading manager accounts...</div>
          ) : allManagersQuery.isError ? (
            <div className="rounded-xl border border-red-200 bg-red-50 p-5 text-sm text-red-700">
              Could not load manager accounts. Please refresh.
            </div>
          ) : (allManagersQuery.data?.managers ?? []).length === 0 ? (
            <div className={`${cardClass} py-10 text-center text-sm text-gray-500`}>
              No Store Manager accounts found.
            </div>
          ) : (
            <div className="overflow-hidden rounded-2xl border border-[#e9ede7] bg-white">
              <div className="overflow-x-auto">
                <table className="w-full min-w-[760px] text-left text-sm">
                  <thead className="bg-[#f1f5ef] text-xs uppercase tracking-wide text-gray-600">
                    <tr>
                      <th className="px-5 py-4">Manager</th>
                      <th className="px-5 py-4">Approval</th>
                      <th className="px-5 py-4">Account</th>
                      <th className="px-5 py-4">Account action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#e9ede7]">
                    {(allManagersQuery.data?.managers ?? []).map((manager) => {
                      const busy =
                        actionMutation.isPending &&
                        actionMutation.variables?.id === manager._id;

                      const nextStatus =
                        manager.accountStatus === "active"
                          ? "deactivated"
                          : "active";

                      return (
                        <tr key={manager._id}>
                          <td className="px-5 py-4">
                            <p className="font-semibold text-gray-800">{manager.name}</p>
                            <p className="mt-1 text-xs text-gray-500">{manager.email}</p>
                          </td>
                          <td className="px-5 py-4">
                            <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${statusClass(manager.managerApprovalStatus)}`}>
                              {manager.managerApprovalStatus ?? "pending"}
                            </span>
                          </td>
                          <td className="px-5 py-4">
                            <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${statusClass(manager.accountStatus)}`}>
                              {manager.accountStatus}
                            </span>
                          </td>
                          <td className="px-5 py-4">
                            <button
                              type="button"
                              disabled={
                                actionMutation.isPending ||
                                manager.managerApprovalStatus !== "approved"
                              }
                              title={
                                manager.managerApprovalStatus !== "approved"
                                  ? "Only approved managers can be activated."
                                  : undefined
                              }
                              onClick={() => {
                                const confirmed = window.confirm(
                                  nextStatus === "deactivated"
                                    ? `Deactivate ${manager.name}? Their active sessions will be revoked.`
                                    : `Reactivate ${manager.name}?`
                                );

                                if (confirmed) {
                                  actionMutation.mutate({
                                    id: manager._id,
                                    action: "status",
                                    value: nextStatus
                                  });
                                }
                              }}
                              className={`${buttonClass} ${
                                nextStatus === "deactivated"
                                  ? "border border-red-200 bg-white text-red-700"
                                  : "bg-[#24583d] text-white"
                              }`}
                            >
                              {busy && actionMutation.variables?.action === "status"
                                ? "Saving..."
                                : nextStatus === "deactivated"
                                  ? "Deactivate"
                                  : "Activate"}
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </section>
        <footer className="mt-10 border-t border-[#e9ede7] pt-5 text-center text-xs text-gray-500">
          GreenBasket Admin Control Center
        </footer>
      </div>
    </main>
  );
}