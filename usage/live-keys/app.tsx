import type { ReactNode } from "react";
import { LiveKeys } from "@/components/ui/live-keys";

export function App({ children }: { children: ReactNode }) {
  return (
    <>
      {children}
      <LiveKeys />
    </>
  );
}
