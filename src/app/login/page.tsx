"use client";

import { useMutation } from "@tanstack/react-query";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRedirectIfLoggedIn } from "@/core/auth/useRedirectIfLoggedIn";
import { useState } from "react";
import PageWrapper from "@/core/layout/PageWrapper";
import { login } from "@/core/auth/api";
import { ApiError } from "@/core/api/client";
import { useInvalidateCurrentUser } from "@/core/auth/useAuth";

export default function LoginPage() {
  const router = useRouter();
  useRedirectIfLoggedIn();
  const invalidateCurrentUser = useInvalidateCurrentUser();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const mutation = useMutation({
    mutationFn: () => login({ email, password }),
    onSuccess: () => {
      invalidateCurrentUser();
      router.push("/dashboard");
    },
  });

  return (
    <PageWrapper>
      <section className="flex min-h-[70vh] items-center justify-center py-24">
        <div className="w-full max-w-md rounded-xl border border-gray-100 bg-white p-8 shadow-sm">
          <h1 className="mb-2 text-3xl font-bold text-headingColor">Giriş Yap</h1>
          <p className="mb-6 text-sm text-contentColor">
            Hesabın yok mu?{" "}
            <Link href="/register" className="font-semibold text-primaryColor">
              Kayıt ol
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
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                className="w-full rounded border border-gray-200 px-4 py-2 focus:border-primaryColor focus:outline-none"
              />
            </div>

            {mutation.isError && (
              <p className="text-sm text-secondaryColor3">
                {mutation.error instanceof ApiError ? mutation.error.message : "Giriş başarısız."}
              </p>
            )}

            <button
              type="submit"
              disabled={mutation.isPending}
              className="w-full rounded-full bg-primaryColor py-3 font-semibold text-white disabled:opacity-40"
            >
              {mutation.isPending ? "Giriş yapılıyor..." : "Giriş Yap"}
            </button>
          </form>
        </div>
      </section>
    </PageWrapper>
  );
}
