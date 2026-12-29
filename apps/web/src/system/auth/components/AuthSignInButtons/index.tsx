import { memo } from 'react'

import { Box, Grid } from '@lifeforge/ui'

import OrAuthWithDivider from '../OrAuthWithDivider'
import SignInButton from './components/SignInButton'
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
  const hasAlternativeSignIn = providers.length > 0

  return (
    <Box mt="lg">
      <SignInButton loading={loading} signIn={signIn} />
      {hasAlternativeSignIn && <OrAuthWithDivider />}
      {providers.length > 0 && (
        <Grid
          gap="md"
          mb="md"
          templateCols="repeat(auto-fit, minmax(150px, 1fr))"
        >
          {providers.map(provider => (
            <SigninWithProviderButton
              key={provider}
              loading={loading}
              provider={provider}
            />
          ))}
        </Grid>
      )}
    </Box>
  )
}

export default memo(AuthSignInButton)
