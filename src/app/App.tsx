import { useMemo } from "react";
import { QueryClientProvider } from "@tanstack/react-query";
import { RouterProvider } from "react-router-dom";
import { Toaster } from "sonner";
import { createQueryClient } from "@/app/query-client";
import { appRouter } from "@/app/router";
import { ThemeProvider } from "@/components/layout/theme-provider";
import { AuthProvider } from "@/features/auth/auth-provider";

export function App() {
  const queryClient = useMemo(() => createQueryClient(), []);

  return (
    <ThemeProvider>
      <AuthProvider>
        <QueryClientProvider client={queryClient}>
          <RouterProvider router={appRouter} />
          <Toaster position="bottom-right" richColors closeButton />
        </QueryClientProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
