// Between the home page and an item page, the card's demo frame and name become
// the page's Preview and title, and back (View Transitions). The names and the
// timing are in styles/app.css.
import type { AnyRouter } from "@tanstack/react-router";
import { getItem } from "#/lib/registry";

type Change = {
  fromLocation?: { pathname: string };
  toLocation: { pathname: string };
  pathChanged: boolean;
};

// The item whose page is one end of this change, with the home page the other.
function itemBetween(from: string, to: string) {
  const path = from === "/" ? to : to === "/" ? from : "";
  const name = /^\/items\/([^/]+)\/?$/.exec(path)?.[1];
  return name && getItem(name) ? name : undefined;
}

const frame = (name: string) =>
  document.querySelector(`[data-frame="${name}"]`);
const title = (name: string) => document.querySelector(`[data-name="${name}"]`);

function onScreen(element: Element | null): element is Element {
  if (!element) return false;
  const { top, bottom } = element.getBoundingClientRect();
  return bottom > 0 && top < innerHeight;
}

const mark = (element: Element) => element.setAttribute("data-morph", "");

function unmark() {
  for (const element of document.querySelectorAll("[data-morph]"))
    element.removeAttribute("data-morph");
}

// What the old page showed, until the new one is drawn.
let leaving: { name: string; title: boolean } | undefined;
let change = 0;

// The marks go once the transition is over. Two frames first: the old page is
// pictured, with its marks, before any second frame can run.
function unmarkAfter(current: number) {
  const wait = () => {
    if (current !== change) return;
    if (document.documentElement.matches(":active-view-transition-type(page)"))
      requestAnimationFrame(wait);
    else unmark();
  };
  requestAnimationFrame(() => requestAnimationFrame(wait));
}

// Safari and Chrome can draw a swipe back by themselves; a second effect after
// it would replay the change.
let drawn = false;
export function popped(event: { hasUAVisualTransition?: boolean }) {
  drawn = !!event.hasUAVisualTransition;
}

// The router's `types`: called before it pictures the old page.
export function types({ fromLocation, toLocation, pathChanged }: Change) {
  const browserDrew = drawn;
  drawn = false;
  leaving = undefined;
  change++;
  unmark();

  if (!fromLocation || !pathChanged || browserDrew) return false;
  const name = itemBetween(fromLocation.pathname, toLocation.pathname);
  if (!name || matchMedia("(prefers-reduced-motion: reduce)").matches)
    return false;

  const card = frame(name);
  // The name flies only with its frame: alone, the change is a fade.
  if (onScreen(card)) {
    mark(card);
    const heading = title(name);
    const seen = onScreen(heading);
    if (seen) mark(heading);
    leaving = { name, title: seen };
  }
  unmarkAfter(change);
  return ["page"];
}

// The new page is in the document and its scroll position is back.
export function arrived() {
  if (!leaving) return;
  const { name, title: withTitle } = leaving;
  leaving = undefined;
  const card = frame(name);
  if (!onScreen(card)) return;
  mark(card);
  const heading = title(name);
  if (withTitle && onScreen(heading)) mark(heading);
}

// Browsers that cannot tell transition types apart could not keep this one
// apart from the theme's: they get none.
export const supported = () =>
  typeof CSS !== "undefined" &&
  CSS.supports("selector(:active-view-transition-type(page))");

// For the browser only. `create` makes the router, after the popstate listener
// so that it hears a Back before the router does.
export function withPageChanges<T extends AnyRouter>(
  create: (viewTransition: false | { types: typeof types }) => T,
) {
  if (typeof document === "undefined" || !supported()) return create(false);
  addEventListener("popstate", popped);
  const router = create({ types });
  // After the router's own subscriber, which restores the scroll.
  router.subscribe("onRendered", arrived);
  return router;
}
