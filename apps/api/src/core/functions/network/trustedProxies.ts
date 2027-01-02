const CLOUDFLARE_RANGES = [
  '173.245.48.0/20',
  '103.21.244.0/22',
  '103.22.200.0/22',
  '103.31.4.0/22',
  '141.101.64.0/18',
  '108.162.192.0/18',
  '190.93.240.0/20',
  '188.114.96.0/20',
  '197.234.240.0/22',
  '198.41.128.0/17',
  '162.158.0.0/15',
  '104.16.0.0/13',
  '104.24.0.0/14',
  '172.64.0.0/13',
  '131.0.72.0/22',
  '2400:cb00::/32',
  '2606:4700::/32',
  '2803:f800::/32',
  '2405:b500::/32',
  '2405:8100::/32',
  '2a06:98c0::/29',
  '2c0f:f248::/32'
]

export const TRUSTED_PROXIES = [
  // Loopback (nginx/Caddy/cloudflared on the same host)
  'loopback',
  // Link-local
  'linklocal',
  // Private networks (RFC 1918, IPv6 ULA)
  'uniquelocal',
  // CGNAT / Tailscale
  '100.64.0.0/10',
  ...CLOUDFLARE_RANGES
]

export function resolveTrustProxySetting(
  value = process.env.TRUST_PROXY
): true | number | false | string | string[] {
  const trimmed = value?.trim()

  if (!trimmed) return TRUSTED_PROXIES

  if (trimmed === 'true') return true
  if (trimmed === 'false') return false

  if (/^\d+$/.test(trimmed)) return Number(trimmed)

  const entries = trimmed
    .split(',')
    .map(entry => entry.trim())
    .filter(Boolean)

  return entries.length === 1 ? entries[0]! : entries
}
