import { afterEach, beforeEach, describe, expect, test } from "bun:test";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import { hydrateRoot } from "react-dom/client";
import { renderToString } from "react-dom/server";
import {
  spreadTheme,
  type ThemeMode,
  ThemeToggle,
  type ThemeToggleProps,
} from "@/registry/ui/theme-toggle";

// What the DOM library does not have, or what a test needs to steer.
const real = {
  matchMedia: window.matchMedia,
  css: Object.getOwnPropertyDescriptor(globalThis, "CSS"),
  animate: document.documentElement.animate,
};
// `window.CSS` answers with a new object each time, so replace it whole.
const supports = (answer: boolean) =>
  Object.defineProperty(globalThis, "CSS", {
    configurable: true,
    value: { supports: () => answer },
  });
let os: { dark: boolean; reduce: boolean };
let media: Set<() => void>;
let transitions: {
  types: string[];
  run: () => void;
  skipped: number;
}[];
let animations: { keyframes: Keyframe[]; options: KeyframeAnimationOptions }[];

beforeEach(() => {
  os = { dark: false, reduce: false };
  media = new Set();
  transitions = [];
  animations = [];
  window.matchMedia = ((query: string) => ({
    get matches() {
      return query.includes("reduce") ? os.reduce : os.dark;
    },
    addEventListener: (_: string, listener: () => void) => media.add(listener),
    removeEventListener: (_: string, listener: () => void) =>
      media.delete(listener),
  })) as unknown as typeof matchMedia;
  supports(true);
  // Like the browser: the update runs later, not inside the call.
  document.startViewTransition = ((options: {
    update: () => void;
    types: string[];
  }) => {
    let ready: () => void = () => {};
    let finished: () => void = () => {};
    const transition = {
      types: options.types,
      skipped: 0,
      ready: new Promise<void>((resolve) => {
        ready = resolve;
      }),
      finished: new Promise<void>((resolve) => {
        finished = resolve;
      }),
      skipTransition() {
        transition.skipped++;
        finished();
      },
      run() {
        options.update();
        ready();
        finished();
      },
    };
    transitions.push(transition);
    return transition;
  }) as unknown as typeof document.startViewTransition;
  document.documentElement.animate = ((
    keyframes: Keyframe[],
    options: KeyframeAnimationOptions,
  ) =>
    animations.push({
      keyframes,
      options,
    })) as unknown as typeof real.animate;
});

afterEach(async () => {
  // Nothing may stay pending for the next test.
  await act(async () => {
    for (const transition of transitions) transition.run();
  });
  window.matchMedia = real.matchMedia;
  if (real.css) Object.defineProperty(globalThis, "CSS", real.css);
  document.documentElement.animate = real.animate;
  Reflect.deleteProperty(document, "startViewTransition");
});

let changes: ThemeMode[] = [];

function Store({
  start,
  ...props
}: { start: string | undefined } & Partial<ThemeToggleProps>) {
  const [value, setValue] = useState(start);
  return (
    <ThemeToggle
      {...props}
      value={value}
      onValueChange={(next) => {
        changes.push(next);
        setValue(next);
      }}
    />
  );
}

function Two() {
  const [value, setValue] = useState<ThemeMode>("system");
  return (
    <>
      <ThemeToggle value={value} onValueChange={setValue} />
      <ThemeToggle value={value} onValueChange={setValue} />
    </>
  );
}

beforeEach(() => {
  changes = [];
});

const button = () => screen.getByRole<HTMLButtonElement>("button");
const name = () => button().getAttribute("aria-label");
const announced = () =>
  [...document.querySelectorAll('[aria-live="polite"]')]
    .map((el) => el.textContent)
    .filter(Boolean);
const shownIcons = () =>
  [...button().querySelectorAll("svg")]
    .filter((svg) => svg.classList.contains("opacity-100"))
    .map((svg) => svg.getAttribute("data-theme-icon"));
const run = () =>
  act(async () => {
    for (const transition of transitions) transition.run();
  });
async function press() {
  fireEvent.click(button());
  await run();
}

