import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useCurrentUser } from "@/core/auth/useAuth";

/** Giriş yapmış kullanıcı /login veya /register'a gelirse panele yönlendirilir. */
export function useRedirectIfLoggedIn() {
  const router = useRouter();
  const { data: user } = useCurrentUser();
  useEffect(() => {
    if (user) router.replace("/dashboard");
  }, [user, router]);
}
