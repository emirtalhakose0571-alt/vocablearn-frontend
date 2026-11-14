"use client";
import React from "react";
import Link from "next/link";
import { useMutation } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import MobileMenuOpen from "@/components/shared/buttons/MobileMenuOpen";
import LoginButton from "./LoginButton";
import { useCurrentUser, useInvalidateCurrentUser } from "@/hooks/useAuth";
import { logout } from "@/lib/api/auth";

const NavbarRight = () => {
  const { data: user, isLoading } = useCurrentUser();
  const invalidateCurrentUser = useInvalidateCurrentUser();
  const router = useRouter();

  const logoutMutation = useMutation({
    mutationFn: logout,
    onSuccess: () => {
      invalidateCurrentUser();
      router.push("/");
    },
  });

  return (
    <div className="lg:col-start-10 lg:col-span-3">
      <ul className="relative nav-list flex justify-end items-center">
        {isLoading ? null : user ? (
          <>
            <li className="hidden lg:block">
              <span className="px-15px text-size-12 2xl:text-size-15 font-semibold text-blackColor dark:text-whiteColor">
                {user.displayName}
              </span>
            </li>
            <li className="hidden lg:block">
              <button
                type="button"
                onClick={() => logoutMutation.mutate()}
                disabled={logoutMutation.isPending}
                className="text-size-12 2xl:text-size-15 px-15px py-2 text-blackColor hover:text-whiteColor bg-whiteColor hover:bg-primaryColor border border-borderColor1 rounded-standard font-semibold dark:text-blackColor-dark dark:bg-whiteColor-dark dark:hover:bg-primaryColor dark:hover:text-whiteColor"
              >
                Çıkış Yap
              </button>
            </li>
          </>
        ) : (
          <>
            <li className="hidden lg:block">
              <LoginButton />
            </li>
            <li className="hidden lg:block">
              <Link
                href="/register"
                className="text-size-12 2xl:text-size-15 text-whiteColor bg-primaryColor block border-primaryColor border hover:text-primaryColor hover:bg-white px-15px py-2 rounded-standard dark:hover:bg-whiteColor-dark dark: dark:hover:text-whiteColor"
              >
                Kayıt Ol
              </Link>
            </li>
          </>
        )}
        <li className="block lg:hidden">
          <MobileMenuOpen />
        </li>
      </ul>
    </div>
  );
};

export default NavbarRight;
