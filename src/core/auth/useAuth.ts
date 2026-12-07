import { useQuery, useQueryClient } from "@tanstack/react-query";
import { getCurrentUser } from "@/core/auth/api";

export const CURRENT_USER_QUERY_KEY = ["auth", "me"];

export function useCurrentUser() {
  const query = useQuery({
    queryKey: CURRENT_USER_QUERY_KEY,
    queryFn: getCurrentUser,
    retry: false,
    staleTime: 60_000,
  });

  // React Query keeps the last successful `data` around even after a
  // subsequent fetch errors (e.g. after logout) -- without this, a stale
  // user object would still be considered "logged in" by callers that just
  // check truthiness of `data`.
  return { ...query, data: query.isError ? undefined : query.data };
}

export function useInvalidateCurrentUser() {
  const queryClient = useQueryClient();
  return () => queryClient.invalidateQueries({ queryKey: CURRENT_USER_QUERY_KEY });
}
