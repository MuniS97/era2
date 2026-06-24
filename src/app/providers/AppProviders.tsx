import type { ReactNode } from "react";
import { AuthProvider } from "@/features/auth";
import { QueueProvider } from "@/features/generation-queue";
import { ThemeProvider } from "@/features/theme-switcher";
import { RouterProvider } from "@/shared/routing";
import { TooltipProvider } from "@/shared/ui/tooltip";

export function AppProviders({ children }: { children: ReactNode }) {
  return (
    <ThemeProvider>
      <AuthProvider>
        {/* QueueProvider — единый источник правды очереди: оборачивает и роуты,
            и глобальные оверлеи (статус-бар на уровне app/widgets живёт внутри него). */}
        <QueueProvider>
          <TooltipProvider>
            <RouterProvider>{children}</RouterProvider>
          </TooltipProvider>
        </QueueProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}
