"use client";

import Image from "next/image";

import {
  useEffect,
  useState,
  type ChangeEvent,
  type FormEvent,
} from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest, ApiError } from "@/lib/api-client";
import { Icon } from "@/components/ui/icon";
import { useCurrentUser, AUTH_QUERY_KEY } from "@/features/auth/use-current-user";
import { uploadAvatar } from "@/features/auth/upload-avatar";
import type { AuthPayload } from "@/features/auth/auth-types";

export default function ProfilePage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { data: user, isPending, isError } = useCurrentUser();

  const [name, setName] = useState<string | null>(null);
  const [image, setImage] = useState<File | null>(null);
  const [preview, setPreview] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    return () => {
      if (preview.startsWith("blob:")) URL.revokeObjectURL(preview);
    };
  }, [preview]);

  useEffect(() => {
    if (!isPending && user === null) router.replace("/login");
  }, [isPending, user, router]);

  function handleImageChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0] ?? null;
    if (!file) return;

    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setMessage("Only JPG, PNG and WebP images are supported.");
      event.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setMessage("Image size must be 5 MB or smaller.");
      event.target.value = "";
      return;
    }

    setImage(file);
    setPreview(URL.createObjectURL(file));
    setMessage("");
  }

  const updateMutation = useMutation({
    mutationFn: async () => {
      let photoURL = user?.photoURL;

      if (image) {
        photoURL = await uploadAvatar(image);
      }

      return apiRequest<AuthPayload>("auth/profile", {
        method: "PATCH",
        body: JSON.stringify({
          name: (name ?? user?.name ?? "").trim(),
          ...(photoURL !== undefined ? { photoURL } : {}),
        }),
      });
    },
    onSuccess: (result) => {
      queryClient.setQueryData(AUTH_QUERY_KEY, result.data.user);
      setImage(null);
      setPreview("");
      setMessage("Your profile has been updated successfully.");
    },
    onError: (error: Error) => {
      setMessage(
        error instanceof ApiError
          ? error.message
          : error.message || "Unable to update your profile.",
      );
    },
  });

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");

    const updatedName = (name ?? user?.name ?? "").trim();
    if (updatedName.length < 2 || updatedName.length > 80) {
      setMessage("Name must contain between 2 and 80 characters.");
      return;
    }

    updateMutation.mutate();
  }

  if (isPending) {
    return <main className="grid min-h-screen place-items-center bg-[#faf9f4] text-sm text-[#64816b]">Loading your profile...</main>;
  }

  if (isError) {
    return <main className="grid min-h-screen place-items-center bg-[#faf9f4] px-4 text-center text-sm text-red-600">Unable to load your profile. Please refresh the page.</main>;
  }

  if (!user) return null;

  const photo = preview || user.photoURL;
  const initials = user.name.trim().split(/\s+/).slice(0, 2).map((part) => part[0]?.toUpperCase()).join("");

  return (
    <main className="min-h-screen bg-[#faf9f4] px-4 py-12">
      <section className="mx-auto w-full max-w-2xl rounded-3xl border border-[#e9ede7] bg-white p-7 shadow-[0_18px_60px_rgba(23,59,41,0.07)] sm:p-10">
        <Link href="/" className="mb-8 inline-flex items-center gap-2 text-sm font-semibold text-[#24583d] hover:underline">
          <Icon name="arrow" size={16} /> Back to GreenBasket
        </Link>

        <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#64816b]">Account settings</p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-[#202c24]">My profile</h1>
        <p className="mt-2 text-sm text-[#7d887f]">Manage your personal information and profile photo.</p>

        <form onSubmit={handleSubmit} className="mt-8 space-y-6">
          <div className="flex flex-wrap items-center gap-5">
            <div className="grid h-24 w-24 shrink-0 place-items-center overflow-hidden rounded-full border border-[#e9ede7] bg-[#edf4e9] text-2xl font-bold text-[#24583d]">
              {photo ? (
                <Image src={photo} alt="Profile" width={96} height={96} unoptimized className="h-full w-full object-cover" />
              ) : (
                initials || "U"
              )}
            </div>

            <div>
              <label htmlFor="profile-photo" className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-[#edf4e9] px-4 py-3 text-sm font-bold text-[#24583d] hover:bg-[#e2eddf]">
                <Icon name="upload" size={17} /> Change photo
              </label>
              <input
                id="profile-photo"
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="sr-only"
                onChange={handleImageChange}
              />
              <p className="mt-2 text-xs text-[#89938a]">JPG, PNG or WebP. Maximum 5 MB.</p>
              {image && <p className="mt-1 max-w-64 truncate text-xs text-[#24583d]">{image.name}</p>}
              {image && (
                <button type="button" onClick={() => { setImage(null); setPreview(""); }} className="mt-1 text-xs font-semibold text-red-600 hover:underline">
                  Cancel photo change
                </button>
              )}
            </div>
          </div>

          <div>
            <label htmlFor="profile-name" className="text-sm font-semibold text-[#34463a]">Full name</label>
            <input
              id="profile-name"
              value={name ?? user.name}
              onChange={(event) => setName(event.target.value)}
              className="mt-2 w-full rounded-xl border border-[#e3e9e2] bg-white px-4 py-3 text-sm text-[#202c24] outline-none focus:border-[#24583d] focus:ring-2 focus:ring-[#24583d]/10"
              required
              minLength={2}
              maxLength={80}
            />
          </div>

          <div>
            <label className="text-sm font-semibold text-[#34463a]">Email address</label>
            <p className="mt-2 rounded-xl border border-[#e9ede7] bg-[#f8faf7] px-4 py-3 text-sm text-[#7d887f]">{user.email}</p>
            <p className="mt-1 text-xs text-[#89938a]">Email address cannot be changed here.</p>
          </div>

          <div>
            <label className="text-sm font-semibold text-[#34463a]">Account type</label>
            <p className="mt-2 rounded-xl border border-[#e9ede7] bg-[#f8faf7] px-4 py-3 text-sm capitalize text-[#7d887f]">{user.role.replace("_", " ")}</p>
          </div>

          {message && (
            <p role="status" className="rounded-xl bg-[#f4f7f1] px-4 py-3 text-sm text-[#24583d]">{message}</p>
          )}

          <button
            type="submit"
            disabled={updateMutation.isPending}
            className="w-full rounded-xl bg-[#24583d] px-5 py-3.5 text-sm font-bold text-white transition hover:bg-[#173b29] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {updateMutation.isPending ? "Saving profile..." : "Save changes"}
          </button>
        </form>
      </section>
    </main>
  );
}