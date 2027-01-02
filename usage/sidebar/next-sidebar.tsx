// app/layout.tsx in Next.js. AppSidebar is your own <Sidebar>, in any file.
import { cookies } from "next/headers";
import { type ReactNode, Suspense } from "react";
import { AppSidebar } from "@/components/app-sidebar";
import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar";

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <Suspense>
          <Shell>{children}</Shell>
        </Suspense>
      </body>
    </html>
  );
}

async function Shell({ children }: { children: ReactNode }) {
  const store = await cookies();

  return (
    <SidebarProvider
      defaultOpen={store.get("sidebar_state")?.value !== "false"}
    >
      <AppSidebar />
      <SidebarInset>
        <header className="flex h-14 items-center gap-2 px-4">
          <SidebarTrigger />
        </header>
        {children}
      </SidebarInset>
    </SidebarProvider>
  );
}