describe("ThemeToggle", () => {
  test("cycles system, light, dark, with the name and icon of each", async () => {
    render(<Store start="system" />);
    expect([name(), ...shownIcons()]).toEqual(["Theme: System", "system"]);
    await press();
    expect([name(), ...shownIcons()]).toEqual(["Theme: Light", "light"]);
    await press();
    expect([name(), ...shownIcons()]).toEqual(["Theme: Dark", "dark"]);
    await press();
    expect(changes).toEqual(["light", "dark", "system"]);
    expect(button().title).toBe("Theme: System");
  });

  test("the icons turn the same way: one leaves as the next comes in", async () => {
    render(<Store start="system" />);
    const turns = () =>
      [...button().querySelectorAll("svg")].map((svg) =>
        [...svg.classList].find((name) => /^-?rotate-/.test(name)),
      );
    expect(turns()).toEqual(["rotate-0", "-rotate-90", "-rotate-90"]);
    await press();
    expect(turns()).toEqual(["rotate-90", "rotate-0", "-rotate-90"]);
    await press();
    expect(turns()).toEqual(["rotate-90", "rotate-90", "rotate-0"]);
  });

  test("the first known icon is there at once, later ones turn", async () => {
    const turning = () =>
      [...button().querySelectorAll("svg")].map((svg) =>
        svg.getAttribute("class")?.includes("[transition:rotate"),
      );
    const painted = () =>
      act(
        () =>
          new Promise<void>((done) =>
            requestAnimationFrame(() =>
              requestAnimationFrame(() => done(undefined)),
            ),
          ),
      );
    const known = render(<Store start="dark" />);
    expect(turning()).toEqual([false, false, false]);
    await painted();
    expect(turning()).toEqual([true, true, true]);
    known.unmount();

    render(<Store start={undefined} />);
    await painted();
    expect(turning()).toEqual([false, false, false]);
    await press();
    expect(changes).toEqual(["system"]);
    await painted();
    expect(turning()).toEqual([true, true, true]);
  });

  test("light and dark alone work, and show what system resolves to", async () => {
    os.dark = true;
    render(<Store start="system" modes={["light", "dark"]} />);
    expect([name(), ...shownIcons()]).toEqual(["Theme: Dark", "dark"]);
    await press();
    await press();
    expect(changes).toEqual(["light", "dark"]);
  });

  test("a resolved name follows the OS", async () => {
    render(<Store start="system" modes={["light", "dark"]} />);
    expect(name()).toBe("Theme: Light");
    os.dark = true;
    await act(async () => {
      for (const listener of media) listener();
    });
    expect(name()).toBe("Theme: Dark");
  });

  test("an unknown value has a neutral name and leaves the icon to CSS", async () => {
    render(<Store start={undefined} />);
    expect(name()).toBe("Theme");
    const classes = button().querySelector('[data-theme-icon="light"]');
    expect(classes?.getAttribute("class")).toContain(
      "in-data-[theme-mode=light]:opacity-100",
    );
    await press();
    expect(changes).toEqual(["system"]);
  });

  for (const value of [undefined, "dark", "system", "sepia"]) {
    for (const modes of [undefined, ["light", "dark"] as const]) {
      test(`hydrates cleanly: value ${value}, modes ${modes ?? "default"}`, async () => {
        os.dark = true;
        const ui = <Store start={value} modes={modes} />;
        const host = document.createElement("div");
        host.innerHTML = renderToString(ui);
        // The server knows no value, whatever the client's is.
        expect(host.querySelector("button")?.getAttribute("aria-label")).toBe(
          "Theme",
        );
        document.body.append(host);
        const errors: unknown[] = [];
        const root = await act(async () =>
          hydrateRoot(host, ui, {
            onRecoverableError: (error) => errors.push(error),
          }),
        );
        expect(errors).toEqual([]);
        const known = value === "dark" || value === "system";
        expect(host.querySelector("button")?.getAttribute("aria-label")).toBe(
          !known
            ? "Theme"
            : value === "dark" || modes
              ? "Theme: Dark"
              : "Theme: System",
        );
        await act(async () => root.unmount());
        host.remove();
      });
    }
  }

  test("announces each change once, and nothing before a click", async () => {
    render(<Store start="system" />);
    expect(announced()).toEqual([]);
    await press();
    expect(announced()).toEqual(["Theme: Light"]);
    await press();
    expect(announced()).toEqual(["Theme: Dark"]);
  });

  test("two buttons on one store: only the pressed one announces, again and again", async () => {
    render(<Two />);
    const buttons = () => screen.getAllByRole("button");
    for (const [index, said] of [
      [0, "Theme: Light"],
      [1, "Theme: Dark"],
      [1, "Theme: System"],
      // The first says "Light" again: it had let go of it.
      [0, "Theme: Light"],
    ] as const) {
      fireEvent.click(buttons()[index] as Element);
      await run();
      expect(announced()).toEqual([said]);
    }
  });

  test("labels can be translated", async () => {
    render(
      <Store
        start="light"
        getLabel={(value) => `Giao diện: ${value ?? "?"}`}
      />,
    );
    expect(name()).toBe("Giao diện: light");
    await press();
    expect(announced()).toEqual(["Giao diện: dark"]);
  });

  test("widens the default size to 40px, and gives way to the app's own", () => {
    const layer = (props: Partial<ThemeToggleProps>) => {
      const { unmount } = render(<Store start="light" {...props} />);
      const found = [...button().classList].filter((name) =>
        name.startsWith("after:-inset"),
      );
      unmount();
      return found;
    };
    expect(layer({})).toEqual(["after:-inset-[3px]"]);
    expect(layer({ className: "after:-inset-[5px]" })).toEqual([
      "after:-inset-[5px]",
    ]);
    expect(layer({ size: "icon-lg" })).toEqual([]);
  });

  test("passes props to Button, and onClick can cancel", async () => {
    let clicks = 0;
    render(
      <Store
        start="light"
        id="mode"
        variant="ghost"
        size="icon-lg"
        className="mt-7"
        onClick={(event) => {
          clicks++;
          event.preventDefault();
        }}
      />,
    );
    expect([button().id, button().dataset.slot]).toEqual(["mode", "button"]);
    expect(button().classList.contains("mt-7")).toBe(true);
    expect(button().classList.contains("size-10")).toBe(true);
    await press();
    expect([clicks, changes.length, transitions.length]).toEqual([1, 0, 0]);
  });
});

