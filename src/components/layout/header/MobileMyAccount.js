"use client";

import Link from "next/link";
import React from "react";
import { useMutation } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useCurrentUser, useInvalidateCurrentUser } from "@/hooks/useAuth";
import { logout } from "@/lib/api/auth";

const MobileMyAccount = () => {
  const { data: user } = useCurrentUser();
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
    <div>
      <ul className="accordion-container mt-9 mb-30px pb-9 border-b border-borderColor dark:border-borderColor-dark">
        <li className="accordion group">
          {/*  accordion header */}
          <div className="accordion-controller flex items-center justify-between">
            <Link
              className="leading-1 text-darkdeep1 font-medium group-hover:text-secondaryColor dark:text-whiteColor dark:hover:text-secondaryColor"
              href={user ? "/dashboard" : "/login"}
            >
              Hesabım
            </Link>
            <button className="px-3 py-1">
              <i className="icofont-thin-down text-size-15 text-darkdeep1 group-hover:text-secondaryColor dark:text-whiteColor dark:hover:text-secondaryColor"></i>
            </button>
          </div>
          {/*  accordion content */}
          <div className="accordion-content h-0 overflow-hidden transition-all duration-500 shadow-standard">
            <div className="content-wrapper">
              <ul>
                <li>
                  {user ? (
                    <div className="flex items-center gap-1">
                      <span className="leading-1 text-darkdeep1 text-sm pl-30px pt-7 pb-3 font-medium dark:text-whiteColor">
                        {user.displayName}
                      </span>
                      <button
                        type="button"
                        onClick={() => logoutMutation.mutate()}
                        className="leading-1 text-darkdeep1 text-sm pr-30px pt-7 pb-4 font-medium hover:text-secondaryColor dark:text-whiteColor dark:hover:text-secondaryColor"
                      >
                        <span>/</span> Çıkış Yap
                      </button>
                    </div>
                  ) : (
                    <div className="flex items-center gap-1">
                      <Link
                        href="/login"
                        className="leading-1 text-darkdeep1 text-sm pl-30px pt-7 pb-3 font-medium hover:text-secondaryColor dark:text-whiteColor dark:hover:text-secondaryColor"
                      >
                        Giriş Yap
                      </Link>

                      <Link
                        href="/register"
                        className="leading-1 text-darkdeep1 text-sm pr-30px pt-7 pb-4 font-medium hover:text-secondaryColor dark:text-whiteColor dark:hover:text-secondaryColor"
                      >
                        <span>/</span> Kayıt Ol
                      </Link>
                    </div>
                  )}
                </li>
              </ul>
            </div>
          </div>
        </li>
      </ul>
    </div>
  );
};

export default MobileMyAccount;
