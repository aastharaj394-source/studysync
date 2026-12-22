import { useMemo } from "react";
import { QueryClientProvider } from "@tanstack/react-query";
import { RouterProvider } from "react-router-dom";
import { Toaster } from "sonner";
import { createQueryClient } from "@/app/query-client";
import { appRouter } from "@/app/router";
import { ThemeProvider } from "@/components/layout/theme-provider";

export function App() {
  const queryClient = useMemo(() => createQueryClient(), []);

  return (
    <ThemeProvider>
      <QueryClientProvider client={queryClient}>
        <RouterProvider router={appRouter} />
        <Toaster position="bottom-right" richColors closeButton />
      </QueryClientProvider>
    </ThemeProvider>
  );
}

export default App;
