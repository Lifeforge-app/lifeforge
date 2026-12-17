import type { Server } from 'socket.io'

/**
 * Namespace used by all modules that expose public, password-protected share
 * pages. Clients authenticate with `{ channel, ...channelAuth }`; the channel
 * authenticator decides whether the connection is allowed and which room it
 * joins.
 */
export const SHARED_SOCKET_NAMESPACE = '/shared'

export type SharedSocketAuthenticator = (
  auth: Record<string, unknown>
) => Promise<string | null> | string | null

export interface SharedSocketContext {
  registerChannel: (authenticate: SharedSocketAuthenticator) => void
  emit: (room: string, event: string, payload: unknown) => void
}

interface SharedSocketState {
  server: Server | null
  channels: Map<string, SharedSocketAuthenticator>
}

const STATE_KEY = Symbol.for('lifeforge.shared-socket.state')

function getState(): SharedSocketState {
  const globalObject = globalThis as unknown as Record<
    symbol,
    SharedSocketState | undefined
  >

  if (!globalObject[STATE_KEY]) {
    globalObject[STATE_KEY] = {
      server: null,
      channels: new Map()
    }
  }

  return globalObject[STATE_KEY]
}

const getRoomName = (channel: string, room: string): string =>
  `shared:${channel}:${room}`

/**
 * Registers (or replaces) a channel authenticator. The authenticator receives
 * the socket handshake auth payload (including `channel`) and returns the room
 * key to join, or `null` when authentication fails.
 */
export function registerSharedSocketChannel(
  channel: string,
  authenticate: SharedSocketAuthenticator
): void {
  getState().channels.set(channel, authenticate)
}

/**
 * Initializes the shared socket namespace on the given Socket.IO server. Called
 * once by the core API server during socket setup.
 */
export function initializeSharedSocket(io: Server): void {
  const state = getState()

  if (state.server === io) {
    return
  }

  state.server = io

  const namespace = io.of(SHARED_SOCKET_NAMESPACE)

  namespace.use(async (socket, next) => {
    try {
      const auth = (socket.handshake.auth ?? {}) as Record<string, unknown>
      const channel = auth.channel

      if (typeof channel !== 'string' || channel.length === 0) {
        next(new Error('Unauthorized'))

        return
      }

      const authenticate = state.channels.get(channel)

      if (!authenticate) {
        next(new Error('Unauthorized'))

        return
      }

      const room = await authenticate(auth)

      if (!room) {
        next(new Error('Unauthorized'))

        return
      }

      socket.data.sharedChannel = channel
      socket.data.sharedRoom = room
      next()
    } catch {
      next(new Error('Unauthorized'))
    }
  })

  namespace.on('connection', socket => {
    const channel = socket.data.sharedChannel
    const room = socket.data.sharedRoom

    if (typeof channel === 'string' && typeof room === 'string') {
      socket.join(getRoomName(channel, room))
    }
  })
}

/**
 * Broadcasts an event to everyone connected to a channel room. No-op when the
 * shared socket server has not been initialized.
 */
export function emitSharedSocketEvent(
  channel: string,
  room: string,
  event: string,
  payload: unknown
): void {
  const { server } = getState()

  if (!server) {
    return
  }

  server
    .of(SHARED_SOCKET_NAMESPACE)
    .to(getRoomName(channel, room))
    .emit(event, payload)
}

/**
 * Creates a module-bound socket context injected into Forge route callbacks.
 * The channel is derived from the module id, so routes can register their
 * authenticator and emit events without managing channel names.
 */
export function createSharedSocketContext(
  channel: string | undefined
): SharedSocketContext {
  return {
    registerChannel: authenticate => {
      if (channel) {
        registerSharedSocketChannel(channel, authenticate)
      }
    },
    emit: (room, event, payload) => {
      if (channel) {
        emitSharedSocketEvent(channel, room, event, payload)
      }
    }
  }
}
