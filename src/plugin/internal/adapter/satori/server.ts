import * as Universal from '@satorijs/protocol'
import { Context } from 'cordis'
import type { Bot, FetchHandler } from '@luckylillia-dev/plugin-sdk'
import { WebSocket, WebSocketServer } from 'ws'
import { implemented, InvalidMessageContent, neutralContent, toWire } from './wire'
import type SatoriAdapter from './adapter'
import { ObjectToSnake } from 'ts-case-convert'
import { Hono, Context as HonoContext, Next } from 'hono'
import { cors } from 'hono/cors'
import { serve, ServerType, upgradeWebSocket } from '@hono/node-server'
import { WSContext } from 'hono/ws'
import { Dict } from 'cosmokit'
import { constants } from 'node:buffer'
import { Server } from 'node:http'

export class SatoriServer {
  private app: Hono
  private httpServer?: ServerType
  private wsServer?: WebSocketServer
  private wsClients: WSContext[] = []
  private routesRegistered = false
  // Mounted at runtime by plugins (ctx.satori.internal); Hono has no way to unregister a route
  private internalRoutes = new Map<string, FetchHandler>()

  constructor(private ctx: Context, private config: SatoriServer.Config, private adapter: SatoriAdapter) {
    this.app = new Hono()
  }

  /** Serves /v1/internal/<name>/... with handler until the returned function runs. */
  mountInternal(name: string, handler: FetchHandler): () => void {
    if (this.internalRoutes.has(name)) throw new Error(`Satori internal route ${name} is already mounted`)
    this.internalRoutes.set(name, handler)
    return () => {
      if (this.internalRoutes.get(name) === handler) this.internalRoutes.delete(name)
    }
  }

  /**
   * /v1/internal/<path>: Satori's passthrough to the platform's own API, whose request and response formats are the
   * platform's. A plugin's route serves the paths under its name; the rest is <group>/<method> of the account's
   * bot.internal, called with the JSON array in the body as its arguments. Only methods of a group are reachable:
   * functions directly on bot.internal (NTQQ's deprecated OneBot compatibility methods) are not.
   */
  private async handleInternal(c: HonoContext) {
    const path = c.req.path.slice('/v1/internal/'.length)
    const segments = path.split('/')
    const mounted = this.internalRoutes.get(segments[0])
    if (mounted) return mounted.fetch(c.req.raw)

    if (c.req.method !== 'POST') return c.text('Please use POST method to send requests.', 405)
    const bot = this.botOf(c)
    if (!bot) return c.text('login not found', 403)
    const [groupName, methodName, ...rest] = segments.length === 1 ? path.split('.') : segments
    // Own properties only, so neither the prototype chain (constructor, __proto__) nor inherited members answer
    const internal: Record<string, unknown> = bot.internal ?? {}
    const found = groupName && Object.hasOwn(internal, groupName) ? internal[groupName] : undefined
    const group = found && typeof found === 'object' ? found as Record<string, unknown> : undefined
    const method = !rest.length && methodName && group && Object.hasOwn(group, methodName) ? group[methodName] : undefined
    if (typeof method !== 'function') return c.text('method not found', 404)

    let args: unknown[]
    try {
      const text = await c.req.text()
      const body: unknown = text.trim() ? JSON.parse(text) : []
      args = Array.isArray(body) ? body : [body]
    } catch (e) {
      return c.text(`invalid request body: ${(e as Error).message}`, 400)
    }
    try {
      const result = await method.apply(group, args)
      return c.json(result ?? null)
    } catch (e) {
      this.ctx.logger.error(e)
      return c.text((e as Error).message, 500)
    }
  }

  /** The login the Satori-Platform and Satori-User-ID headers name */
  private botOf(c: HonoContext): Bot | undefined {
    const selfId = c.req.header('Satori-User-ID')
    const platform = c.req.header('Satori-Platform')
    return selfId && platform ? this.ctx.bots.get(`${platform}:${selfId}`) : undefined
  }

  public start() {
    if (!this.routesRegistered) {
      this.registerRoutes()
      this.routesRegistered = true
    }

    const { host, port } = this.config
    const wss = new WebSocketServer({
      noServer: true,
      maxPayload: constants.MAX_STRING_LENGTH
    })
    this.httpServer = serve({
      fetch: this.app.fetch,
      websocket: { server: wss },
      port: port,
      hostname: host
    }, () => {
      this.ctx.logger.info(`Satori server started ${host || '0.0.0.0'}:${port}`)
    })
  }

