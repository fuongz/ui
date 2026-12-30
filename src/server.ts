import handler, { createServerEntry } from "@tanstack/react-start/server-entry";
import { NOT_FOUND_HEADER } from "#/lib/prerender";

export default createServerEntry({
  async fetch(request) {
    const response = await handler.fetch(request);
    // The prerenderer rejects non-2xx, yet 404.html must be the router's real
    // "no route matched" render, or hydration fails on unknown URLs.
    return response.status === 404 && request.headers.has(NOT_FOUND_HEADER)
      ? new Response(response.body, { headers: response.headers })
      : response;
  },
});
