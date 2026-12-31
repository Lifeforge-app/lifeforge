import { browserSupportsWebAuthn } from '@simplewebauthn/browser'
import { useQuery } from '@tanstack/react-query'
import { memo } from 'react'

import { Box, Grid, Stack } from '@lifeforge/ui'

import forgeAPI from '@/core/utils/forgeAPI'

import OrAuthWithDivider from '../OrAuthWithDivider'
import SignInButton from './components/SignInButton'
import SignInWithPasskeyButton from './components/SignInWithPasskeyButton'
import SigninWithProviderButton from './components/SigninWithProviderButton'

function AuthSignInButton({
  loading,
  signIn,
  providers
}: {
  loading: boolean
  signIn: () => void
  providers: string[]
}) {
  const { data: hasPasskeys = false } = useQuery(
    forgeAPI.auth.passkey.login.available.queryOptions({ staleTime: 0 })
  )

  const supportsPasskeys = browserSupportsWebAuthn() && hasPasskeys
  const hasAlternativeSignIn = providers.length > 0 || supportsPasskeys

  return (
    <Box mt="lg">
      <SignInButton loading={loading} signIn={signIn} />
      {hasAlternativeSignIn && <OrAuthWithDivider />}
      <Stack gap="md" mb="md">
        {supportsPasskeys && <SignInWithPasskeyButton loading={loading} />}
        {providers.length > 0 && (
          <Grid gap="md" templateCols="repeat(auto-fit, minmax(150px, 1fr))">
            {providers.map(provider => (
              <SigninWithProviderButton
                key={provider}
                loading={loading}
                provider={provider}
              />
            ))}
          </Grid>
        )}
      </Stack>
    </Box>
  )
}

export default memo(AuthSignInButton)