describe("the spread", () => {
  test("starts a theme transition and a circle from the button", async () => {
    render(<Store start="light" />);
    button().getBoundingClientRect = () => new DOMRect(100, 20, 40, 40);
    await press();
    expect(transitions.map((t) => t.types)).toEqual([["theme"]]);
    const radius = Math.hypot(innerWidth - 120, innerHeight - 40);
    expect(animations).toEqual([
      {
        keyframes: {
          clipPath: [
            "circle(0px at 120px 40px)",
            `circle(${radius}px at 120px 40px)`,
          ],
        } as unknown as Keyframe[],
        options: {
          duration: 400,
          easing: "cubic-bezier(0.32, 0.72, 0, 1)",
          pseudoElement: "::view-transition-new(root)",
        },
      },
    ]);
  });

  test("a button out of view spreads from the nearest point of the edge", async () => {
    const origin = document.createElement("button");
    origin.getBoundingClientRect = () => new DOMRect(-500, -900, 40, 40);
    spreadTheme(origin, () => {});
    await run();
    expect(JSON.stringify(animations)).toContain("circle(0px at 0px 0px)");
  });

  for (const [what, set] of [
    [
      "the View Transitions API",
      () => Reflect.deleteProperty(document, "startViewTransition"),
    ],
    [
      "transition types",
      () => {
        supports(false);
      },
    ],
    [
      "motion",
      () => {
        os.reduce = true;
      },
    ],
  ] as const) {
    test(`without ${what} the change is instant`, async () => {
      set();
      render(<Store start="light" />);
      fireEvent.click(button());
      expect(changes).toEqual(["dark"]);
      expect(name()).toBe("Theme: Dark");
      expect(transitions).toEqual([]);
      // Color transitions are held off until the new colors are painted.
      const root = document.documentElement;
      expect(root.hasAttribute("data-theme-instant")).toBe(true);
      await act(
        () =>
          new Promise((done) =>
            requestAnimationFrame(() => requestAnimationFrame(done)),
          ),
      );
      expect(root.hasAttribute("data-theme-instant")).toBe(false);
    });
  }

  for (const [start, dark, modes] of [
    ["system", false, undefined],
    ["dark", true, undefined],
  ] as const) {
    test(`no effect from ${start} on a ${dark ? "dark" : "light"} OS: same colors`, () => {
      os.dark = dark;
      render(<Store start={start} modes={modes} />);
      fireEvent.click(button());
      expect(changes).toHaveLength(1);
      expect(transitions).toEqual([]);
    });
  }

  test("fast presses each count, in order", async () => {
    render(<Store start="system" />);
    os.dark = true;
    // Nothing has run yet between these.
    fireEvent.click(button());
    fireEvent.click(button());
    fireEvent.click(button());
    fireEvent.click(button());
    await run();
    expect(changes).toEqual(["light", "dark", "system", "light"]);
    expect(name()).toBe("Theme: Light");
    expect(announced()).toEqual(["Theme: Light"]);
  });

  test("an instant change after a spread one is not overwritten by it", async () => {
    os.dark = true;
    render(<Store start="light" />);
    fireEvent.click(button()); // light to dark: spreads, not applied yet
    fireEvent.click(button()); // dark to system on a dark OS: instant
    await run();
    expect(changes).toEqual(["dark", "system"]);
    expect(name()).toBe("Theme: System");
  });

  test("a click the transition swallows reaches what is under it", async () => {
    render(<Store start="light" />);
    const under = button();
    const realPoint = document.elementFromPoint;
    document.elementFromPoint = () => under.querySelector("span");
    fireEvent.click(under);
    fireEvent.click(document.documentElement);
    await run();
    document.elementFromPoint = realPoint;
    expect(transitions[0]?.skipped).toBe(1);
    expect(changes).toEqual(["dark", "system"]);
    expect(document.activeElement).toBe(under);
  });

  test("stops listening once the transition is over", async () => {
    render(<Store start="light" />);
    await press();
    let heard = 0;
    document.body.addEventListener("click", () => heard++, { once: true });
    const realPoint = document.elementFromPoint;
    document.elementFromPoint = () => document.body;
    fireEvent.click(document.documentElement);
    document.elementFromPoint = realPoint;
    expect([heard, transitions[0]?.skipped]).toEqual([0, 0]);
  });
});
