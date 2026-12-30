import { setDefaultAutoSelectFamilyAttemptTimeout } from "node:net";
import { fileURLToPath } from "node:url";
import tailwindcss from "@tailwindcss/vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import registry from "./registry.json" with { type: "json" };
import { githubStars } from "./scripts/github-stars.ts";
import { highlightedCode } from "./scripts/highlight.ts";
import { NOT_FOUND_HEADER } from "./src/lib/prerender.ts";

const pages = [
  "/",
  "/installation",
  ...registry.items.map((item) => `/items/${item.name}`),
].map((path) => ({ path }));

// A busy build can miss Node's 250 ms per-address limit (ETIMEDOUT on ::1).
// Don't add `retryCount` instead: a retry silently skips the page.
setDefaultAutoSelectFamilyAttemptTimeout(5000);

export default defineConfig({
  server: { port: 3210, strictPort: true },
  resolve: {
    // `@/` is for src/registry only: the shadcn CLI rewrites it on install.
    // `#/` needs no entry, it comes from `imports` in package.json.
    alias: { "@/": fileURLToPath(new URL("./src/", import.meta.url)) },
  },
  plugins: [
    tailwindcss(),
    highlightedCode(),
    githubStars(),
    tanstackStart({
      pages: [
        ...pages,
        // Matches no route. Static hosts serve the result, with status 404,
        // for unknown URLs.
        {
          path: "/404",
          prerender: {
            outputPath: "/404.html",
            headers: { [NOT_FOUND_HEADER]: "1" },
          },
        },
      ],
      prerender: {
        enabled: true,
        crawlLinks: false,
        autoStaticPathsDiscovery: false,
        failOnError: true,
        // A component that throws while rendering still answers 200.
        onSuccess: ({ page, html }) => {
          if (!html.includes("<h1"))
            throw new Error(`No heading in ${page.path}`);
        },
      },
    }),
    viteReact(),
  ],
});
