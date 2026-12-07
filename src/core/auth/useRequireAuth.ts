import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useCurrentUser } from "@/core/auth/useAuth";

/** Redirects to /login when the user isn't authenticated; pages using it should render nothing (or a loading state) while `isReady` is false. */
export function useRequireAuth() {
  const router = useRouter();
  const { data: user, isLoading, isError } = useCurrentUser();

  useEffect(() => {
    if (!isLoading && isError) {
      router.push("/login");
    }
  }, [isLoading, isError, router]);

  return { user, isReady: !isLoading && !isError && !!user };
}
