// The build's read of the star count, on made-up answers: no network.
import { afterEach, beforeEach, describe, expect, spyOn, test } from "bun:test";
import { githubStars, readStars } from "../scripts/github-stars.ts";

const answer =
  (body: unknown, status = 200) =>
  async () =>
    new Response(JSON.stringify(body), { status });

const shared = globalThis as { githubStars?: unknown };
let log: ReturnType<typeof spyOn>;

beforeEach(() => {
  delete shared.githubStars;
  log = spyOn(console, "log").mockImplementation(() => {});
});
afterEach(() => {
  delete shared.githubStars;
  log.mockRestore();
});

describe("readStars", () => {
  test("gives the count, asking with no token and no personal data", async () => {
    const asked: [string, RequestInit][] = [];
    const stars = await readStars(async (url, init) => {
      asked.push([url, init]);
      return answer({ stargazers_count: 7 })();
    });
    expect(stars).toBe(7);
    expect(asked.length).toBe(1);
    expect(asked[0]?.[0]).toBe("https://api.github.com/repos/fuongz/ui");
    expect(asked[0]?.[1].headers).toEqual({
      Accept: "application/vnd.github+json",
      "User-Agent": "site-build",
    });
    expect(asked[0]?.[1].signal).toBeInstanceOf(AbortSignal);
    expect(log).toHaveBeenCalledTimes(1);
  });

  for (const [what, get] of [
    ["no stars", answer({ stargazers_count: 0 })],
    ["404", answer({ message: "Not Found" }, 404)],
    ["a rate limit", answer({ message: "rate limit" }, 403)],
    ["an answer without a count", answer({})],
    ["a body that is not JSON", async () => new Response("<html>")],
    [
      "no network",
      async () => {
        throw new TypeError("fetch failed");
      },
    ],
  ] as const) {
    test(`hides the number on ${what}, and logs one line`, async () => {
      expect(await readStars(get)).toBeNull();
      expect(log).toHaveBeenCalledTimes(1);
    });
  }

  test("gives up on a slow answer", async () => {
    const stars = await readStars(
      (_, { signal }) =>
        new Promise((_, reject) =>
          signal?.addEventListener("abort", () => reject(signal.reason)),
        ),
      20,
    );
    expect(stars).toBeNull();
  });
});

describe("the plugin", () => {
  type Hooks = {
    configResolved: (config: { command: string }) => void;
    load: (id: string) => Promise<string | undefined>;
  };
  const plugin = (command: string, read: () => Promise<number | null>) => {
    const hooks = githubStars(read) as unknown as Hooks;
    hooks.configResolved({ command });
    return hooks;
  };
  const ID = "\0virtual:github-stars";

  test("reads once for a build, however many environments load it", async () => {
    let calls = 0;
    const read = async () => {
      calls++;
      return 7;
    };
    const [client, server] = [plugin("build", read), plugin("build", read)];
    expect(await Promise.all([client.load(ID), server.load(ID)])).toEqual([
      "export default 7;",
      "export default 7;",
    ]);
    expect(calls).toBe(1);
  });

  test("does not call in dev", async () => {
    let calls = 0;
    const dev = plugin("serve", async () => ++calls);
    expect(await dev.load(ID)).toBe("export default null;");
    expect(calls).toBe(0);
  });
});
