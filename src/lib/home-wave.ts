// The wave down the home page's keys, once, on the load of the home page. This
// only says which keys take part and when to call it off; the motion is in
// styles/home-motion.css.

const KEYS = "[data-card] [data-press]";
const STOPS = ["pointerdown", "keydown", "wheel", "touchstart", "scroll"];

let spent = false;

// For tests: a new document.
export function forgetWave() {
  spent = false;
}

// The address the document was loaded from, which a later change of page does
// not alter.
function loadedHome() {
  const [entry] = performance.getEntriesByType("navigation");
  return new URL(entry?.name || location.href, location.href).pathname === "/";
}

function calm(key: HTMLElement) {
  key.removeAttribute("data-wave");
  key.style.removeProperty("--wave-i");
  key.style.removeProperty("--wave-n");
}

export function startWave() {
  if (spent) return;
  spent = true;
  // A tab in the background loses its wave; it is not saved for later. Nor is
  // one for a page already scrolled.
  if (
    !loadedHome() ||
    document.visibilityState !== "visible" ||
    scrollY > 0 ||
    matchMedia("(prefers-reduced-motion: reduce)").matches
  )
    return;

  // The first screen's, in reading order.
  const keys = [...document.querySelectorAll<HTMLElement>(KEYS)].filter(
    (key) => key.getBoundingClientRect().top < innerHeight,
  );
  if (!keys.length) return;

  let left = keys.length;
  const listening = new AbortController();
  // A key that has not started never moves; one part way down eases up.
  const stop = () => {
    listening.abort();
    for (const key of keys) calm(key);
  };
  const done = (event: Event) => {
    const key = event.target as HTMLElement;
    if ((event as TransitionEvent).propertyName !== "--wave") return;
    if (!key.hasAttribute("data-wave")) return;
    calm(key);
    if (--left === 0) listening.abort();
  };

  const options = { passive: true, signal: listening.signal };
  for (const type of STOPS) addEventListener(type, stop, options);
  document.addEventListener("visibilitychange", stop, options);
  document.addEventListener("transitionend", done, options);

  keys.forEach((key, index) => {
    key.style.setProperty("--wave-i", String(index));
    key.style.setProperty("--wave-n", String(keys.length));
    key.setAttribute("data-wave", "");
  });
}
