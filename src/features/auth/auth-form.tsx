"use client";

import Image from "next/image";
import Script from "next/script";
import Link from "next/link";
import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { z } from "zod";
import { authClient, unwrap } from "@/lib/auth-client";
import { apiRequest } from "@/lib/api-client";
import { clientEnv } from "@/lib/env";
import type { AuthPayload } from "./auth-types";
import { AUTH_QUERY_KEY } from "./use-current-user";
import { uploadAvatar } from "./upload-avatar";
import { Icon } from "@/components/ui/icon";
import { useCartStore } from "@/features/cart/cart-store";
import { SiteFooter } from "@/components/layout/site-footer";

type AuthMode = "login" | "register";

interface GoogleCredentialResponse {
  credential: string;
}

interface GoogleIdentity {
  accounts: {
    id: {
      initialize: (options: {
        client_id: string;
        callback: (response: GoogleCredentialResponse) => void;
      }) => void;
      renderButton: (
        element: HTMLElement,
        options: {
          theme: "outline";
          size: "large";
          shape: "rectangular";
          text: "continue_with";
          width: number;
        }
      ) => void;
    };
  };
}

const loginSchema = z.object({
  email: z.string().trim().email("Enter a valid email address"),
  password: z.string().min(1, "Password is required"),
});

const registerSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(80),
  email: z.string().trim().email("Enter a valid email address"),
  password: z.string()
    .min(6, "Password must contain at least 6 characters")
    .regex(/[a-z]/, "Add at least one lowercase letter")
    .regex(/[A-Z]/, "Add at least one uppercase letter"),
  confirmPassword: z.string(),
  role: z.enum(["customer", "store_manager"]),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords do not match",
  path: ["confirmPassword"],
});

interface AuthFormProps {
  mode: AuthMode;
}

