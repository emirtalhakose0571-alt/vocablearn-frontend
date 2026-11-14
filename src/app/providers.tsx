"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import * as Tooltip from "@radix-ui/react-tooltip";
import { useState } from "react";
import { ActiveQuestionProvider } from "@/lib/activeQuestionContext";

export default function Providers({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(() => new QueryClient());
  return (
    <QueryClientProvider client={queryClient}>
      <Tooltip.Provider delayDuration={150}>
        <ActiveQuestionProvider>{children}</ActiveQuestionProvider>
      </Tooltip.Provider>
    </QueryClientProvider>
  );
}
