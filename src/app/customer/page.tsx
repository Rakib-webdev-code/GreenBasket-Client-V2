"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useCurrentUser } from "@/features/auth/use-current-user";
import { apiRequest } from "@/lib/api-client";
import { MetricBars } from "@/components/ui/metric-bars";

interface DashboardStats {
  totalOrders: number;
  activeOrders: number;
  pendingOrders: number;
  deliveredOrders: number;
  completedOrders: number;
  cancelledOrders: number;
  pendingPayments: number;
  totalSpent: number;
}

interface OrderItem {
  productId: string;
  productName: string;
  storeName?: string;
  image?: string;
  unit?: string;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
}

interface CustomerOrder {
  _id: string;
  orderNumber: string;
  items: OrderItem[];
  orderStatus: string;
  paymentMethod: "cod" | "sslcommerz";
  paymentStatus: string;
  transactionId?: string | null;
  totalAmount: number;
  createdAt?: string;
}

interface OrdersResponse {
  orders: CustomerOrder[];
}

interface StatsResponse {
  stats: DashboardStats;
}

const money = (amount: number) =>
  `\u09F3${Number(amount || 0).toLocaleString("en-BD", {
    maximumFractionDigits: 2,
  })}`;

const statusStyle = (status: string) => {
  if (["delivered", "paid"].includes(status)) {
    return "bg-green-100 text-green-800";
  }
  if (["cancelled", "failed", "rejected"].includes(status)) {
    return "bg-red-100 text-red-800";
  }
  return "bg-amber-100 text-amber-800";
};

const prettyStatus = (value: string) =>
  value.replaceAll("_", " ").replace(/\b\w/g, (letter) => letter.toUpperCase());

function StatCard({
  title,
  value,
  detail,
}: {
  title: string;
  value: string;
  detail: string;
}) {
  return (
    <div className="rounded-2xl border border-[#e7ede5] bg-white p-5 shadow-sm">
      <p className="text-sm font-medium text-gray-500">{title}</p>
      <p className="mt-3 text-3xl font-bold text-[#24583d]">{value}</p>
      <p className="mt-2 text-xs text-gray-500">{detail}</p>
    </div>
  );
}

