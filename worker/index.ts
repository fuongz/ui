// Runs for /r/* only (wrangler.jsonc), so that Workers Logs shows which payloads
// are asked for. Every other path is a static file that no code touches.
export default {
  fetch: (request, env) => env.ASSETS.fetch(request),
} satisfies ExportedHandler<Env>;
