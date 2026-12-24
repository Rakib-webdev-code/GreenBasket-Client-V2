"use client";

import { useState, type FormEvent } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/api-client";

type ReviewData = {
  average: number;
  count: number;
  canReview: boolean;
  reviews: { _id: string; customerName: string; rating: number; comment: string }[];
};

const stars = (value: number) => "★".repeat(Math.round(value)) + "☆".repeat(5 - Math.round(value));

export function ProductReviews({ productId }: { productId: string }) {
  const queryClient = useQueryClient();
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const query = useQuery({
    queryKey: ["reviews", productId],
    queryFn: async () => (await apiRequest<ReviewData>(`reviews/product/${productId}`)).data,
  });
  const save = useMutation({
    mutationFn: () => apiRequest(`reviews/product/${productId}`, { method: "POST", body: JSON.stringify({ rating, comment }) }),
    onSuccess: async () => {
      setComment("");
      await queryClient.invalidateQueries({ queryKey: ["reviews", productId] });
    },
  });
  const data = query.data;

  function submit(event: FormEvent) {
    event.preventDefault();
    save.mutate();
  }

  return (
    <section className="mt-10 rounded-3xl border border-[#e7ede5] bg-white p-6 sm:p-8">
      <h2 className="text-xl font-bold">Ratings and reviews</h2>
      {query.isError && <p role="alert" className="mt-2 text-red-700">{query.error.message}</p>}
      {data && (
        <p className="mt-2 text-gray-600">
          {data.count ? <><span className="text-amber-500">{stars(data.average)}</span> {data.average.toFixed(1)} out of 5 ({data.count})</> : "No reviews yet."}
        </p>
      )}
      {data?.canReview ? (
        <form onSubmit={submit} className="mt-4 space-y-3">
          <label className="block text-sm font-medium">
            Your rating
            <select value={rating} onChange={(event) => setRating(Number(event.target.value))} className="ml-2 rounded-lg border px-3 py-2">
              {[5, 4, 3, 2, 1].map((value) => <option key={value} value={value}>{value} star{value > 1 ? "s" : ""}</option>)}
            </select>
          </label>
          <textarea aria-label="Your review" value={comment} maxLength={500} rows={3} onChange={(event) => setComment(event.target.value)} placeholder="Share your experience" className="w-full rounded-xl border px-4 py-3" />
          {save.isError && <p role="alert" className="text-sm text-red-700">{save.error.message}</p>}
          {save.isSuccess && <p role="status" className="text-sm text-green-700">Your review was saved.</p>}
          <button disabled={save.isPending} className="rounded-xl bg-green-800 px-5 py-2.5 font-semibold text-white disabled:opacity-50">Submit review</button>
        </form>
      ) : data ? <p className="mt-3 text-sm text-gray-500">Customers can review after buying this product.</p> : null}
      <ul className="mt-5 divide-y">
        {data?.reviews.map((review) => (
          <li key={review._id} className="py-3">
            <p className="text-sm font-semibold">{review.customerName} <span className="text-amber-500">{stars(review.rating)}</span></p>
            <p className="break-words text-sm text-gray-600">{review.comment}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