export default function CustomerDashboardPage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { data: user, isLoading: userLoading, isError: userError } =
    useCurrentUser();

  useEffect(() => {
    if (userLoading) return;

    if (!user) {
      router.replace("/login?next=/customer");
      return;
    }

    if (user.role !== "customer") {
      router.replace("/");
    }
  }, [user, userLoading, router]);

  const isCustomer = user?.role === "customer";

  const statsQuery = useQuery({
    queryKey: ["customer", "stats"],
    queryFn: async () => {
      const response = await apiRequest<StatsResponse>("orders/stats");
      return response.data.stats;
    },
    enabled: isCustomer,
    retry: false,
  });

  const ordersQuery = useQuery({
    queryKey: ["customer", "orders"],
    queryFn: async () => {
      const response = await apiRequest<OrdersResponse>("orders/me");
      return response.data.orders;
    },
    enabled: isCustomer,
    retry: false,
  });

  const cancelMutation = useMutation({
    mutationFn: async (orderId: string) => {
      return apiRequest(`orders/${encodeURIComponent(orderId)}/cancel`, {
        method: "PATCH",
      });
    },
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["customer", "orders"] }),
        queryClient.invalidateQueries({ queryKey: ["customer", "stats"] }),
      ]);
    },
  });

  const retryPaymentMutation = useMutation({
    mutationFn: async (orderId: string) => {
      const response = await apiRequest<{ gatewayUrl: string }>("payments/sslcommerz/initiate", {
        method: "POST",
        body: JSON.stringify({ orderId }),
      });
      return response.data.gatewayUrl;
    },
    onSuccess: (gatewayUrl) => {
      window.location.assign(gatewayUrl);
    },
  });

  if (userLoading || (!user && !userError)) {
    return (
      <main className="flex min-h-[65vh] items-center justify-center bg-[#fafbf7] p-6">
        <p className="text-sm font-medium text-[#24583d]">
          Loading your dashboard...
        </p>
      </main>
    );
  }

  if (!isCustomer) {
    return (
      <main className="flex min-h-[65vh] items-center justify-center p-6">
        <p className="text-sm text-gray-600">Redirecting...</p>
      </main>
    );
  }

  const stats = statsQuery.data;
  const orders = ordersQuery.data ?? [];

  return (
    <main className="min-h-screen bg-[#fafbf7] px-4 py-10 sm:px-6 lg:px-8">
      <div className="w-full">
        <header className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wider text-green-700">
              GreenBasket account
            </p>
            <h1 className="mt-2 text-3xl font-bold text-gray-900 sm:text-4xl">
              Welcome, {user.name}
            </h1>
            <p className="mt-2 text-sm text-gray-500">
              Track your grocery orders and manage your purchases.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/products"
              className="rounded-xl bg-green-800 px-5 py-3 text-sm font-semibold text-white transition hover:bg-green-900"
            >
              Continue shopping
            </Link>
            <Link
              href="/profile"
              className="rounded-xl border border-gray-200 bg-white px-5 py-3 text-sm font-semibold text-gray-700 transition hover:bg-gray-50"
            >
              My profile
            </Link>
          </div>
        </header>

        <nav aria-label="Customer dashboard navigation" className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <Link href="/customer" className="flex min-h-12 items-center justify-center rounded-xl border border-green-200 bg-green-50 px-3 py-3 text-center text-sm font-semibold text-green-900 transition hover:bg-green-100">
            Overview
          </Link>
          <Link href="/products" className="flex min-h-12 items-center justify-center rounded-xl border border-gray-200 bg-white px-3 py-3 text-center text-sm font-semibold text-gray-700 transition hover:border-green-300 hover:text-green-800">
            Shop groceries
          </Link>
          <Link href="/cart" className="flex min-h-12 items-center justify-center rounded-xl border border-gray-200 bg-white px-3 py-3 text-center text-sm font-semibold text-gray-700 transition hover:border-green-300 hover:text-green-800">
            Shopping cart
          </Link>
          <Link href="/profile" className="flex min-h-12 items-center justify-center rounded-xl border border-gray-200 bg-white px-3 py-3 text-center text-sm font-semibold text-gray-700 transition hover:border-green-300 hover:text-green-800">
            My profile
          </Link>
        </nav>

        {statsQuery.isError && (
          <div className="mt-8 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            Could not load dashboard statistics. Please refresh the page.
          </div>
        )}
        {retryPaymentMutation.isError && (
          <div role="alert" className="mt-4 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {retryPaymentMutation.error.message}
          </div>
        )}

        <section id="overview" className="mt-8 grid grid-cols-1 gap-4 min-[420px]:grid-cols-2 xl:grid-cols-4">
          <StatCard
            title="Total orders"
            value={statsQuery.isLoading ? "..." : String(stats?.totalOrders ?? 0)}
            detail="All orders placed"
          />
          <StatCard
            title="Pending orders"
            value={statsQuery.isLoading ? "..." : String(stats?.pendingOrders ?? 0)}
            detail="Awaiting store confirmation"
          />
          <StatCard
            title="Completed orders"
            value={statsQuery.isLoading ? "..." : String(stats?.completedOrders ?? 0)}
            detail="Successfully delivered"
          />
          <StatCard
            title="Total spent"
            value={statsQuery.isLoading ? "..." : money(stats?.totalSpent ?? 0)}
            detail="Paid and delivered orders"
          />
        </section>

        <section className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <StatCard
            title="Pending payments"
            value={statsQuery.isLoading ? "..." : String(stats?.pendingPayments ?? 0)}
            detail="Orders awaiting payment"
          />
          <StatCard
            title="Cancelled orders"
            value={statsQuery.isLoading ? "..." : String(stats?.cancelledOrders ?? 0)}
            detail="Orders cancelled"
          />
        </section>

        <section className="mt-5">
          <MetricBars
            title="Your order overview"
            items={[
              { label: "Pending", value: stats?.pendingOrders ?? 0, color: "amber" },
              { label: "Completed", value: stats?.completedOrders ?? 0, color: "green" },
              { label: "Cancelled", value: stats?.cancelledOrders ?? 0, color: "red" },
            ]}
          />
        </section>

        <section id="orders" className="mt-10 overflow-hidden rounded-2xl border border-[#e7ede5] bg-white shadow-sm">
          <div className="flex flex-col gap-2 border-b border-gray-100 px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-7">
            <div>
              <h2 className="text-xl font-bold text-gray-900">My orders</h2>
              <p className="mt-1 text-sm text-gray-500">
                Your recent grocery purchases and payment information.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                void ordersQuery.refetch();
                void statsQuery.refetch();
              }}
              className="self-start rounded-lg border border-gray-200 px-4 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-50"
            >
              Refresh orders
            </button>
          </div>

          {ordersQuery.isLoading ? (
            <div className="space-y-3 p-6">
              {[1, 2, 3].map((item) => (
                <div
                  key={item}
                  className="h-24 animate-pulse rounded-xl bg-gray-100"
                />
              ))}
            </div>
          ) : ordersQuery.isError ? (
            <div className="p-8 text-center">
              <p className="text-sm text-red-600">
                Could not load your orders.
              </p>
              <button
                type="button"
                onClick={() => void ordersQuery.refetch()}
                className="mt-3 text-sm font-semibold text-green-800 underline"
              >
                Try again
              </button>
            </div>
          ) : orders.length === 0 ? (
            <div className="px-6 py-16 text-center">
              <h3 className="text-lg font-bold text-gray-800">
                No orders yet
              </h3>
              <p className="mt-2 text-sm text-gray-500">
                Your grocery orders will appear here after checkout.
              </p>
              <Link
                href="/products"
                className="mt-5 inline-flex rounded-xl bg-green-800 px-5 py-3 text-sm font-semibold text-white hover:bg-green-900"
              >
                Explore products
              </Link>
            </div>
          ) : (
            <div className="divide-y divide-gray-100">
              {orders.map((order) => {
                const canCancel =
                  order.orderStatus === "pending" &&
                  order.paymentStatus === "pending" &&
                  (order.paymentMethod === "cod" ||
                    (order.paymentMethod === "sslcommerz" && !order.transactionId));
                const canRetryPayment =
                  order.paymentMethod === "sslcommerz" &&
                  (order.paymentStatus === "failed" ||
                    (order.paymentStatus === "pending" && Boolean(order.transactionId))) &&
                  order.orderStatus !== "cancelled";

                return (
                  <article key={order._id} className="min-w-0 px-4 py-5 sm:px-7 sm:py-6">
                    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                      <div>
                        <p className="text-xs font-medium uppercase tracking-wider text-gray-400">
                          Order number
                        </p>
                        <h3 className="mt-1 break-all font-bold text-gray-900">
                          {order.orderNumber}
                        </h3>
                        <p className="mt-1 text-xs text-gray-500">
                          {order.createdAt
                            ? new Date(order.createdAt).toLocaleString()
                            : "Date unavailable"}
                        </p>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        <span className={`rounded-full px-3 py-1 text-xs font-semibold ${statusStyle(order.orderStatus)}`}>
                          {prettyStatus(order.orderStatus)}
                        </span>
                        <span className={`rounded-full px-3 py-1 text-xs font-semibold ${statusStyle(order.paymentStatus)}`}>
                          Payment: {prettyStatus(order.paymentStatus)}
                        </span>
                      </div>
                    </div>

                    <div className="mt-5 space-y-3">
                      {order.items.map((item, index) => (
                        <div
                          key={`${item.productId}-${index}`}
                          className="flex items-center justify-between gap-4 text-sm"
                        >
                          <div className="min-w-0">
                            <p className="truncate font-medium text-gray-800">
                              {item.productName}
                            </p>
                            <p className="mt-1 text-xs text-gray-500">
                              {item.storeName ? `${item.storeName} · ` : ""}{item.quantity} {item.unit || "unit"} {"\u00D7"} {money(item.unitPrice)}
                            </p>
                          </div>
                          <p className="shrink-0 font-semibold text-gray-800">
                            {money(item.lineTotal)}
                          </p>
                        </div>
                      ))}
                    </div>

                    <div className="mt-5 flex flex-col justify-between gap-3 border-t border-gray-100 pt-4 sm:flex-row sm:items-center">
                      <div>
                        <p className="text-xs text-gray-500">
                          {order.paymentMethod === "sslcommerz"
                            ? "Online payment"
                            : "Cash on delivery"}
                        </p>
                        <p className="mt-1 text-lg font-bold text-[#24583d]">
                          {money(order.totalAmount)}
                        </p>
                      </div>

                      {canRetryPayment && (
                        <button
                          type="button"
                          disabled={retryPaymentMutation.isPending}
                          onClick={() => retryPaymentMutation.mutate(order._id)}
                          className="rounded-lg bg-green-800 px-4 py-2 text-sm font-semibold text-white transition hover:bg-green-900 disabled:opacity-50"
                        >
                          {retryPaymentMutation.isPending ? "Connecting..." : "Retry payment"}
                        </button>
                      )}
                      {canCancel && (
                        <button
                          type="button"
                          disabled={cancelMutation.isPending}
                          onClick={() => {
                            if (
                              window.confirm(
                                "Are you sure you want to cancel this order?",
                              )
                            ) {
                              cancelMutation.mutate(order._id);
                            }
                          }}
                          className="rounded-lg border border-red-200 px-4 py-2 text-sm font-semibold text-red-700 transition hover:bg-red-50 disabled:opacity-50"
                        >
                          {cancelMutation.isPending ? "Cancelling..." : "Cancel order"}
                        </button>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}

          {cancelMutation.isError && (
            <p className="border-t border-red-100 bg-red-50 px-5 py-3 text-sm text-red-700">
              {cancelMutation.error instanceof Error
                ? cancelMutation.error.message
                : "Could not cancel this order."}
            </p>
          )}
          {cancelMutation.isSuccess && (
            <p className="border-t border-green-100 bg-green-50 px-5 py-3 text-sm text-green-800">
              Order cancellation request completed.
            </p>
          )}
        </section>
      </div>
    </main>
  );
}