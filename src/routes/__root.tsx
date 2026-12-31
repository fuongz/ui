import sansLatin from "@fontsource-variable/inter/files/inter-latin-wght-normal.woff2?url";
import sans from "@fontsource-variable/inter/wght.css?url";
import {
  createRootRoute,
  HeadContent,
  Outlet,
  Scripts,
  useRouter,
} from "@tanstack/react-router";
import { type ReactNode, useEffect } from "react";
import monoLatin from "#/assets/fonts/ioskeley-mono-latin-400.woff2?url";
import { Footer } from "#/components/site/footer";
import { Header } from "#/components/site/header";
import { NotFound } from "#/components/site/not-found";
import { t } from "#/content/en";
import { ANALYTICS } from "#/lib/analytics";
import { THEME_INIT_SCRIPT, ThemeSync } from "#/lib/theme";
import { LiveKeys } from "#/registry/ui/live-keys";
import appCss from "#/styles/app.css?url";

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
    ],
    links: [
      { rel: "icon", href: "/favicon.svg", type: "image/svg+xml" },
      // In hand before the first layout, or text rewraps when a font arrives.
      ...[sansLatin, monoLatin].map((href) => ({
        rel: "preload",
        as: "font",
        type: "font/woff2",
        crossOrigin: "anonymous" as const,
        href,
      })),
      ...[appCss, sans].map((href) => ({
        rel: "stylesheet",
        href,
      })),
    ],
  }),
  shellComponent: Document,
  component: Outlet,
  notFoundComponent: NotFound,
});

function Document({ children }: { children: ReactNode }) {
  const router = useRouter();

  // Screen readers do not notice a client-side page change; move there. Not on
  // the first load, and not for a hash or other change within the page.
  useEffect(
    () =>
      router.subscribe("onRendered", ({ fromLocation, pathChanged }) => {
        if (fromLocation && pathChanged)
          document.getElementById("main")?.focus({ preventScroll: true });
      }),
    [router],
  );

  return (
    // The init script sets `.dark` before hydration.
    <html lang="en" suppressHydrationWarning>
      <head>
        {/* biome-ignore lint/security/noDangerouslySetInnerHtml: constant script, no input */}
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
        <HeadContent />
        {import.meta.env.PROD && (
          <>
            {/* biome-ignore lint/security/noDangerouslySetInnerHtml: constant script, no input */}
            <script dangerouslySetInnerHTML={{ __html: ANALYTICS.queue }} />
            <script defer data-site={ANALYTICS.site} src={ANALYTICS.src} />
          </>
        )}
      </head>
      {/* A column, so the footer closes a short page at the window's edge. */}
      <body className="flex min-h-svh flex-col">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:absolute focus:top-3 focus:left-3 focus:z-10 focus:rounded-md focus:bg-background focus:px-3 focus:py-2"
        >
          {t.skip}
        </a>
        <Header />
        {/* An item page's contents list asks how wide the window is. */}
        <div className="@container/page">
          <main
            id="main"
            tabIndex={-1}
            className="mx-auto max-w-3xl px-[min(1rem,5vw)] outline-none"
          >
            {children}
          </main>
        </div>
        <Footer />
        <LiveKeys />
        <ThemeSync />
        <Scripts />
      </body>
    </html>
  );
}
