import express from 'express'
import { createServer } from 'node:http'
import type { AddressInfo } from 'node:net'
import { describe, expect, it } from 'vitest'

import { TRUSTED_PROXIES, resolveTrustProxySetting } from '../trustedProxies'

describe('resolveTrustProxySetting', () => {
  it('defaults to the trusted proxy ranges', () => {
    expect(resolveTrustProxySetting(undefined)).toBe(TRUSTED_PROXIES)
    expect(resolveTrustProxySetting('')).toBe(TRUSTED_PROXIES)
  })

  it('parses boolean and numeric values', () => {
    expect(resolveTrustProxySetting('true')).toBe(true)
    expect(resolveTrustProxySetting('false')).toBe(false)
    expect(resolveTrustProxySetting('2')).toBe(2)
  })

  it('parses single and multiple addresses', () => {
    expect(resolveTrustProxySetting('loopback')).toBe('loopback')
    expect(resolveTrustProxySetting('10.0.0.0/8, 192.168.0.0/16')).toEqual([
      '10.0.0.0/8',
      '192.168.0.0/16'
    ])
  })
})

describe('express trust proxy integration', () => {
  const app = express()

  app.set('trust proxy', resolveTrustProxySetting(undefined))
  app.get('/', (req, res) => {
    res.json({ ip: req.ip })
  })

  async function withServer(
    run: (url: string) => Promise<void>
  ): Promise<void> {
    const server = createServer(app)

    await new Promise<void>(resolve => server.listen(0, '127.0.0.1', resolve))

    try {
      const { port } = server.address() as AddressInfo

      await run(`http://127.0.0.1:${port}/`)
    } finally {
      await new Promise<void>((resolve, reject) =>
        server.close(err => (err ? reject(err) : resolve()))
      )
    }
  }

  function getIp(url: string, forwardedFor?: string): Promise<string> {
    return fetch(url, {
      headers: forwardedFor ? { 'x-forwarded-for': forwardedFor } : undefined
    })
      .then(res => res.json())
      .then(data => data.ip)
  }

  it('uses the socket address when no proxy headers are present', async () => {
    await withServer(async url => {
      expect(await getIp(url)).toBe('127.0.0.1')
    })
  })

  it('ignores untrusted hops in X-Forwarded-For', async () => {
    await withServer(async url => {
      expect(await getIp(url, '1.2.3.4, 203.0.113.9')).toBe('203.0.113.9')
      expect(await getIp(url, '203.0.113.9')).toBe('203.0.113.9')
    })
  })

  it('skips trusted private and Cloudflare hops', async () => {
    await withServer(async url => {
      expect(await getIp(url, '203.0.113.9, 10.0.0.5')).toBe('203.0.113.9')
      expect(await getIp(url, '203.0.113.9, 104.16.1.1')).toBe('203.0.113.9')
    })
  })
})
