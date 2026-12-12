import { createContext, useContext, useEffect, useState } from 'react'
import { Socket, io } from 'socket.io-client'

import { getAccessToken, subscribeToAccessToken } from '../client/tokenStore'

import { useAPIEndpoint } from './APIEndpointProvider'

const SocketContext = createContext<Socket | null>(null)

export interface SocketEvent<
  T,
  P extends string | number | Record<string, string | number> = string
> {
  taskId: string
  module: string
  description: string
  status: 'pending' | 'running' | 'completed' | 'failed'
  data?: T
  error?: string
  progress?: P
}

export function SocketProvider({ children }: { children: React.ReactNode }) {
  const apiHost = useAPIEndpoint()
  const [socket, setSocket] = useState<Socket | null>(null)

  useEffect(() => {
    const newSocket = io(apiHost, {
      // Connect manually so the socket waits for the access token to be
      // restored/refreshed after app start.
      autoConnect: false,
      auth: callback => callback({ token: getAccessToken() })
    })

    setSocket(newSocket)

    const unsubscribe = subscribeToAccessToken(token => {
      if (token) {
        if (!newSocket.connected) {
          newSocket.connect()
        }
      } else {
        newSocket.disconnect()
      }
    })

    return () => {
      unsubscribe()
      newSocket.disconnect()
      setSocket(null)
    }
  }, [apiHost])

  return <SocketContext value={socket}>{children}</SocketContext>
}

export function useSocketContext(): Socket {
  const context = useContext(SocketContext)

  if (!context) {
    throw new Error('useSocketContext must be used within a SocketProvider')
  }

  return context
}