export function AuthForm({ mode }: AuthFormProps) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const isRegister = mode === "register";
  const googleClientId = clientEnv.googleClientId;
  const googleButtonRef = useRef<HTMLDivElement>(null);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [role, setRole] = useState<"customer" | "store_manager">("customer");
  const roleRef = useRef(role);
  useEffect(() => {
    roleRef.current = role;
  }, [role]);
  const [image, setImage] = useState<File | null>(null);
  const [preview, setPreview] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [message, setMessage] = useState("");
  const notice = !isRegister && typeof window !== "undefined" && new URLSearchParams(window.location.search).get("registered") === "1" ? "Registration successful. Please sign in with your new account." : "";
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [googleScriptReady, setGoogleScriptReady] = useState(false);


  useEffect(() => {
    return () => {
      if (preview.startsWith("blob:")) URL.revokeObjectURL(preview);
    };
  }, [preview]);

  const finishAuthentication = (user: AuthPayload["user"]) => {
    queryClient.setQueryData(AUTH_QUERY_KEY, user);
    useCartStore.getState().switchAccount(user.role === "customer" ? user.id : null);

    const params = new URLSearchParams(window.location.search);
    const requestedPath = params.get("next");

    let destination =
      user.role === "admin"
        ? "/admin"
        : user.role === "store_manager"
          ? "/manager"
          : "/customer";

    if (requestedPath?.startsWith("/") && !requestedPath.startsWith("//")) {
      const requestedUrl = new URL(requestedPath, window.location.origin);

      if (requestedUrl.origin === window.location.origin) {
        destination = requestedUrl.pathname + requestedUrl.search + requestedUrl.hash;

        const productId = requestedUrl.searchParams.get("addToCart");
        const productDetailMatch = requestedUrl.pathname.match(
          /^\/products\/([a-f\d]{24})$/i
        );

        if (
          requestedUrl.pathname === "/" &&
          productId &&
          /^[a-f\d]{24}$/i.test(productId)
        ) {
          useCartStore.getState().addItem(productId);
          destination = "/";
        } else if (
          productDetailMatch &&
          productId === "1"
        ) {
          useCartStore.getState().addItem(productDetailMatch[1]);
          destination = requestedUrl.pathname;
        }
      }
    }

    router.replace(destination);
    router.refresh();
  };

  const mutation = useMutation({
    mutationFn: async () => {
      let uploadedPhotoURL: string | undefined;

      if (isRegister && image) {
        const uploaded = await uploadAvatar(image);
        uploadedPhotoURL = uploaded;
      }

      if (isRegister) {
        await unwrap(
          authClient.signUp.email(
            {
              name,
              email,
              password,
              ...(uploadedPhotoURL ? { image: uploadedPhotoURL } : {}),
            },
            { headers: { "x-gb-role": role } },
          ),
        );
        return null;
      }

      await unwrap(authClient.signIn.email({ email, password }));
      return apiRequest<AuthPayload>("auth/me");
    },
    onSuccess: async (result) => {
      if (!result) {
        queryClient.setQueryData(AUTH_QUERY_KEY, null);
        router.replace("/login?registered=1");
        router.refresh();
        return;
      }
      finishAuthentication(result.data.user);
    },
    onError: (error: Error) => {
      setMessage(error.message || "Something went wrong. Please try again.");
    },
  });

  const { mutate: loginWithGoogle, isPending: isGooglePending } = useMutation({
    mutationFn: async (credential: string) => {
      await unwrap(
        authClient.signIn.social(
          { provider: "google", idToken: { token: credential } },
          { headers: { "x-gb-role": isRegister ? roleRef.current : "customer" } },
        ),
      );
      return apiRequest<AuthPayload>("auth/me");
    },
    onSuccess: (result) => finishAuthentication(result.data.user),
    onError: (error: Error) => {
      setMessage(error.message || "Google sign-in failed. Please try again.");
    },
  });

  useEffect(() => {
    if (!googleScriptReady || !googleClientId || !googleButtonRef.current) {
      return;
    }

    const google = (window as Window & { google?: GoogleIdentity }).google;

    if (!google) {
      return;
    }

    google.accounts.id.initialize({
      client_id: googleClientId,
      callback: (response) => {
        setMessage("");
        if (response.credential) {
          loginWithGoogle(response.credential);
        }
      },
    });

    google.accounts.id.renderButton(googleButtonRef.current, {
      theme: "outline",
      size: "large",
      shape: "rectangular",
      text: "continue_with",
      width: Math.min(360, googleButtonRef.current.clientWidth || 360),
    });
  }, [googleScriptReady, googleClientId, loginWithGoogle]);

  function handleImageChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0] ?? null;
    setMessage("");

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

    if (preview.startsWith("blob:")) URL.revokeObjectURL(preview);
    setImage(file);
    setPreview(URL.createObjectURL(file));
  }

  function removeImage() {
    if (preview.startsWith("blob:")) URL.revokeObjectURL(preview);
    setImage(null);
    setPreview("");
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");

    setFieldErrors({});

    const result = isRegister
      ? registerSchema.safeParse({
          name,
          email,
          password,
          confirmPassword,
          role,
        })
      : loginSchema.safeParse({ email, password });

    if (!result.success) {
      const errors: Record<string, string> = {};

      for (const issue of result.error.issues) {
        const key = String(issue.path[0] ?? "form");
        if (!errors[key]) errors[key] = issue.message;
      }

      setFieldErrors(errors);
      return;
    }

    mutation.mutate();
  }

  const inputClass =
    "mt-2 w-full rounded-xl border border-[#e3e9e2] bg-white px-4 py-3.5 text-sm text-[#202c24] outline-none transition placeholder:text-[#a0aaa1] focus:border-[#24583d] focus:ring-4 focus:ring-[#24583d]/10";

  function fieldError(key: string) {
    return fieldErrors[key] ? (
      <p className="mt-1.5 text-xs text-red-600">{fieldErrors[key]}</p>
    ) : null;
  }

  return (
    <>
      {notice ? (
        <div role="status" className="fixed right-4 top-4 z-[100] max-w-sm rounded-xl border border-green-200 bg-green-50 px-5 py-4 text-sm font-medium text-green-900 shadow-lg">
          {notice}
        </div>
      ) : null}
      {message ? (
        <div role="alert" className="fixed right-4 top-4 z-[100] max-w-sm rounded-xl border border-red-200 bg-red-50 px-5 py-4 text-sm font-medium text-red-800 shadow-lg">
          {message}
        </div>
      ) : null}
      {googleClientId ? (
        <Script
          src="https://accounts.google.com/gsi/client"
          strategy="afterInteractive"
          onReady={() => setGoogleScriptReady(true)}
          onError={() => setMessage("Google sign-in could not be loaded.")}
        />
      ) : null}

      <main className="min-h-screen bg-[#faf9f4] lg:grid lg:grid-cols-[0.92fr_1.08fr]">
        <aside className="relative hidden min-h-screen overflow-hidden bg-[#173b29] px-12 py-12 text-white lg:flex lg:flex-col lg:justify-between xl:px-20">
          <div className="absolute -right-40 top-20 h-[480px] w-[480px] rounded-full border border-white/10" />
          <div className="absolute -right-20 top-40 h-[340px] w-[340px] rounded-full border border-white/10" />
          <div className="absolute -bottom-52 -left-32 h-[520px] w-[520px] rounded-full bg-[#315b3c]/50 blur-3xl" />

          <Link href="/" className="relative z-10 inline-flex items-center gap-3">
            <span className="grid h-12 w-12 place-items-center rounded-2xl bg-[#a8ca80] text-2xl font-black text-[#173b29]">
              G
            </span>
            <span className="text-2xl font-extrabold tracking-tight">
              GreenBasket
            </span>
          </Link>

          <div className="relative z-10 my-12 max-w-xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-2 text-xs font-semibold tracking-wide text-[#c8dfad]">
              <span className="h-2 w-2 rounded-full bg-[#a8ca80]" />
              FRESHNESS EVERY DAY
            </span>

            <h2 className="mt-8 text-5xl font-bold leading-[1.12] tracking-tight xl:text-6xl">
              Good food.
              <br />
              Better living.
              <br />
              <span className="text-[#b9d895]">Delivered fresh.</span>
            </h2>

            <p className="mt-6 max-w-md text-base leading-8 text-[#d0dfd1]">
              Your everyday groceries, carefully selected and delivered with
              care. Make fresh choices for a happier home.
            </p>

            <div className="mt-12 grid grid-cols-3 gap-3">
              <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                <span className="text-3xl">🥬</span>
                <p className="mt-3 text-xs font-semibold text-[#e1ebdc]">Fresh produce</p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                <span className="text-3xl">🚚</span>
                <p className="mt-3 text-xs font-semibold text-[#e1ebdc]">Easy delivery</p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                <span className="text-3xl">🌱</span>
                <p className="mt-3 text-xs font-semibold text-[#e1ebdc]">Better choices</p>
              </div>
            </div>
          </div>

          <div className="relative z-10 flex items-center justify-between gap-4 border-t border-white/15 pt-6 text-xs text-[#c0d0c2]">
            <span>Freshness you can trust.</span>
            <span>© GreenBasket</span>
          </div>
        </aside>

        <section className="flex min-h-screen flex-col px-5 py-7 sm:px-10 lg:justify-center lg:px-12 xl:px-20">
          <div className="mx-auto w-full max-w-[480px]">
            <div className="mb-8 flex items-center justify-between lg:hidden">
              <Link href="/" className="inline-flex items-center gap-2">
                <span className="grid h-10 w-10 place-items-center rounded-xl bg-[#24583d] text-lg font-bold text-white">
                  G
                </span>
                <span className="text-xl font-bold tracking-tight text-[#173b29]">
                  GreenBasket
                </span>
              </Link>
              <Link href="/" className="text-xs font-semibold text-[#718071] hover:text-[#24583d]">
                Home
              </Link>
            </div>

            <div className="mb-7">
              <p className="mb-3 text-xs font-bold uppercase tracking-[0.2em] text-[#78916b]">
                {isRegister ? "Join our community" : "Welcome back"}
              </p>
              <h1 className="text-3xl font-bold tracking-tight text-[#202c24] sm:text-4xl">
                {isRegister ? "Create your account" : "Sign in to GreenBasket"}
              </h1>
              <p className="mt-3 text-sm leading-7 text-[#7d887f]">
                {isRegister
                  ? "Start enjoying fresh groceries and convenient delivery."
                  : "Good to see you again. Sign in to continue shopping."}
              </p>
            </div>

            <div className="flex min-h-12 w-full justify-center overflow-hidden rounded-xl">
              {googleClientId ? (
                <div ref={googleButtonRef} className="w-full" />
              ) : (
                <button
                  type="button"
                  disabled
                  className="w-full rounded-xl border border-[#e3e9e2] bg-white px-4 py-3 text-sm font-semibold text-[#89938a]"
                  title="Google sign-in requires client configuration."
                >
                  Continue with Google (configuration required)
                </button>
              )}
            </div>

            {isRegister && (
              <p className="mt-2 text-center text-xs text-[#89938a]">
                Google sign-up uses the account type selected below.
              </p>
            )}

            <div className="my-6 flex items-center gap-4">
              <span className="h-px flex-1 bg-[#e6ebe3]" />
              <span className="text-xs font-medium text-[#9aa39a]">OR CONTINUE WITH EMAIL</span>
              <span className="h-px flex-1 bg-[#e6ebe3]" />
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {isRegister && (
                <>
                  <div>
                    <label htmlFor="name" className="text-sm font-semibold text-[#34463a]">
                      Full name
                    </label>
                    <input
                      id="name"
                      className={inputClass}
                      placeholder="Enter your full name"
                      autoComplete="name"
                      value={name}
                      onChange={(event) => setName(event.target.value)}
                      required
                    />
                    {fieldError("name")}
                  </div>

                  <div>
                    <label className="text-sm font-semibold text-[#34463a]">
                      Profile photo <span className="font-normal text-[#929b93]">(optional)</span>
                    </label>
                    <div className="mt-2 flex items-center gap-4 rounded-xl border border-dashed border-[#cbd8ca] bg-white p-4">
                      <div className="grid h-16 w-16 shrink-0 place-items-center overflow-hidden rounded-full bg-[#edf4e9] text-[#24583d]">
                        {preview ? (
                          <Image
                            src={preview}
                            alt="Profile preview"
                            width={64}
                            height={64}
                            unoptimized
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <Icon name="user" size={28} />
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <label
                          htmlFor="avatar"
                          className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-[#edf4e9] px-3 py-2.5 text-xs font-bold text-[#24583d] hover:bg-[#e2eddf]"
                        >
                          <Icon name="upload" size={15} />
                          Choose image
                        </label>
                        <input
                          id="avatar"
                          type="file"
                          accept="image/jpeg,image/png,image/webp"
                          className="sr-only"
                          onChange={handleImageChange}
                        />
                        <p className="mt-2 text-xs text-[#89938a]">JPG, PNG or WebP. Maximum 5 MB.</p>
                        {image && <p className="mt-1 truncate text-xs text-[#24583d]">{image.name}</p>}
                      </div>
                      {image && (
                        <button type="button" onClick={removeImage} className="text-xs font-semibold text-red-600 hover:underline">
                          Remove
                        </button>
                      )}
                    </div>
                  </div>

                  <div>
                    <label htmlFor="role" className="text-sm font-semibold text-[#34463a]">
                      Account type
                    </label>
                    <select
                      id="role"
                      className={inputClass}
                      value={role}
                      onChange={(event) => setRole(event.target.value as "customer" | "store_manager")}
                    >
                      <option value="customer">Customer</option>
                      <option value="store_manager">Store Manager</option>
                    </select>
                    <p className="mt-1.5 text-xs text-[#7d887f]">
                      Store Manager accounts require admin approval.
                    </p>
                    {fieldError("role")}
                  </div>
                </>
              )}

              <div>
                <label htmlFor="email" className="text-sm font-semibold text-[#34463a]">
                  Email address
                </label>
                <input
                  id="email"
                  type="email"
                  className={inputClass}
                  placeholder="you@example.com"
                  autoComplete="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  required
                />
                {fieldError("email")}
              </div>

              <div>
                <label htmlFor="password" className="text-sm font-semibold text-[#34463a]">
                  Password
                </label>
                <div className="relative">
                  <input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    className={`${inputClass} pr-12`}
                    placeholder="Enter your password"
                    autoComplete={isRegister ? "new-password" : "current-password"}
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((value) => !value)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1 text-[#7d887f] hover:text-[#24583d]"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    <Icon name={showPassword ? "eye-off" : "eye"} size={19} />
                  </button>
                </div>
                {fieldError("password")}
                {isRegister && (
                  <p className="mt-1.5 text-xs text-[#7d887f]">
                    At least 6 characters, including uppercase and lowercase letters.
                  </p>
                )}
                {!isRegister ? (
                  <div className="mt-2 text-right">
                    <Link href="/forgot-password" className="text-xs font-semibold text-[#24583d] hover:underline">
                      Forgot password?
                    </Link>
                  </div>
                ) : null}
              </div>

              {isRegister && (
                <div>
                  <label htmlFor="confirmPassword" className="text-sm font-semibold text-[#34463a]">
                    Confirm password
                  </label>
                  <div className="relative">
                    <input
                      id="confirmPassword"
                      type={showConfirmPassword ? "text" : "password"}
                      className={`${inputClass} pr-12`}
                      placeholder="Enter your password again"
                      autoComplete="new-password"
                      value={confirmPassword}
                      onChange={(event) => setConfirmPassword(event.target.value)}
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword((value) => !value)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1 text-[#7d887f] hover:text-[#24583d]"
                      aria-label={showConfirmPassword ? "Hide password" : "Show password"}
                    >
                      <Icon name={showConfirmPassword ? "eye-off" : "eye"} size={19} />
                    </button>
                  </div>
                  {fieldError("confirmPassword")}
                </div>
              )}



              <button
                type="submit"
                disabled={mutation.isPending || isGooglePending}
                className="mt-2 w-full rounded-xl bg-[#24583d] px-5 py-4 text-sm font-bold text-white shadow-lg shadow-[#24583d]/10 transition hover:-translate-y-0.5 hover:bg-[#173b29] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {mutation.isPending
                  ? isRegister && image
                    ? "Uploading photo and creating account..."
                    : "Please wait..."
                  : isRegister
                    ? "Create account"
                    : "Sign in"}
              </button>
            </form>

            <p className="mt-7 text-center text-sm text-[#7d887f]">
              {isRegister ? "Already have an account?" : "New to GreenBasket?"}{" "}
              <Link
                href={isRegister ? "/login" : "/register"}
                className="font-bold text-[#24583d] hover:underline"
              >
                {isRegister ? "Sign in" : "Create an account"}
              </Link>
            </p>

            <Link
              href="/"
              className="mt-5 block text-center text-xs font-medium text-[#89938a] hover:text-[#24583d]"
            >
              Back to homepage
            </Link>

            <p className="mt-8 text-center text-[11px] leading-5 text-[#a0a99f]">
              By continuing, you agree to use GreenBasket responsibly.
            </p>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}