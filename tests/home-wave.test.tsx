import { afterEach, beforeEach, describe, expect, test } from "bun:test";
import { render } from "@testing-library/react";
import { forgetWave, startWave } from "#/lib/home-wave";

const page = () =>
  render(
    <div data-card="">
      <kbd data-press="key">A</kbd>
      <kbd data-press="key">B</kbd>
    </div>,
  );
const waving = () => document.querySelectorAll("[data-wave]").length;

const really = window.matchMedia;
const reduce = (matches: boolean) => {
  window.matchMedia = (() => ({ matches })) as unknown as typeof matchMedia;
};
const visibility = (state: string) =>
  Object.defineProperty(document, "visibilityState", {
    configurable: true,
    get: () => state,
  });

beforeEach(() => {
  history.replaceState(null, "", "/");
  forgetWave();
  reduce(false);
  visibility("visible");
});
afterEach(() => {
  dispatchEvent(new Event("keydown"));
  window.matchMedia = really;
  visibility("visible");
  history.replaceState(null, "", "/");
});

describe("the home page's wave", () => {
  test("numbers the keys in order", () => {
    page();
    startWave();
    const keys = [...document.querySelectorAll<HTMLElement>("[data-wave]")];
    expect(keys.map((key) => key.style.getPropertyValue("--wave-i"))).toEqual([
      "0",
      "1",
    ]);
  });

  test("runs once, not again on the way back", () => {
    const first = page();
    startWave();
    first.unmount();
    page();
    startWave();
    expect(waving()).toBe(0);
  });

  test("does not run when another page was loaded first", () => {
    history.replaceState(null, "", "/items/kbd");
    startWave();
    history.replaceState(null, "", "/");
    page();
    startWave();
    expect(waving()).toBe(0);
  });

  test("a tab in the background loses it", () => {
    page();
    visibility("hidden");
    startWave();
    visibility("visible");
    startWave();
    expect(waving()).toBe(0);
  });

  test("none with reduced motion", () => {
    page();
    reduce(true);
    startWave();
    expect(waving()).toBe(0);
  });

  for (const type of ["pointerdown", "keydown", "wheel", "scroll"])
    test(`${type} calls it off`, () => {
      page();
      startWave();
      expect(waving()).toBe(2);
      dispatchEvent(new Event(type));
      expect(waving()).toBe(0);
    });
});
