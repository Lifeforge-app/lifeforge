import { useCallback, useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Socket, io } from 'socket.io-client'

import { setAccessToken, useAuth } from '@lifeforge/api'
import { toast } from '@lifeforge/ui'

import forgeAPI from '@/core/utils/forgeAPI'

import {
  clearStoredSession,
  getStoredSession,
  storeSession
} from '../utils/QRSessionMngr'
import getBrowserInfo from '../utils/getBrowserInfo'

export type QRStatus =
  'loading' | 'ready' | 'waiting' | 'approved' | 'expired' | 'error'

interface UseQRLoginSessionOptions {
  onSuccess: () => void
}

const POLL_INTERVAL_MS = 3000

export default function useQRLoginSession({
  onSuccess
}: UseQRLoginSessionOptions) {
  const { t } = useTranslation('common.auth')
  const { setAuth, setUserData } = useAuth()
  const [status, setStatus] = useState<QRStatus>('loading')
  const [qrData, setQrData] = useState<string>('')
  const [expiresAt, setExpiresAt] = useState<string>('')
  const [timeLeft, setTimeLeft] = useState<number>(0)
  const sessionIdRef = useRef<string>('')
  const socketRef = useRef<Socket | null>(null)
  const pollingIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const handlingApprovalRef = useRef(false)

  const stopPolling = useCallback(() => {
    if (pollingIntervalRef.current) {
      clearInterval(pollingIntervalRef.current)
      pollingIntervalRef.current = null
    }
  }, [])

  const disconnectSocket = useCallback(() => {
    if (socketRef.current) {
      socketRef.current.disconnect()
      socketRef.current = null
    }
  }, [])

  const completeLogin = useCallback(
    async (sessionId: string) => {
      if (handlingApprovalRef.current) return

      handlingApprovalRef.current = true
      stopPolling()
      disconnectSocket()
      setStatus('approved')
      clearStoredSession()

      try {
        const { accessToken } = await forgeAPI.auth.qrLogin.claim.mutateRaw({
          sessionId
        })

        setAccessToken(accessToken)

        const meData = await forgeAPI.user.me.queryRaw()

        setUserData(meData.userData)
        setAuth(true)
        toast.success(
          t('messages.welcomeBack', {
            name: meData.userData.name
          })
        )
        onSuccess()
      } catch {
        handlingApprovalRef.current = false
        setStatus('error')
        toast.error(t('messages.unknownError'))
      }
    },
    [disconnectSocket, onSuccess, setAuth, setUserData, stopPolling, t]
  )

  const startPolling = useCallback(
    (sessionId: string) => {
      stopPolling()

      pollingIntervalRef.current = setInterval(async () => {
        if (handlingApprovalRef.current) return

        try {
          const response = await forgeAPI.auth.qrLogin.status
            .input({ sessionId })
            .queryRaw()

          if (response.status === 'approved') {
            await completeLogin(sessionId)
          } else if (response.status === 'expired') {
            stopPolling()
            disconnectSocket()
            clearStoredSession()
            setStatus('expired')
          }
        } catch {
          // Ignore polling errors
        }
      }, POLL_INTERVAL_MS)
    },
    [completeLogin, disconnectSocket, stopPolling]
  )

  const connectWebSocket = useCallback(
    (sessionId: string) => {
      disconnectSocket()

      const apiHost = import.meta.env.VITE_API_HOST || window.location.origin
      const socket = io(`${apiHost}/qr-login`, {
        transports: ['websocket', 'polling']
      })

      socketRef.current = socket

      socket.on('connect', () => {
        socket.emit('joinQRSession', sessionId)
      })

      // Polling runs continuously as a fallback, so a missed socket event
      // still results in the target device claiming the approved session.
      socket.on('sessionApproved', () => {
        void completeLogin(sessionId)
      })
    },
    [completeLogin, disconnectSocket]
  )

  const initializeSession = useCallback(
    async (forceNew = false) => {
      setStatus('loading')
      stopPolling()
      disconnectSocket()
      handlingApprovalRef.current = false

      if (!forceNew) {
        const storedSession = getStoredSession()

        if (storedSession) {
          sessionIdRef.current = storedSession.sessionId
          setQrData(storedSession.qrData)
          setExpiresAt(storedSession.expiresAt)
          setStatus('ready')
          connectWebSocket(storedSession.sessionId)
          startPolling(storedSession.sessionId)

          return
        }
      }

      try {
        const response = await forgeAPI.auth.qrLogin.register.mutateRaw({
          browserInfo: getBrowserInfo()
        })

        const sessionId = response.sessionId

        sessionIdRef.current = sessionId
        setExpiresAt(response.expiresAt)

        const qrSessionData = {
          type: 'lifeforge-qr-login',
          v: 1,
          sessionId
        }

        const qrDataString = JSON.stringify(qrSessionData)

        setQrData(qrDataString)
        setStatus('ready')

        storeSession({
          sessionId,
          qrData: qrDataString,
          expiresAt: response.expiresAt
        })

        connectWebSocket(sessionId)
        startPolling(sessionId)
      } catch {
        setStatus('error')
        toast.error(t('messages.unknownError'))
      }
    },
    [connectWebSocket, disconnectSocket, startPolling, stopPolling, t]
  )

  const refreshSession = useCallback(() => {
    clearStoredSession()
    initializeSession(true)
  }, [initializeSession])

  useEffect(() => {
    if (!expiresAt || status === 'approved' || status === 'expired') return

    const updateTimer = () => {
      const now = Date.now()
      const expiry = new Date(expiresAt).getTime()
      const remaining = Math.max(0, Math.floor((expiry - now) / 1000))

      setTimeLeft(remaining)

      if (remaining === 0) {
        setStatus('expired')
        clearStoredSession()
        stopPolling()
        disconnectSocket()
      }
    }

    updateTimer()

    const interval = setInterval(updateTimer, 1000)

    return () => clearInterval(interval)
  }, [disconnectSocket, expiresAt, status, stopPolling])

  useEffect(() => {
    initializeSession()

    return () => {
      disconnectSocket()
      stopPolling()
    }
  }, [])

  return {
    status,
    qrData,
    timeLeft,
    refreshSession
  }
}