  private registerRoutes() {
    this.app.get('/v1/events',
      upgradeWebSocket((c) => {
        return {
          onMessage: async (event, ws) => {
            let payload: Universal.ClientPayload
            try {
              payload = JSON.parse(event.data.toString())
            } catch {
              return ws.close(4000, 'invalid message')
            }

            if (payload.op === Universal.Opcode.IDENTIFY) {
              if (this.config.token && payload.body?.token !== this.config.token) {
                return ws.close(4004, 'invalid token')
              }
              this.ctx.logger.info('ws connect', c.req.path)
              ws.send(JSON.stringify({
                op: Universal.Opcode.READY,
                body: {
                  logins: [...this.ctx.bots].map(bot => this.adapter.login(bot)) as Universal.Login[],
                  proxy_urls: [],
                },
              } satisfies ObjectToSnake<Universal.ServerPayload>))
              this.wsClients.push(ws)
            }
            else if (payload.op === Universal.Opcode.PING) {
              ws.send(JSON.stringify({
                op: Universal.Opcode.PONG,
                body: {},
              } satisfies Universal.ServerPayload))
            }
          },
          onClose: (_evt, ws) => {
            this.wsClients = this.wsClients.filter(c => c !== ws)
          },
        }
      })
    )

    this.app.use('/v1/*', cors())

    this.app.use('/v1/*', this.checkAuth.bind(this))

    this.app.all('/v1/internal/*', this.handleInternal.bind(this))

    this.app.get('/v1/*', async (c) => {
      return c.text('Please use POST method to send requests.', 405)
    })

    this.app.post('/v1/:name', async (c) => {
      const bot = this.botOf(c)
      if (!bot) {
        return c.text('login not found', 403)
      }

      const method = Universal.Methods[c.req.param('name')]
      if (!method || !implemented(bot, method.name)) {
        return c.text('method not found', 404)
      }
      try {
        const result = await this.call(bot, method, await c.req.json())
        return c.json(result ?? {})
      } catch (e) {
        if (e instanceof InvalidMessageContent) return c.text(e.message, 400)
        this.ctx.logger.error(e)
        return c.text((e as Error).message, 500)
      }
    })
  }

  /** A method by its Satori name, arguments in its field order (the Bot methods take them so). */
  private async call(bot: Bot, method: Universal.Method, payload: Dict) {
    if (method.name === 'getLogin') return this.adapter.login(bot)
    if (method.name === 'createMessage') {
      const content = neutralContent(String(payload.content ?? ''), bot.platform)
      return toWire(await bot.sendMessage(payload.channel_id, content, { relay: true, referrer: payload.referrer }), bot.platform)
    }
    const call = (bot as unknown as Record<string, (...args: unknown[]) => Promise<unknown>>)[method.name]
    const args = method.fields.map(field => {
      const value = payload[field.name]
      return field.name === 'content' && typeof value === 'string' ? neutralContent(value, bot.platform) : value
    })
    return toWire(await call.apply(bot, args), bot.platform)
  }

  public async stop() {
    for (const socket of this.wsClients) {
      try {
        if (socket.readyState === WebSocket.OPEN) {
          socket.close()
        }
      } catch {
      }
    }
    this.wsClients = []

    if (this.wsServer) {
      await new Promise<void>((resolve) => {
        this.wsServer!.close(() => resolve())
      })
      this.wsServer = undefined
    }
    if (this.httpServer) {
      const server = this.httpServer as Server
      // Idle keep-alive sockets would otherwise hold close() open until they time out
      server.closeAllConnections()
      await new Promise<void>((resolve) => {
        server.close(() => resolve())
      })
      this.httpServer = undefined
    }
  }

  private async checkAuth(c: HonoContext, next: Next) {
    if (!this.config.token) return await next()
    if (c.req.header('Authorization') !== `Bearer ${this.config.token}`) {
      return c.text('invalid token', 403)
    }
    await next()
  }

  public async dispatch(body: ObjectToSnake<Universal.Event>) {
    this.wsClients.forEach(socket => {
      if (socket.readyState === WebSocket.OPEN) {
        socket.send(JSON.stringify({
          op: Universal.Opcode.EVENT,
          body,
        } satisfies ObjectToSnake<Universal.ServerPayload>))
        this.ctx.logger.info('WebSocket 事件上报', body.type)
      }
    })
  }

  public updateConfig(config: SatoriServer.Config) {
    Object.assign(this.config, config)
  }
}

namespace SatoriServer {
  export interface Config {
    port: number
    host: string
    token: string
  }
}
