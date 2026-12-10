import { execFileSync } from 'node:child_process'

/**
 * Renders the private key as an inline SVG QR code. `qrencode` is optional so
 * the sheet still prints (with the key as text) on machines without it.
 */
export function renderQr(secretKey: string): string {
  try {
    return execFileSync(
      'qrencode',
      ['-t', 'SVG', '-l', 'M', '-o', '-', secretKey],
      { encoding: 'utf8' }
    )
      .replace(/^<\?xml[^>]*\?>\s*/, '')
      .replace(/^<!--[\s\S]*?-->\s*/, '')
  } catch {
    return ''
  }
}
