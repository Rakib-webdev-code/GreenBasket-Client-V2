"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { useCurrentUser } from "@/features/auth/use-current-user";
import { apiRequest } from "@/lib/api-client";
import { MetricBars } from "@/components/ui/metric-bars";

type Category = { _id: string; name: string };
type Store = {
  _id: string;
  name: string;
  description?: string;
  logo?: string;
  contactNumber: string;
  address: {
    addressLine: string;
    city: string;
    district: string;
    postalCode?: string;
    country: string;
  };
  status: "pending" | "active" | "inactive";
};
type Product = {
  _id: string;
  name: string;
  description: string;
  price: number;
  compareAtPrice?: number;
  images: string[];
  unit: string;
  stock: number;
  sku?: string;
  categoryId: Category | string;
  isActive: boolean;
};
type ProductList = {
  products: Product[];
  pagination: { page: number; limit: number; total: number; totalPages: number };
};
type StorePayload = {
  name: string;
  description: string;
  logo?: string;
  contactNumber: string;
  address: {
    addressLine: string;
    city: string;
    district: string;
    postalCode: string;
    country: string;
  };
};

type ManagerStats = {
  store: { id: string; name: string; status: string };
  productCount: number;
  availableProducts: number;
  lowStockProducts: number;
  outOfStockProducts: number;
  totalOrders: number;
  pendingOrders: number;
  processingOrders: number;
  completedOrders: number;
  revenue: number;
};

type ManagerOrder = {
  _id: string;
  orderNumber: string;
  customerId?: { name?: string; email?: string } | string | null;
  items: Array<{
    productId: string;
    productName: string;
    quantity: number;
    unit: string;
    unitPrice: number;
    lineTotal: number;
  }>;
  fulfillment: Array<{
    storeId: string;
    status: string;
    updatedAt?: string;
  }>;
  orderStatus: string;
  paymentStatus: string;
  paymentMethod: string;
  totalAmount: number;
  createdAt?: string;
};

type ManagerOrdersResponse = {
  orders: ManagerOrder[];
};

const managerMoney = (amount: number) =>
  `\u09F3${Number(amount || 0).toLocaleString("en-BD", {
    maximumFractionDigits: 2,
  })}`;

const fulfillmentOptions = [
  "confirmed",
  "processing",
  "ready_for_delivery",
  "out_for_delivery",
  "delivered",
  "cancelled",
];

const inputClass =
  "w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-900 outline-none transition focus:border-green-700 focus:ring-2 focus:ring-green-100";
const buttonClass =
  "rounded-xl bg-green-800 px-5 py-3 text-sm font-semibold text-white transition hover:bg-green-900 disabled:cursor-not-allowed disabled:opacity-50";

