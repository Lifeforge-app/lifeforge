let accessToken: string | null = null

type AccessTokenListener = (token: string | null) => void

const listeners = new Set<AccessTokenListener>()

function notify(): void {
  for (const listener of listeners) {
    listener(accessToken)
  }
}

export function setAccessToken(token: string): void {
  accessToken = token
  notify()
}

export function getAccessToken(): string | null {
  return accessToken
}

export function clearAccessToken(): void {
  accessToken = null
  notify()
}

export function subscribeToAccessToken(listener: AccessTokenListener): () => void {
  listeners.add(listener)
  listener(accessToken)

  return () => {
    listeners.delete(listener)
  }
}
