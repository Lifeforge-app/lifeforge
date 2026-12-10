import fs from 'node:fs'
import path from 'node:path'
import { QRCodeSVG } from 'qrcode.react'
import { renderToStaticMarkup } from 'react-dom/server'

import { ROOT_DIR } from '@/utils/constants'

import { RecoverySheet } from '../components/RecoverySheet'

export interface RecoverySheetData {
  secretKey: string
  fingerprint: string
  createdAt: Date
  host: string
}

const UI_CSS_PATH = path.join(ROOT_DIR, 'packages/ui/dist/index.css')

/**
 * Renders the private key as an inline SVG QR code, entirely in JavaScript so
 * the recovery sheet does not depend on an external `qrencode` binary.
 */
export function renderQr(secretKey: string): string {
  return renderToStaticMarkup(
    <QRCodeSVG
      bgColor="#ffffff"
      fgColor="#000000"
      level="M"
      size={256}
      value={secretKey}
    />
  )
}

/**
 * The sheet reuses the real component library, so it needs the compiled
 * stylesheet that ships with it (vanilla-extract classes are not inlined into
 * the JS bundle).
 */
function readUiCss(): string {
  try {
    return fs.readFileSync(UI_CSS_PATH, 'utf8')
  } catch {
    throw new Error(
      '@lifeforge/ui is not built. Run: pnpm --filter @lifeforge/ui build'
    )
  }
}

/**
 * Renders the recovery sheet to a standalone HTML document. `renderToStaticMarkup`
 * keeps no React runtime in the output - it is a plain file you can open/print.
 */
export function renderRecoverySheet(data: RecoverySheetData): string {
  return `<!doctype html>\n${renderToStaticMarkup(
    <RecoverySheet
      {...data}
      qr={renderQr(data.secretKey)}
      uiCss={readUiCss()}
    />
  )}`
}
