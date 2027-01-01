import type { AxiosResponse } from 'axios'

import {
  type CoreContract,
  type ResponseWrapper,
  configureForge,
  createForgeProxy
} from '@lifeforge/api'

configureForge({ apiHost: 'http://localhost:3636' })

export const FORGE_API = createForgeProxy<CoreContract>()

export function extractCookies(
  setCookie: string | string[] | null | undefined
): string {
  const header = Array.isArray(setCookie)
    ? (setCookie[0] ?? '')
    : (setCookie ?? '')

  if (!header) return ''

  const match = header.match(/refresh_token=([^;]+)/)

  return match ? `refresh_token=${match[1]}` : ''
}

export function unwrap<T>(res: AxiosResponse<ResponseWrapper<T>>): T {
  if (res.data.state === 'error') throw new Error(res.data.message)

  return res.data.data
}

export function expectNo2FA<T>(
  data: T
): T extends { state: string } ? never : T {
  if (data && typeof data === 'object' && 'state' in data) {
    throw new Error('Unexpected 2FA response in test')
  }

  return data as never
}
