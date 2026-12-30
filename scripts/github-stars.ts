// Vite plugin behind `virtual:github-stars`: the repository's star count, read
// once per build, so visitors' browsers never call GitHub. Null hides it.
import type { Plugin } from "vite";
import { REPOSITORY } from "../src/lib/github.ts";

const ID = "virtual:github-stars";

type Get = (url: string, init: RequestInit) => Promise<Response>;

// Never throws: a build does not depend on GitHub.
export async function readStars(get: Get = fetch, timeout = 3000) {
  try {
    const response = await get(`https://api.github.com/repos/${REPOSITORY}`, {
      headers: {
        Accept: "application/vnd.github+json",
        "User-Agent": "site-build",
      },
      signal: AbortSignal.timeout(timeout),
    });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const { stargazers_count: stars } = await response.json();
    if (!Number.isInteger(stars) || stars < 0) throw new Error("no count");
    console.log(`GitHub stars: ${stars || "0, hidden"}`);
    return stars > 0 ? (stars as number) : null;
  } catch (error) {
    console.log(`GitHub stars: hidden (${(error as Error).message})`);
    return null;
  }
}

// The client and server environments may each load their own plugin, and they
// have to agree or hydration would not match: one read for the whole process.
const shared = globalThis as { githubStars?: Promise<number | null> };

export function githubStars(read = () => readStars()): Plugin {
  let build = false;

  return {
    name: "github-stars",
    configResolved({ command }) {
      build = command === "build";
    },
    resolveId(id) {
      if (id === ID) return `\0${ID}`;
    },
    async load(id) {
      if (id !== `\0${ID}`) return;
      // Dev shows no number.
      if (build) shared.githubStars ??= read();
      const stars = build ? await shared.githubStars : null;
      return `export default ${JSON.stringify(stars)};`;
    },
  };
}
