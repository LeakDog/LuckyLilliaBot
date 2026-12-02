import type { FetchHandler } from './server.js'

/** `ctx.satori`: the builtin Satori server, which plugins can extend with internal routes. */
export interface SatoriService {
  /**
   * Serves `/v1/internal/<name>` and everything under it with `handler` until the plugin is disposed or the
   * returned function runs. The handler sees the full URL and every request method: give a Hono app
   * `basePath('/v1/internal/<name>')`. Satori checks its token first; the `Satori-Platform` and `Satori-User-ID`
   * headers are passed on for the handler to pick a login with, if it needs one.
   *
   * Paths no plugin serves call the account's own API: `/v1/internal/<group>/<method>` runs
   * `bot.internal[group][method]` with the JSON array in the body as its arguments.
   */
  internal(name: string, handler: FetchHandler): () => void
}

declare module 'cordis' {
  interface Context {
    satori: SatoriService
  }
}
