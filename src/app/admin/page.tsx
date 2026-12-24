"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/api-client";
import { StoreManagement } from "./store-management";
import { CouponManagement } from "./coupon-management";
import { useCurrentUser } from "@/features/auth/use-current-user";
import { MetricBars } from "@/components/ui/metric-bars";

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

interface AdminAnalytics {
  orders: {
    total: number;
    delivered: number;
    pending: number;
    paid: number;
  };
  revenue: number;
}

interface TransactionCustomer {
  name?: string;
  email?: string;
}

interface AdminTransaction {
  _id: string;
  orderNumber: string;
  transactionId?: string | null;
  paymentMethod: "cod" | "sslcommerz";
  paymentStatus: "pending" | "paid" | "failed" | "refunded";
  totalAmount: number;
  createdAt?: string;
  paidAt?: string | null;
  customerId: TransactionCustomer | string | null;
}

interface TransactionsResponse {
  transactions: AdminTransaction[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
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
  "min-w-0 rounded-2xl border border-[#e9ede7] bg-white p-4 shadow-sm sm:p-5";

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
      <p className="mt-3 break-words text-2xl font-bold text-[#24583d] sm:text-3xl">{value.toLocaleString()}</p>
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

const formatAdminMoney = (amount: number) =>
  `৳${Number(amount || 0).toLocaleString("en-BD", {
    maximumFractionDigits: 2
  })}`;

const paymentStatusClass = (status: string) => {
  if (status === "paid") return "bg-green-100 text-green-800";
  if (status === "failed" || status === "refunded") {
    return "bg-red-100 text-red-800";
  }
  return "bg-amber-100 text-amber-800";
};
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
  const [transactionPage, setTransactionPage] = useState(1);
  const [transactionStatus, setTransactionStatus] = useState("");
  const [transactionMethod, setTransactionMethod] = useState("");
  const [transactionSearch, setTransactionSearch] = useState("");

  const analyticsQuery = useQuery({
    queryKey: ["admin", "analytics"],
    queryFn: async () => {
      const response = await apiRequest<AdminAnalytics>("admin/analytics");
      return response.data;
    },
    enabled: isAdmin,
    retry: false
  });

  const transactionsQuery = useQuery({
    queryKey: [
      "admin",
      "transactions",
      transactionPage,
      transactionStatus,
      transactionMethod,
      transactionSearch
    ],
    queryFn: async () => {
      const params = new URLSearchParams({
        page: String(transactionPage),
        limit: "10"
      });

      if (transactionStatus) params.set("status", transactionStatus);
      if (transactionMethod) params.set("method", transactionMethod);
      if (transactionSearch.trim()) {
        params.set("search", transactionSearch.trim());
      }

      const response = await apiRequest<TransactionsResponse>(
        `admin/transactions?${params.toString()}`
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
    <main className="min-h-screen min-w-0 bg-[#faf9f4] px-3 py-6 sm:px-6 sm:py-8 lg:px-10">
      <div className="w-full min-w-0">
        <header className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[#6c8b70]">
              GreenBasket Control Center
            </p>
            <h1 className="mt-2 text-2xl font-bold text-[#173b29] sm:text-3xl">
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
            <section id="overview">
              <h2 className="mb-4 text-lg font-bold text-[#173b29]">
                Marketplace overview
              </h2>
              <div className="grid grid-cols-1 gap-4 min-[420px]:grid-cols-2 xl:grid-cols-4">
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

                <section id="analytics" className="mt-8">
          <div className="mb-4">
            <h2 className="text-xl font-bold text-[#173b29]">
              Order Analytics & Revenue
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              Marketplace orders and successfully paid revenue.
            </p>
          </div>

          {analyticsQuery.isLoading ? (
            <div className={cardClass}>Loading order analytics...</div>
          ) : analyticsQuery.isError ? (
            <div className="rounded-xl border border-red-200 bg-red-50 p-5 text-sm text-red-700">
              Could not load order analytics. Please refresh.
            </div>
          ) : analyticsQuery.data ? (
            <>
            <div className="grid grid-cols-1 gap-4 min-[420px]:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-5">
              <StatCard title="Total Orders" value={analyticsQuery.data.orders.total} description="All marketplace orders" />
              <StatCard title="Delivered Orders" value={analyticsQuery.data.orders.delivered} description="Fully delivered orders" />
              <StatCard title="Pending Orders" value={analyticsQuery.data.orders.pending} description="Orders awaiting confirmation" />
              <StatCard title="Paid Orders" value={analyticsQuery.data.orders.paid} description="Orders with verified payment" />
              <div className={cardClass}>
                <p className="text-sm font-medium text-gray-500">Successful Revenue</p>
                <p className="mt-3 text-2xl font-bold text-[#24583d]">
                  {formatAdminMoney(analyticsQuery.data.revenue)}
                </p>
                <p className="mt-2 text-xs text-gray-500">Paid orders only</p>
              </div>
            </div>
            <div className="mt-5">
              <MetricBars
                title="Order status distribution"
                items={[
                  { label: "Pending", value: analyticsQuery.data.orders.pending, color: "amber" },
                  { label: "Delivered", value: analyticsQuery.data.orders.delivered, color: "green" },
                  { label: "Paid", value: analyticsQuery.data.orders.paid, color: "blue" },
                ]}
              />
            </div>
            </>
          ) : null}
        </section>

        <section id="transactions" className="mt-10">
          <div className="mb-4">
            <h2 className="text-xl font-bold text-[#173b29]">
              Payment Transactions
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              Search orders and filter payment records.
            </p>
          </div>

          <div className={`${cardClass} mb-4`}>
            <div className="grid gap-3 md:grid-cols-3">
              <input
                type="search"
                value={transactionSearch}
                onChange={(event) => {
                  setTransactionSearch(event.target.value);
                  setTransactionPage(1);
                }}
                placeholder="Search order number or transaction ID"
                aria-label="Search transactions"
                className="w-full rounded-lg border border-[#dce5d9] px-3 py-2 text-sm outline-none focus:border-[#24583d]"
              />

              <select
                value={transactionStatus}
                onChange={(event) => {
                  setTransactionStatus(event.target.value);
                  setTransactionPage(1);
                }}
                aria-label="Filter payment status"
                className="w-full rounded-lg border border-[#dce5d9] bg-white px-3 py-2 text-sm"
              >
                <option value="">All payment statuses</option>
                <option value="pending">Unpaid</option>
                <option value="paid">Paid</option>
                <option value="failed">Failed</option>
                <option value="refunded">Refunded</option>
              </select>

              <select
                value={transactionMethod}
                onChange={(event) => {
                  setTransactionMethod(event.target.value);
                  setTransactionPage(1);
                }}
                aria-label="Filter payment method"
                className="w-full rounded-lg border border-[#dce5d9] bg-white px-3 py-2 text-sm"
              >
                <option value="">All payment methods</option>
                <option value="cod">Cash on Delivery</option>
                <option value="sslcommerz">SSLCommerz</option>
              </select>
            </div>
          </div>

          {transactionsQuery.isLoading ? (
            <div className={cardClass}>Loading transactions...</div>
          ) : transactionsQuery.isError ? (
            <div className="rounded-xl border border-red-200 bg-red-50 p-5 text-sm text-red-700">
              Could not load transactions. Please refresh.
            </div>
          ) : (transactionsQuery.data?.transactions ?? []).length === 0 ? (
            <div className={`${cardClass} py-10 text-center`}>
              <p className="font-semibold text-[#24583d]">No transactions found</p>
              <p className="mt-2 text-sm text-gray-500">
                Try changing your filters or search term.
              </p>
            </div>
          ) : (
            <div className="overflow-hidden rounded-2xl border border-[#e9ede7] bg-white">
              <div className="overflow-x-auto overscroll-x-contain">
                <table className="w-full min-w-[850px] text-left text-sm">
                  <thead className="bg-[#f1f5ef] text-xs uppercase tracking-wide text-gray-600">
                    <tr>
                      <th className="px-5 py-4">Order</th>
                      <th className="px-5 py-4">Customer</th>
                      <th className="px-5 py-4">Transaction ID</th>
                      <th className="px-5 py-4">Method</th>
                      <th className="px-5 py-4">Amount</th>
                      <th className="px-5 py-4">Payment</th>
                      <th className="px-5 py-4">Date</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#e9ede7]">
                    {(transactionsQuery.data?.transactions ?? []).map((transaction) => {
                      const customer =
                        typeof transaction.customerId === "object" &&
                        transaction.customerId
                          ? transaction.customerId
                          : null;

                      return (
                        <tr key={transaction._id}>
                          <td className="px-5 py-4 font-semibold text-gray-800">
                            {transaction.orderNumber}
                          </td>
                          <td className="px-5 py-4">
                            <p className="font-medium text-gray-800">
                              {customer?.name ?? "Customer"}
                            </p>
                            <p className="mt-1 text-xs text-gray-500">
                              {customer?.email ?? "—"}
                            </p>
                          </td>
                          <td className="px-5 py-4 text-xs text-gray-600">
                            {transaction.transactionId || "—"}
                          </td>
                          <td className="px-5 py-4 text-gray-700">
                            {transaction.paymentMethod === "sslcommerz"
                              ? "SSLCommerz"
                              : "Cash on Delivery"}
                          </td>
                          <td className="px-5 py-4 font-semibold text-gray-800">
                            {formatAdminMoney(transaction.totalAmount)}
                          </td>
                          <td className="px-5 py-4">
                            <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${paymentStatusClass(transaction.paymentStatus)}`}>
                              {transaction.paymentStatus === "pending" ? "unpaid" : transaction.paymentStatus}
                            </span>
                          </td>
                          <td className="px-5 py-4 text-gray-600">
                            {transaction.paidAt
                              ? new Date(transaction.paidAt).toLocaleString()
                              : transaction.createdAt
                                ? new Date(transaction.createdAt).toLocaleString()
                                : "—"}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              <div className="flex flex-col items-stretch justify-between gap-3 border-t border-[#e9ede7] px-4 py-4 sm:flex-row sm:items-center sm:px-5">
                <p className="text-sm text-gray-500">
                  {transactionsQuery.data?.pagination.total ?? 0} transaction records
                </p>
                <div className="flex flex-wrap items-center justify-between gap-2 sm:justify-end">
                  <button
                    type="button"
                    disabled={transactionPage <= 1 || transactionsQuery.isFetching}
                    onClick={() => setTransactionPage((page) => Math.max(1, page - 1))}
                    className={`${buttonClass} border border-[#dce5d9] bg-white text-[#24583d]`}
                  >
                    Previous
                  </button>
                  <span className="text-sm text-gray-600">
                    Page {transactionsQuery.data?.pagination.page ?? 1} of {Math.max(1, transactionsQuery.data?.pagination.totalPages ?? 1)}
                  </span>
                  <button
                    type="button"
                    disabled={
                      transactionPage >= (transactionsQuery.data?.pagination.totalPages ?? 1) ||
                      transactionsQuery.isFetching
                    }
                    onClick={() => setTransactionPage((page) => page + 1)}
                    className={`${buttonClass} border border-[#dce5d9] bg-white text-[#24583d]`}
                  >
                    Next
                  </button>
                </div>
              </div>
            </div>
          )}
        </section>
        <CouponManagement />

        <div id="stores">
          <StoreManagement onChanged={() => { void overviewQuery.refetch(); }} />
        </div>

<section id="managers" className="mt-8">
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
              <div className="overflow-x-auto overscroll-x-contain">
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
                              : "—"}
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
              <div className="overflow-x-auto overscroll-x-contain">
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