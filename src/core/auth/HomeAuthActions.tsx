"use client";

import Link from "next/link";
import { useCurrentUser } from "@/core/auth/useAuth";

const primary =
  "rounded-full bg-primaryColor px-8 py-3 font-semibold text-white transition-colors hover:bg-primaryColor/90";
const secondary =
  "rounded-full border border-primaryColor px-8 py-3 font-semibold text-primaryColor transition-colors hover:bg-primaryColor hover:text-white";

/**
 * Ana sayfa çağrı butonları: girişliyken "Kayıt ol / Giriş yap" yerine
 * çalışmaya devam ve profil bağlantıları gösterilir. `variant="cta"` alt
 * bölümdeki tek butondur.
 */
export default function HomeAuthActions({ variant = "hero" }: { variant?: "hero" | "cta" }) {
  const { data: user, isLoading } = useCurrentUser();

  if (isLoading) return <div className="h-12" />;

  if (user) {
    if (variant === "cta") {
      return (
        <Link href="/practice" className={`mt-8 inline-block ${primary}`}>
          Çalışmaya devam et
        </Link>
      );
    }
    return (
      <div className="mt-8 flex flex-col items-center gap-4">
        <p className="text-contentColor">
          Tekrar hoş geldin, <span className="font-semibold text-headingColor">{user.displayName}</span>
        </p>
        <div className="flex flex-wrap items-center justify-center gap-4">
          <Link href="/practice" className={primary}>
            Çalışmaya devam et
          </Link>
          <Link href="/dashboard" className={secondary}>
            Panelim
          </Link>
          <Link href="/profile" className={secondary}>
            Profilim
          </Link>
        </div>
      </div>
    );
  }

  if (variant === "cta") {
    return (
      <Link href="/register" className={`mt-8 inline-block ${primary}`}>
        Ücretsiz Kayıt Ol
      </Link>
    );
  }
  return (
    <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
      <Link href="/register" className={primary}>
        Ücretsiz Kayıt Ol
      </Link>
      <Link href="/login" className={secondary}>
        Giriş Yap
      </Link>
    </div>
  );
}
