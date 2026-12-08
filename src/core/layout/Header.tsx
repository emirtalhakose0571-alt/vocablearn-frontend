"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useMutation } from "@tanstack/react-query";
import { useState } from "react";
import { logout } from "@/core/auth/api";
import { useCurrentUser, useInvalidateCurrentUser } from "@/core/auth/useAuth";
import { enabledModules } from "@/core/modules";

export default function Header() {
  const { data: user, isLoading } = useCurrentUser();
  const invalidateCurrentUser = useInvalidateCurrentUser();
  const router = useRouter();
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);

  const logoutMutation = useMutation({
    mutationFn: logout,
    onSuccess: () => {
      invalidateCurrentUser();
      router.push("/");
    },
  });

  const navItems = [{ id: "home", label: "Ana Sayfa", path: "/" }, ...enabledModules(!!user)];

  const linkClass = (path: string) =>
    `block px-3 py-2 text-sm font-semibold hover:text-primaryColor ${
      pathname === path || (path !== "/" && pathname.startsWith(path)) ? "text-primaryColor" : "text-headingColor"
    }`;

  return (
    <header className="border-b border-gray-100 bg-white">
      <div className="container mx-auto flex items-center justify-between gap-4 px-4 py-3">
        <Link href="/" className="text-xl font-bold text-primaryColor">
          VocabLearn
        </Link>

        <nav className="hidden lg:block">
          <ul className="flex items-center">
            {navItems.map((item) => (
              <li key={item.id}>
                <Link href={item.path} className={linkClass(item.path)}>
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-2">
          {isLoading ? null : user ? (
            <>
              <Link href="/profile" title="Profilim" className="hidden text-sm font-semibold text-headingColor hover:text-primaryColor sm:inline">
                {user.displayName}
              </Link>
              <button
                type="button"
                onClick={() => logoutMutation.mutate()}
                disabled={logoutMutation.isPending}
                className="rounded-md border border-gray-200 px-3 py-1.5 text-sm font-semibold hover:bg-primaryColor hover:text-white"
              >
                Çıkış Yap
              </button>
            </>
          ) : (
            <>
              <Link href="/login" className="rounded-md border border-gray-200 px-3 py-1.5 text-sm font-semibold hover:bg-primaryColor hover:text-white">
                Giriş Yap
              </Link>
              <Link href="/register" className="rounded-md bg-primaryColor px-3 py-1.5 text-sm font-semibold text-white hover:bg-primaryColor/90">
                Kayıt Ol
              </Link>
            </>
          )}
          <button
            type="button"
            aria-label="Menü"
            onClick={() => setMenuOpen((open) => !open)}
            className="rounded-md border border-gray-200 px-3 py-1.5 text-sm lg:hidden"
          >
            ☰
          </button>
        </div>
      </div>

      {menuOpen && (
        <nav className="border-t border-gray-100 lg:hidden">
          <ul className="container mx-auto px-4 py-2">
            {navItems.map((item) => (
              <li key={item.id}>
                <Link href={item.path} className={linkClass(item.path)} onClick={() => setMenuOpen(false)}>
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </header>
  );
}
