"use client";

import { ThemeProvider, useTheme } from "next-themes";
import type { ReactNode } from "react";
import { ThemeToggle } from "@/components/ui/theme-toggle";

// Around your app. In Next.js, also set suppressHydrationWarning on <html>.
// Leave out disableTransitionOnChange: it stops the icon from turning.
export function Providers({ children }: { children: ReactNode }) {
  return <ThemeProvider attribute="class">{children}</ThemeProvider>;
}

export function ModeToggle() {
  const { theme, setTheme } = useTheme();
  return <ThemeToggle value={theme} onValueChange={setTheme} />;
}
