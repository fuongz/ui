import { createRouter } from "@tanstack/react-router";
import { NotFound } from "#/components/site/not-found";
import { withPageChanges } from "#/lib/page-change";
import { routeTree } from "./routeTree.gen";

export function getRouter() {
  return withPageChanges((defaultViewTransition) =>
    createRouter({
      routeTree,
      scrollRestoration: true,
      defaultNotFoundComponent: NotFound,
      defaultViewTransition,
    }),
  );
}

declare module "@tanstack/react-router" {
  interface Register {
    router: ReturnType<typeof getRouter>;
  }
}