export default function ManagerDashboard() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { data: user, isLoading: userLoading } = useCurrentUser();

  const [storeForm, setStoreForm] = useState({
    name: "",
    description: "",
    logo: "",
    contactNumber: "",
    addressLine: "",
    city: "",
    district: "",
    postalCode: "",
    country: "Bangladesh",
  });
  const [productForm, setProductForm] = useState({
    name: "",
    description: "",
    price: "",
    compareAtPrice: "",
    unit: "piece",
    stock: "0",
    sku: "",
    categoryId: "",
  });
  const [imageUrl, setImageUrl] = useState("");
  const [editingProductId, setEditingProductId] = useState<string | null>(null);
  const [editingStore, setEditingStore] = useState(false);
  const [message, setMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  // Navigate after render, never during it.
  useEffect(() => {
    if (!userLoading && !user) router.replace("/login?next=/manager");
  }, [userLoading, user, router]);

  const storeQuery = useQuery({
    queryKey: ["manager", "store"],
    queryFn: async () => {
      const result = await apiRequest<Store>("stores/me");
      return result.data;
    },
    enabled: user?.role === "store_manager" &&
      user.managerApprovalStatus === "approved",
    retry: false,
  });

  const categoriesQuery = useQuery({
    queryKey: ["categories"],
    queryFn: async () => {
      const result = await apiRequest<Category[]>("categories");
      return result.data;
    },
  });

  const productsQuery = useQuery({
    queryKey: ["manager", "products"],
    queryFn: async () => {
      const result = await apiRequest<ProductList>("products/mine?page=1&limit=50");
      return result.data;
    },
    enabled: Boolean(storeQuery.data?._id),
  });

  const managerStatsQuery = useQuery({
    queryKey: ["manager", "stats"],
    queryFn: async () => {
      const result = await apiRequest<{ stats: ManagerStats }>("manager/stats");
      return result.data.stats;
    },
    enabled: storeQuery.data?.status === "active",
    retry: false,
  });

  const managerOrdersQuery = useQuery({
    queryKey: ["manager", "orders"],
    queryFn: async () => {
      const result = await apiRequest<ManagerOrdersResponse>(
        "manager/orders?page=1&limit=20"
      );
      return result.data.orders;
    },
    enabled: storeQuery.data?.status === "active",
    retry: false,
  });

  const fulfillmentMutation = useMutation({
    mutationFn: async ({
      orderId,
      status,
    }: {
      orderId: string;
      status: string;
    }) => {
      const result = await apiRequest<{ order: { orderStatus: string } }>(
        `manager/orders/${encodeURIComponent(orderId)}/fulfillment`,
        {
          method: "PATCH",
          body: JSON.stringify({ status }),
        }
      );
      return result.data.order;
    },
    onSuccess: async () => {
      setMessage("Order fulfillment status updated successfully.");
      setErrorMessage("");
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["manager", "orders"] }),
        queryClient.invalidateQueries({ queryKey: ["manager", "stats"] }),
      ]);
    },
    onError: (error: Error) => setErrorMessage(error.message),
  });

  const storeMutation = useMutation({
    mutationFn: async (payload: StorePayload) => {
      const storeId = storeQuery.data?._id;
      const endpoint = editingStore && storeId ? `stores/${storeId}` : "stores";
      const result = await apiRequest<Store>(endpoint, {
        method: editingStore ? "PATCH" : "POST",
        body: JSON.stringify(payload),
      });
      return result.data;
    },
    onSuccess: async () => {
      setMessage(editingStore ? "Store profile updated successfully." : "Store application submitted. Wait for Admin approval.");
      setEditingStore(false);
      setErrorMessage("");
      await queryClient.invalidateQueries({ queryKey: ["manager", "store"] });
    },
    onError: (error: Error) => setErrorMessage(error.message),
  });

  const uploadMutation = useMutation({
    mutationFn: async (file: File) => {
      const body = new FormData();
      body.append("image", file);
      const result = await apiRequest<{ photoURL: string }>(
        "uploads/product-image",
        { method: "POST", body },
      );
      return result.data.photoURL;
    },
    onSuccess: (url) => {
      setImageUrl(url);
      setMessage("Product image uploaded successfully.");
      setErrorMessage("");
    },
    onError: (error: Error) => setErrorMessage(error.message),
  });

  const productMutation = useMutation({
    mutationFn: async () => {
      const payload = {
        name: productForm.name.trim(),
        description: productForm.description.trim(),
        price: Number(productForm.price),
        ...(productForm.compareAtPrice
          ? { compareAtPrice: Number(productForm.compareAtPrice) }
          : {}),
        images: [imageUrl],
        unit: productForm.unit.trim(),
        stock: Number(productForm.stock),
        ...(productForm.sku.trim() ? { sku: productForm.sku.trim() } : {}),
        categoryId: productForm.categoryId,
      };
      const endpoint = editingProductId ? `products/${editingProductId}` : "products";
      const result = await apiRequest<Product>(endpoint, {
        method: editingProductId ? "PATCH" : "POST",
        body: JSON.stringify(payload),
      });
      return result.data;
    },
    onSuccess: async () => {
      setProductForm({
        name: "", description: "", price: "", compareAtPrice: "",
        unit: "piece", stock: "0", sku: "", categoryId: "",
      });
      setImageUrl("");
      setEditingProductId(null);
      setErrorMessage("");
      await queryClient.invalidateQueries({ queryKey: ["manager", "products"] });
      await queryClient.invalidateQueries({ queryKey: ["products"] });
    },
    onError: (error: Error) => setErrorMessage(error.message),
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest(`products/${id}`, { method: "DELETE" });
    },
    onSuccess: async () => {
      setMessage("Product deleted successfully.");
      await queryClient.invalidateQueries({ queryKey: ["manager", "products"] });
      await queryClient.invalidateQueries({ queryKey: ["products"] });
    },
    onError: (error: Error) => setErrorMessage(error.message),
  });

  async function submitStore(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");
    setErrorMessage("");
    storeMutation.mutate({
      name: storeForm.name,
      description: storeForm.description,
      ...(storeForm.logo ? { logo: storeForm.logo } : {}),
      contactNumber: storeForm.contactNumber,
      address: {
        addressLine: storeForm.addressLine,
        city: storeForm.city,
        district: storeForm.district,
        postalCode: storeForm.postalCode,
        country: storeForm.country,
      },
    });
  }

  function submitProduct(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");
    setErrorMessage("");
    if (!imageUrl && !editingProductId) {
      setErrorMessage("Please upload a product image first.");
      return;
    }
    if (Number(productForm.compareAtPrice) > 0 &&
        Number(productForm.compareAtPrice) < Number(productForm.price)) {
      setErrorMessage("Previous price must be greater than or equal to selling price.");
      return;
    }
    productMutation.mutate();
  }

  if (userLoading) {
    return <main className="mx-auto max-w-6xl p-8">Loading your dashboard...</main>;
  }

  if (!user) {
    return <main className="p-8">Redirecting to login...</main>;
  }

  if (user.role !== "store_manager") {
    return (
      <main className="mx-auto max-w-3xl p-8">
        <h1 className="text-2xl font-bold text-gray-900">Access denied</h1>
        <p className="mt-2 text-gray-600">This dashboard is only for Store Managers.</p>
        <Link className="mt-5 inline-block text-green-800 underline" href="/">Return home</Link>
      </main>
    );
  }

  if (user.managerApprovalStatus !== "approved") {
    const pending = user.managerApprovalStatus === "pending";
    return (
      <main className="mx-auto flex min-h-[70vh] max-w-2xl items-center px-5 min-w-0">
        <section className="w-full rounded-3xl border border-gray-200 bg-white p-8 shadow-sm">
          <p className="text-sm font-semibold uppercase tracking-wider text-green-800">
            GreenBasket Manager
          </p>
          <h1 className="mt-3 text-3xl font-bold text-gray-900">
            {pending ? "Your application is under review" : "Manager approval required"}
          </h1>
          <p className="mt-3 leading-7 text-gray-600">
            {pending
              ? "Your Store Manager account is waiting for Admin approval. Store and product management will become available after approval."
              : "Your manager application was not approved. Please contact the marketplace administrator."}
          </p>
          <Link href="/" className="mt-6 inline-block text-sm font-semibold text-green-800 underline">
            Back to GreenBasket
          </Link>
        </section>
      </main>
    );
  }

  const store = storeQuery.data;
  const products = productsQuery.data?.products ?? [];

  return (
    <main className="min-h-screen bg-[#f7f9f5] px-4 py-8 sm:px-6 lg:px-8">
      <div className="w-full">
        <header className="mb-8 flex flex-wrap items-center justify-between gap-4 min-w-0">
          <div>
            <p className="text-sm font-semibold text-green-800">GREENBASKET / MANAGER</p>
            <h1 className="mt-2 text-3xl font-bold tracking-tight text-gray-900">
              Store Manager Dashboard
            </h1>
            <p className="mt-2 text-sm text-gray-600">Welcome, {user.name}</p>
          </div>
          <Link href="/" className="rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700">
            View marketplace
          </Link>
        </header>

        {message ? (
          <div role="status" className="fixed right-4 top-4 z-[100] max-w-sm rounded-xl border border-green-200 bg-green-50 px-5 py-4 text-sm font-medium text-green-900 shadow-lg">{message}</div>
        ) : null}
        {errorMessage ? (
          <div role="alert" className="fixed right-4 top-4 z-[101] max-w-sm rounded-xl border border-red-200 bg-red-50 px-5 py-4 text-sm font-medium text-red-800 shadow-lg">{errorMessage}</div>
        ) : null}

        {storeQuery.isLoading && <p className="rounded-xl bg-white p-5">Loading store information...</p>}
        {storeQuery.isError && !store && (
          <div className="mb-6 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
            Could not load your store. If you have not created one yet, submit the form below. Otherwise refresh and check your server response.
          </div>
        )}

        {(!store || editingStore) && (
          <section className="rounded-3xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">
            <h2 className="text-xl font-bold text-gray-900">{editingStore ? "Edit store profile" : "Set up your store"}</h2>
            <p className="mt-2 text-sm text-gray-600">
              {editingStore ? "Update your store information." : "Submit your store details. It will remain pending until an Admin activates it."}
            </p>
            <form onSubmit={submitStore} className="mt-6 grid gap-4 md:grid-cols-2 min-w-0">
              <input className={inputClass} placeholder="Store name" required minLength={2} maxLength={100}
                value={storeForm.name} onChange={(e) => setStoreForm({ ...storeForm, name: e.target.value })} />
              <input className={inputClass} placeholder="Contact number" required
                value={storeForm.contactNumber} onChange={(e) => setStoreForm({ ...storeForm, contactNumber: e.target.value })} />
              <input className={inputClass} placeholder="Address line" required
                value={storeForm.addressLine} onChange={(e) => setStoreForm({ ...storeForm, addressLine: e.target.value })} />
              <input className={inputClass} placeholder="City" required
                value={storeForm.city} onChange={(e) => setStoreForm({ ...storeForm, city: e.target.value })} />
              <input className={inputClass} placeholder="District" required
                value={storeForm.district} onChange={(e) => setStoreForm({ ...storeForm, district: e.target.value })} />
              <input className={inputClass} placeholder="Postal code"
                value={storeForm.postalCode} onChange={(e) => setStoreForm({ ...storeForm, postalCode: e.target.value })} />
              <input className={inputClass} placeholder="Country" required
                value={storeForm.country} onChange={(e) => setStoreForm({ ...storeForm, country: e.target.value })} />
              <input className={inputClass} placeholder="Store logo URL (optional)" type="url"
                value={storeForm.logo} onChange={(e) => setStoreForm({ ...storeForm, logo: e.target.value })} />
              <textarea className={`${inputClass} md:col-span-2`} placeholder="Store description"
                rows={3} value={storeForm.description}
                onChange={(e) => setStoreForm({ ...storeForm, description: e.target.value })} />
              <button className={`${buttonClass} md:col-span-2`} disabled={storeMutation.isPending}>
                {storeMutation.isPending ? "Saving..." : editingStore ? "Save store changes" : "Submit store for approval"}
              </button>
              {editingStore && (
                <button type="button" className="md:col-span-2 text-sm font-semibold text-gray-600 underline"
                  onClick={() => setEditingStore(false)}>
                  Cancel store editing
                </button>
              )}
            </form>
          </section>
        )}

        {store && (
          <>
            <section className="mb-7 grid gap-4 sm:grid-cols-2 xl:grid-cols-3 min-w-0">
              <div className="rounded-2xl border border-gray-200 bg-white p-5">
                <p className="text-sm text-gray-500">My store</p>
                <h2 className="mt-2 text-xl font-bold text-gray-900">{store.name}</h2>
                <button type="button" className="mt-3 text-sm font-semibold text-green-800 underline" onClick={() => {
                  setStoreForm({ name: store.name, description: store.description ?? "", logo: store.logo ?? "", contactNumber: store.contactNumber, addressLine: store.address.addressLine, city: store.address.city, district: store.address.district, postalCode: store.address.postalCode ?? "", country: store.address.country });
                  setEditingStore(true);
                  setMessage(""); setErrorMessage("");
                }}>Edit store profile</button>
              </div>
              <div className="rounded-2xl border border-gray-200 bg-white p-5">
                <p className="text-sm text-gray-500">Store status</p>
                <p className="mt-2 text-xl font-bold capitalize text-gray-900">{store.status}</p>
              </div>
              <div className="rounded-2xl border border-gray-200 bg-white p-5">
                <p className="text-sm text-gray-500">My products</p>
                <p className="mt-2 text-2xl font-bold text-gray-900">{products.length}</p>
              </div>
            </section>

            {store.status !== "active" && (
              <div className="mb-6 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
                Your store is {store.status}. Product creation and updates require your store to be activated by Admin.
              </div>
            )}

            {store.status === "active" && (
              <>
                <section id="overview" className="mb-8">
                  <div className="mb-4">
                    <h2 className="text-xl font-bold text-gray-900">Store overview</h2>
                    <p className="mt-1 text-sm text-gray-600">
                      Performance and order activity for your store.
                    </p>
                  </div>

                  {managerStatsQuery.isLoading ? (
                    <div className="grid min-w-0 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                      {[1, 2, 3, 4, 5, 6].map((item) => (
                        <div key={item} className="h-28 animate-pulse rounded-2xl bg-white" />
                      ))}
                    </div>
                  ) : managerStatsQuery.isError ? (
                    <div role="alert" className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                      Could not load store statistics.
                      <button type="button" className="ml-2 font-semibold underline"
                        onClick={() => void managerStatsQuery.refetch()}>
                        Retry
                      </button>
                    </div>
                  ) : (
                    <>
                    <div className="grid min-w-0 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                      {[
                        ["Total products", managerStatsQuery.data?.productCount ?? 0],
                        ["Available products", managerStatsQuery.data?.availableProducts ?? 0],
                        ["Low stock products", managerStatsQuery.data?.lowStockProducts ?? 0],
                        ["Out of stock products", managerStatsQuery.data?.outOfStockProducts ?? 0],
                        ["Total orders", managerStatsQuery.data?.totalOrders ?? 0],
                        ["Pending orders", managerStatsQuery.data?.pendingOrders ?? 0],
                        ["Completed orders", managerStatsQuery.data?.completedOrders ?? 0],
                        ["Total sales", managerMoney(managerStatsQuery.data?.revenue ?? 0)],
                      ].map(([label, value]) => (
                        <div key={String(label)} className="rounded-2xl border border-gray-200 bg-white p-5">
                          <p className="text-sm text-gray-500">{label}</p>
                          <p className="mt-3 text-2xl font-bold text-green-900">{value}</p>
                        </div>
                      ))}
                    </div>
                    <div className="mt-5 grid gap-4 lg:grid-cols-2">
                      <MetricBars
                        title="Inventory health"
                        items={[
                          { label: "Available", value: managerStatsQuery.data?.availableProducts ?? 0, color: "green" },
                          { label: "Low stock", value: managerStatsQuery.data?.lowStockProducts ?? 0, color: "amber" },
                          { label: "Out of stock", value: managerStatsQuery.data?.outOfStockProducts ?? 0, color: "red" },
                        ]}
                      />
                      <MetricBars
                        title="Order progress"
                        items={[
                          { label: "Pending", value: managerStatsQuery.data?.pendingOrders ?? 0, color: "amber" },
                          { label: "Processing", value: managerStatsQuery.data?.processingOrders ?? 0, color: "blue" },
                          { label: "Completed", value: managerStatsQuery.data?.completedOrders ?? 0, color: "green" },
                        ]}
                      />
                    </div>
                    </>
                  )}
                </section>

                <section id="orders" className="mb-8 overflow-hidden rounded-3xl border border-gray-200 bg-white shadow-sm">
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-100 p-6 min-w-0">
                    <div>
                      <h2 className="text-xl font-bold text-gray-900">My store orders</h2>
                      <p className="mt-1 text-sm text-gray-600">
                        Only items and fulfillment belonging to your store are shown.
                      </p>
                    </div>
                    <button type="button"
                      onClick={() => void managerOrdersQuery.refetch()}
                      className="rounded-lg border border-gray-200 px-4 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-50">
                      Refresh orders
                    </button>
                  </div>

                  {managerOrdersQuery.isLoading ? (
                    <div className="space-y-3 p-6">
                      {[1, 2, 3].map((item) => (
                        <div key={item} className="h-24 animate-pulse rounded-xl bg-gray-100" />
                      ))}
                    </div>
                  ) : managerOrdersQuery.isError ? (
                    <div className="p-8 text-center text-sm text-red-600">
                      Could not load store orders.
                      <button type="button" className="ml-2 font-semibold underline"
                        onClick={() => void managerOrdersQuery.refetch()}>
                        Retry
                      </button>
                    </div>
                  ) : (managerOrdersQuery.data ?? []).length === 0 ? (
                    <p className="p-10 text-center text-sm text-gray-500">
                      No orders for your store yet.
                    </p>
                  ) : (
                    <div className="divide-y divide-gray-100">
                      {(managerOrdersQuery.data ?? []).map((order) => {
                        const fulfillment = order.fulfillment[0];
                        const currentStatus = fulfillment?.status ?? "pending";
                        const canUpdate = currentStatus !== "cancelled" &&
                          currentStatus !== "delivered";

                        return (
                          <article key={order._id} className="p-6">
                            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start min-w-0">
                              <div>
                                <p className="text-xs uppercase tracking-wide text-gray-400">Order number</p>
                                <h3 className="mt-1 break-all font-bold text-gray-900">{order.orderNumber}</h3>
                                <p className="mt-1 text-xs text-gray-500">
                                  {order.createdAt
                                    ? new Date(order.createdAt).toLocaleString()
                                    : "Date unavailable"}
                                </p>
                                <p className="mt-1 text-sm text-gray-600">
                                  Customer: {order.customerId && typeof order.customerId === "object"
                                    ? `${order.customerId.name ?? "Customer"}${order.customerId.email ? ` (${order.customerId.email})` : ""}`
                                    : "Customer"}
                                </p>
                              </div>
                              <div className="flex flex-wrap gap-2 text-xs min-w-0">
                                <span className="rounded-full bg-amber-50 px-3 py-1.5 font-semibold capitalize text-amber-800">
                                  {currentStatus.replaceAll("_", " ")}
                                </span>
                                <span className="rounded-full bg-gray-100 px-3 py-1.5 font-semibold capitalize text-gray-700">
                                  Payment: {order.paymentStatus === "pending" ? "unpaid" : order.paymentStatus}
                                </span>
                              </div>
                            </div>

                            <div className="mt-4 space-y-2">
                              {order.items.map((item, index) => (
                                <div key={`${item.productId}-${index}`}
                                  className="flex flex-wrap justify-between gap-2 text-sm min-w-0">
                                  <span className="min-w-0 break-words text-gray-700">
                                    {item.productName} × {item.quantity} {item.unit}
                                  </span>
                                  <span className="font-semibold text-gray-800">
                                    {managerMoney(item.lineTotal)}
                                  </span>
                                </div>
                              ))}
                            </div>

                            <div className="mt-4 flex flex-col justify-between gap-3 border-t border-gray-100 pt-4 sm:flex-row sm:items-center min-w-0">
                              <p className="font-bold text-green-900">
                                Store items: {managerMoney(
                                  order.items.reduce((sum, item) => sum + item.lineTotal, 0)
                                )}
                              </p>
                              {canUpdate && (
                                <label className="flex flex-wrap items-center gap-3 text-sm min-w-0">
                                  <span className="font-medium text-gray-600">Update fulfillment:</span>
                                  <select
                                    className={inputClass + " w-full max-w-full sm:w-auto sm:min-w-48"}
                                    value={currentStatus}
                                    disabled={fulfillmentMutation.isPending}
                                    onChange={(event) => {
                                      fulfillmentMutation.mutate({
                                        orderId: order._id,
                                        status: event.target.value,
                                      });
                                    }}
                                  >
                                    {!fulfillmentOptions.includes(currentStatus) && (
                                      <option value={currentStatus}>{currentStatus}</option>
                                    )}
                                    {fulfillmentOptions.map((status) => (
                                      <option key={status} value={status}>
                                        {status.replaceAll("_", " ")}
                                      </option>
                                    ))}
                                  </select>
                                </label>
                              )}
                            </div>
                          </article>
                        );
                      })}
                    </div>
                  )}
                </section>
              </>
            )}

            <section id="add-product" className="mb-8 rounded-3xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">
              <h2 className="text-xl font-bold text-gray-900">{editingProductId ? "Edit product" : "Add a product"}</h2>
              <p className="mt-1 text-sm text-gray-600">Upload an image and enter the product details.</p>
              <form onSubmit={submitProduct} className="mt-6 grid gap-4 md:grid-cols-2 min-w-0">
                <input className={inputClass} placeholder="Product name" required minLength={2}
                  value={productForm.name} onChange={(e) => setProductForm({ ...productForm, name: e.target.value })} />
                <select className={inputClass} required value={productForm.categoryId}
                  onChange={(e) => setProductForm({ ...productForm, categoryId: e.target.value })}>
                  <option value="">Select category</option>
                  {(categoriesQuery.data ?? []).map((category) => (
                    <option key={category._id} value={category._id}>{category.name}</option>
                  ))}
                </select>
                <input className={inputClass} type="number" min="0.01" step="0.01" placeholder="Selling price" required
                  value={productForm.price} onChange={(e) => setProductForm({ ...productForm, price: e.target.value })} />
                <input className={inputClass} type="number" min="0.01" step="0.01" placeholder="Previous price (optional)"
                  value={productForm.compareAtPrice} onChange={(e) => setProductForm({ ...productForm, compareAtPrice: e.target.value })} />
                <input className={inputClass} placeholder="Unit (e.g. kg, piece, litre)" required
                  value={productForm.unit} onChange={(e) => setProductForm({ ...productForm, unit: e.target.value })} />
                <input className={inputClass} type="number" min="0" step="1" placeholder="Stock quantity" required
                  value={productForm.stock} onChange={(e) => setProductForm({ ...productForm, stock: e.target.value })} />
                <input className={inputClass} placeholder="SKU (optional)"
                  value={productForm.sku} onChange={(e) => setProductForm({ ...productForm, sku: e.target.value })} />
                <label className="flex cursor-pointer items-center justify-center rounded-xl border border-dashed border-green-300 bg-green-50 px-4 py-3 text-sm font-semibold text-green-900 min-w-0">
                  {uploadMutation.isPending ? "Uploading image..." : imageUrl ? "Image uploaded - choose another" : "Choose product image"}
                  <input className="sr-only" type="file" accept="image/jpeg,image/png,image/webp"
                    disabled={uploadMutation.isPending}
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) {
                        if (file.size > 5 * 1024 * 1024) {
                          setErrorMessage("Image must be 5 MB or smaller.");
                          return;
                        }
                        uploadMutation.mutate(file);
                      }
                      e.currentTarget.value = "";
                    }} />
                </label>
                {imageUrl && (
                  <div className="md:col-span-2">
                    <Image src={imageUrl} alt="Product preview" width={128} height={128} unoptimized className="h-32 w-32 rounded-xl border border-gray-200 object-cover" />
                  </div>
                )}
                <textarea className={`${inputClass} md:col-span-2`} rows={4}
                  placeholder="Product description (at least 5 characters)" required minLength={5}
                  value={productForm.description}
                  onChange={(e) => setProductForm({ ...productForm, description: e.target.value })} />
                <button className={`${buttonClass} md:col-span-2`}
                  disabled={store.status !== "active" || productMutation.isPending || uploadMutation.isPending || (!imageUrl && !editingProductId) || categoriesQuery.isLoading}>
                  {productMutation.isPending ? "Saving..." : editingProductId ? "Save product changes" : "Add product to my store"}
                </button>
                {editingProductId && (
                  <button type="button" className="md:col-span-2 text-sm font-semibold text-gray-600 underline"
                    onClick={() => {
                      setEditingProductId(null);
                      setImageUrl("");
                      setProductForm({
                        name: "", description: "", price: "", compareAtPrice: "",
                        unit: "piece", stock: "0", sku: "", categoryId: "",
                      });
                      setMessage("");
                      setErrorMessage("");
                    }}>
                    Cancel product editing
                  </button>
                )}
              </form>
            </section>

            <section id="products" className="rounded-3xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">
              <div className="flex flex-wrap items-center justify-between gap-3 min-w-0">
                <div>
                  <h2 className="text-xl font-bold text-gray-900">My products</h2>
                  <p className="mt-1 text-sm text-gray-600">Only products belonging to your store are listed here.</p>
                </div>
                <span className="rounded-full bg-green-50 px-3 py-1.5 text-sm font-semibold text-green-800">
                  {productsQuery.data?.pagination.total ?? products.length} products
                </span>
              </div>

              {productsQuery.isLoading && <p className="py-8 text-sm text-gray-500">Loading products...</p>}
              {productsQuery.isError && <p role="alert" className="py-8 text-sm text-red-600">Could not load your products. Please refresh.</p>}
              {!productsQuery.isLoading && !productsQuery.isError && products.length === 0 && (
                <p className="mt-5 rounded-xl bg-gray-50 p-8 text-center text-sm text-gray-500">
                  No products yet. Add your first product using the form above.
                </p>
              )}

              <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 min-w-0">
                {products.map((product) => (
                  <article key={product._id} className="overflow-hidden rounded-2xl border border-gray-200">
                    {product.images[0] && (
                      <Image src={product.images[0]} alt={product.name} width={480} height={176} unoptimized className="h-44 w-full object-cover" />
                    )}
                    <div className="p-4">
                      <h3 className="font-bold text-gray-900">{product.name}</h3>
                      <p className="mt-1 text-sm text-gray-500">
                        ৳{product.price} / {product.unit}
                      </p>
                      <p className="mt-1 text-sm text-gray-600">Stock: {product.stock}</p>
                      <p className="mt-1 text-xs capitalize text-gray-500">
                        {product.isActive ? "Active" : "Inactive"}
                      </p>
                      <button type="button"
                        className="mr-2 mt-4 rounded-lg border border-green-200 px-3 py-2 text-xs font-semibold text-green-800 hover:bg-green-50"
                        onClick={() => {
                          setEditingProductId(product._id);
                          setProductForm({
                            name: product.name,
                            description: product.description,
                            price: String(product.price),
                            compareAtPrice: product.compareAtPrice ? String(product.compareAtPrice) : "",
                            unit: product.unit,
                            stock: String(product.stock),
                            sku: product.sku ?? "",
                            categoryId: typeof product.categoryId === "string" ? product.categoryId : product.categoryId._id,
                          });
                          setImageUrl(product.images[0] ?? "");
                          setMessage("Editing " + product.name);
                          setErrorMessage("");
                          window.scrollTo({ top: 0, behavior: "smooth" });
                        }}>
                        Edit / Update stock
                      </button>
                      <button type="button"
                        className="mt-4 rounded-lg border border-red-200 px-3 py-2 text-xs font-semibold text-red-700 hover:bg-red-50 disabled:opacity-50"
                        disabled={deleteMutation.isPending}
                        onClick={() => {
                          if (window.confirm(`Delete ${product.name}?`)) {
                            deleteMutation.mutate(product._id);
                          }
                        }}>
                        Delete product
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            </section>
          </>
        )}
      </div>
    </main>
  );
}