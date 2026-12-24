"use client";

import { useState, type FormEvent } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/api-client";

type Coupon = {
  _id: string;
  code: string;
  type: "percent" | "fixed";
  value: number;
  minOrder: number;
  usageLimit: number;
  usedCount: number;
  expiresAt: string;
  isActive: boolean;
};

const empty = { code: "", type: "percent", value: "10", minOrder: "0", usageLimit: "100", expiresAt: "" };
const inputClass = "mt-1 w-full rounded-lg border px-3 py-2 text-sm";

export function CouponManagement() {
  const queryClient = useQueryClient();
  const [form, setForm] = useState(empty);
  const query = useQuery({
    queryKey: ["admin", "coupons"],
    queryFn: async () => (await apiRequest<Coupon[]>("coupons")).data ?? [],
  });
  const refresh = () => queryClient.invalidateQueries({ queryKey: ["admin", "coupons"] });
  const create = useMutation({
    mutationFn: () =>
      apiRequest("coupons", {
        method: "POST",
        body: JSON.stringify({
          code: form.code,
          type: form.type,
          value: Number(form.value),
          minOrder: Number(form.minOrder),
          usageLimit: Number(form.usageLimit),
          expiresAt: `${form.expiresAt}T23:59:59`,
        }),
      }),
    onSuccess: async () => {
      setForm(empty);
      await refresh();
    },
  });
  const toggle = useMutation({
    mutationFn: (coupon: Coupon) =>
      apiRequest(`coupons/${coupon._id}`, { method: "PATCH", body: JSON.stringify({ isActive: !coupon.isActive }) }),
    onSuccess: refresh,
  });

  function submit(event: FormEvent) {
    event.preventDefault();
    create.mutate();
  }

  const field = (key: keyof typeof empty, label: string, type = "text") => (
    <label className="text-sm font-medium">
      {label}
      <input required type={type} min={type === "number" ? 0 : undefined} value={form[key]} onChange={(event) => setForm({ ...form, [key]: event.target.value })} className={inputClass} />
    </label>
  );
  const error = query.error ?? create.error ?? toggle.error;

  return (
    <section id="coupons" className="mt-8">
      <h2 className="text-lg font-bold text-[#173b29]">Coupons</h2>
      <p className="mt-1 text-sm text-gray-500">Each customer can use a coupon once.</p>
      {error && <p role="alert" className="mt-3 text-sm text-red-700">{error.message}. Check the code, value and expiry date.</p>}
      <form onSubmit={submit} className="mt-4 grid gap-3 rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:grid-cols-3">
        {field("code", "Code (e.g. SAVE10)")}
        <label className="text-sm font-medium">
          Type
          <select value={form.type} onChange={(event) => setForm({ ...form, type: event.target.value })} className={inputClass}>
            <option value="percent">Percent (%)</option>
            <option value="fixed">Fixed amount (৳)</option>
          </select>
        </label>
        {field("value", "Value", "number")}
        {field("minOrder", "Minimum order (৳)", "number")}
        {field("usageLimit", "Total usage limit", "number")}
        {field("expiresAt", "Expiry date", "date")}
        <button disabled={create.isPending} className="rounded-lg bg-[#1f5c3d] px-4 py-2 text-sm font-semibold text-white disabled:opacity-50 sm:col-span-3">Create coupon</button>
      </form>
      <div className="mt-4 divide-y divide-gray-100 rounded-2xl border border-gray-100 bg-white">
        {query.data?.length === 0 && <p className="p-5 text-sm text-gray-500">No coupons yet.</p>}
        {query.data?.map((coupon) => (
          <div key={coupon._id} className="flex flex-wrap items-center justify-between gap-3 p-5">
            <div>
              <p className="font-bold text-[#173b29]">{coupon.code} · {coupon.type === "percent" ? `${coupon.value}%` : `৳${coupon.value}`}</p>
              <p className="text-sm text-gray-500">Used {coupon.usedCount}/{coupon.usageLimit} · Min ৳{coupon.minOrder} · Expires {new Date(coupon.expiresAt).toLocaleDateString()}</p>
            </div>
            <button type="button" disabled={toggle.isPending} onClick={() => toggle.mutate(coupon)} className="rounded-lg border border-[#1f5c3d] px-4 py-2 text-sm font-semibold text-[#1f5c3d]">
              {coupon.isActive ? "Deactivate" : "Activate"}
            </button>
          </div>
        ))}
      </div>
    </section>
  );
}
