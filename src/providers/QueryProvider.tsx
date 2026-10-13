"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useState } from "react";

// সহজ ভাষায়: পুরো app কে TanStack Query এর cache দেয়। layout (server) এ QueryClient বানানো যায় না, তাই এই client wrapper।
export function QueryProvider({ children }: { children: React.ReactNode }) {
  // useState এর ভেতরে function দিলে QueryClient শুধু প্রথম render এ একবার তৈরি হয়।
  // useState ছাড়া লিখলে (const queryClient = new QueryClient()) প্রতিবার re-render এ নতুন client হত,
  // আর আগের cache (সব fetch করা data) মুছে যেত। setter লাগে না, তাই শুধু [queryClient] নিই।
  const [queryClient] = useState(() => new QueryClient());

  return (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
}
