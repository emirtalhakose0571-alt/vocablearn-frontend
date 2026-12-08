"use client";

import { useMutation } from "@tanstack/react-query";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRedirectIfLoggedIn } from "@/core/auth/useRedirectIfLoggedIn";
import { useState } from "react";
import PageWrapper from "@/core/layout/PageWrapper";
import { register } from "@/core/auth/api";
import { ApiError } from "@/core/api/client";
import { useInvalidateCurrentUser } from "@/core/auth/useAuth";

export default function RegisterPage() {
  const router = useRouter();
  useRedirectIfLoggedIn();
  const invalidateCurrentUser = useInvalidateCurrentUser();
  const [email, setEmail] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [password, setPassword] = useState("");

  const mutation = useMutation({
    mutationFn: () => register({ email, displayName, password }),
    onSuccess: () => {
      invalidateCurrentUser();
      router.push("/dashboard");
    },
  });

  return (
    <PageWrapper>
      <section className="flex min-h-[70vh] items-center justify-center py-24">
        <div className="w-full max-w-md rounded-xl border border-gray-100 bg-white p-8 shadow-sm">
          <h1 className="mb-2 text-3xl font-bold text-headingColor">Kayıt Ol</h1>
          <p className="mb-6 text-sm text-contentColor">
            Zaten hesabın var mı?{" "}
            <Link href="/login" className="font-semibold text-primaryColor">
              Giriş yap
            </Link>
          </p>

          <form
            className="space-y-4"
            onSubmit={(event) => {
              event.preventDefault();
              mutation.mutate();
            }}
          >
            <div>
              <label className="mb-1 block text-sm font-medium text-contentColor">Ad Soyad</label>
              <input
                type="text"
                required
                minLength={2}
                value={displayName}
                onChange={(event) => setDisplayName(event.target.value)}
                className="w-full rounded border border-gray-200 px-4 py-2 focus:border-primaryColor focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-contentColor">E-posta</label>
              <input
                type="email"
                required
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                className="w-full rounded border border-gray-200 px-4 py-2 focus:border-primaryColor focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-contentColor">Şifre</label>
              <input
                type="password"
                required
                minLength={8}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                className="w-full rounded border border-gray-200 px-4 py-2 focus:border-primaryColor focus:outline-none"
              />
              <p className="mt-1 text-xs text-contentColor2">En az 8 karakter.</p>
            </div>

            {mutation.isError && (
              <p className="text-sm text-secondaryColor3">
                {mutation.error instanceof ApiError ? mutation.error.message : "Kayıt başarısız."}
              </p>
            )}

            <button
              type="submit"
              disabled={mutation.isPending}
              className="w-full rounded-full bg-primaryColor py-3 font-semibold text-white disabled:opacity-40"
            >
              {mutation.isPending ? "Kayıt olunuyor..." : "Kayıt Ol"}
            </button>
          </form>
        </div>
      </section>
    </PageWrapper>
  );
}
