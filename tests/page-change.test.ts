import { afterEach, beforeEach, describe, expect, test } from "bun:test";
import {
  arrived,
  popped,
  supported,
  types,
  withPageChanges,
} from "#/lib/page-change";

const real = {
  matchMedia: window.matchMedia,
  css: Object.getOwnPropertyDescriptor(globalThis, "CSS"),
  matches: document.documentElement.matches,
  frame: globalThis.requestAnimationFrame,
};

let reduce: boolean;
let running: boolean;
let frames: FrameRequestCallback[];

const supports = (answer: boolean) =>
  Object.defineProperty(globalThis, "CSS", {
    configurable: true,
    value: { supports: () => answer },
  });

beforeEach(() => {
  reduce = false;
  running = true;
  frames = [];
  window.matchMedia = ((query: string) => ({
    matches: query.includes("reduce") && reduce,
  })) as unknown as typeof matchMedia;
  supports(true);
  document.documentElement.matches = (() =>
    running) as unknown as typeof real.matches;
  globalThis.requestAnimationFrame = (run) => frames.push(run);
});

afterEach(() => {
  window.matchMedia = real.matchMedia;
  if (real.css) Object.defineProperty(globalThis, "CSS", real.css);
  document.documentElement.matches = real.matches;
  globalThis.requestAnimationFrame = real.frame;
  document.body.innerHTML = "";
});

const paint = () => {
  for (const run of frames.splice(0)) run(0);
};

const at = (element: Element, top: number) => {
  element.getBoundingClientRect = () => new DOMRect(0, top, 100, 100);
};

// A page with the frame and the name of an item, at these heights.
function page(name = "button", frameTop = 0, nameTop = 120) {
  document.body.innerHTML = `<div data-frame="${name}"></div><h1 data-name="${name}"></h1>`;
  const [frame, title] = document.body.children;
  at(frame as Element, frameTop);
  at(title as Element, nameTop);
}

const marked = () =>
  [...document.querySelectorAll("[data-morph]")].map((el) => el.tagName);

const change = (from: string | undefined, to: string) =>
  types({
    fromLocation: from === undefined ? undefined : { pathname: from },
    toLocation: { pathname: to },
    pathChanged: from !== to,
  });

describe("page change", () => {
  for (const [what, from, to] of [
    ["home to item", "/", "/items/button"],
    ["item to home", "/items/button", "/"],
  ] as const) {
    test(`${what} pairs the frame and the name on both sides`, () => {
      page();
      expect(change(from, to)).toEqual(["page"]);
      expect(marked()).toEqual(["DIV", "H1"]);
      page();
      expect(marked()).toEqual([]);
      arrived();
      expect(marked()).toEqual(["DIV", "H1"]);
    });
  }

  for (const [what, from, to] of [
    ["the first load", undefined, "/items/button"],
    ["item to item", "/items/button", "/items/kbd"],
    ["a hash alone", "/items/button", "/items/button"],
    ["installation", "/", "/installation"],
    ["from installation", "/installation", "/"],
    ["a page that is not there", "/", "/items/nothing"],
    ["back from a page that is not there", "/nothing", "/"],
  ] as const) {
    test(`${what} has no effect`, () => {
      page();
      expect(change(from, to)).toBe(false);
      arrived();
      expect(marked()).toEqual([]);
    });
  }

  test("reduced motion has no effect", () => {
    reduce = true;
    page();
    expect(change("/", "/items/button")).toBe(false);
    expect(marked()).toEqual([]);
  });

  test("a swipe the browser drew has no effect, once", () => {
    page();
    popped({ hasUAVisualTransition: true });
    expect(change("/items/button", "/")).toBe(false);
    expect(change("/items/button", "/")).toEqual(["page"]);
  });

  test("an item without a card only fades", () => {
    document.body.innerHTML = "";
    expect(change("/", "/items/phake-theme")).toEqual(["page"]);
    page("phake-theme");
    arrived();
    expect(marked()).toEqual([]);
  });

  for (const top of [-200, window.innerHeight]) {
    test(`a card off screen (${top}) is not paired, leaving or arriving`, () => {
      page("button", top);
      expect(change("/", "/items/button")).toEqual(["page"]);
      expect(marked()).toEqual([]);
      page();
      arrived();
      expect(marked()).toEqual([]);

      page();
      change("/items/button", "/");
      page("button", top);
      arrived();
      expect(marked()).toEqual([]);
    });
  }

  test("a name off screen stays behind; its frame still goes", () => {
    page("button", 0, -200);
    change("/", "/items/button");
    expect(marked()).toEqual(["DIV"]);
    page();
    arrived();
    expect(marked()).toEqual(["DIV"]);
  });

  test("the marks go when the transition is over", () => {
    page();
    change("/", "/items/button");
    arrived();
    paint();
    paint();
    expect(marked()).toEqual(["DIV", "H1"]);
    running = false;
    paint();
    expect(marked()).toEqual([]);
    expect(frames).toEqual([]);
  });

  test("a second press starts over; the first one stops waiting", () => {
    page();
    change("/", "/items/button");
    change("/items/button", "/items/kbd");
    expect(marked()).toEqual([]);
    arrived();
    expect(marked()).toEqual([]);
    paint();
    paint();
    expect(frames).toEqual([]);
  });

  test("without transition types there is none", () => {
    supports(false);
    expect(supported()).toBe(false);
    let given: unknown;
    let subscribed = false;
    withPageChanges((viewTransition) => {
      given = viewTransition;
      return {
        subscribe: () => {
          subscribed = true;
        },
      } as never;
    });
    expect([given, subscribed]).toEqual([false, false]);
  });
});
