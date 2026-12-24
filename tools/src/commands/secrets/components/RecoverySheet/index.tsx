import { addIcon } from '@iconify/react'

import { Alert, Bordered, Box, Flex, Text } from '@lifeforge/ui'

import { PRINT_STYLES } from '../../constants/styles'
import Logo from './components/Logo'
import PrivateKeySection from './sections/PrivateKeySection'
import RestoreSection from './sections/RestoreSection'

/**
 * Icon data for the sheet. Iconify only emits SVG on the client unless the
 * data is registered up front, and a static export never hydrates.
 */
addIcon('tabler:hammer', {
  body: '<path fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="m11.414 10l-7.383 7.418a2.09 2.09 0 0 0 0 2.967a2.11 2.11 0 0 0 2.976 0L14.414 13m3.707 2.293l2.586-2.586a1 1 0 0 0 0-1.414l-7.586-7.586a1 1 0 0 0-1.414 0L9.121 6.293a1 1 0 0 0 0 1.414l7.586 7.586a1 1 0 0 0 1.414 0"/>',
  height: 24,
  width: 24
})

addIcon('tabler:alert-triangle', {
  body: '<path fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v4m-1.637-9.409L2.257 17.125a1.914 1.914 0 0 0 1.636 2.871h16.214a1.914 1.914 0 0 0 1.636-2.87L13.637 3.59a1.914 1.914 0 0 0-3.274 0M12 16h.01"/>',
  height: 24,
  width: 24
})

/**
 * Printable A4 recovery sheet for the age identity, built from the LifeForge
 * UI primitives and themed with the default theme/zinc palette.
 */
export function RecoverySheet({
  secretKey,
  fingerprint,
  createdAt,
  host,
  uiCss,
  qr
}: {
  secretKey: string
  fingerprint: string
  createdAt: Date
  host: string
  /** Compiled stylesheet from `@lifeforge/ui` (packages/ui/dist/index.css). */
  uiCss: string
  /** Inline SVG markup for the QR code encoded with the private key. */
  qr: string
}) {
  return (
    <html lang="en">
      <head>
        <meta charSet="utf-8" />
        <title>LifeForge. - age identity recovery</title>
        <link href="https://fonts.googleapis.com" rel="preconnect" />
        <link
          crossOrigin="anonymous"
          href="https://fonts.gstatic.com"
          rel="preconnect"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=DM+Sans:opsz,wght@9..40,400..700&family=JetBrains+Mono:wght@400;500&display=swap"
          rel="stylesheet"
        />
        <style>{uiCss}</style>
        <style>{PRINT_STYLES}</style>
        <style>{`
          body {
            --color-custom-50: #f2f8e9;
            --color-custom-100: #eaf4dc;
            --color-custom-200: #daecc1;
            --color-custom-300: #c8e2a2;
            --color-custom-400: #b7d882;
            --color-custom-500: #a9d066;
            --color-custom-600: #809f48;
            --color-custom-700: #58712b;
            --color-custom-800: #344610;
            --color-custom-900: #192600;
          }
        `}</style>
      </head>
      <body className="bg-zinc">
        <Box className="lf-sheet" py="lg">
          <Bordered
            as="header"
            borderColor="bg-300"
            borderSide="bottom"
            borderWidth="1px"
            mb="lg"
            pb="md"
          >
            <Logo />
            <Text
              as="h1"
              color="bg-950"
              mt="md"
              size="2xl"
              tracking="tight"
              weight="semibold"
            >
              Age identity recovery
            </Text>
            <Text as="p" color="muted">
              SOPS + age private key that decrypts env/secrets.enc.env
            </Text>
          </Bordered>

          <Flex direction="column" gap="lg">
            <PrivateKeySection
              createdAt={createdAt}
              fingerprint={fingerprint}
              host={host}
              qr={qr}
              secretKey={secretKey}
            />

            <RestoreSection />

            <Alert type="warning">
              Anyone holding this sheet can decrypt{' '}
              <Text as="code">env/secrets.enc.env</Text> and read{' '}
              <Text as="code">MASTER_KEY</Text>, which protects 2FA secrets,
              OAuth client secrets and API keys stored in the database. Keep it
              offline, never photograph it into cloud photos, and regenerate +
              shred this copy if it is ever exposed.
            </Alert>
          </Flex>
        </Box>
      </body>
    </html>
  )
}
