import { useQuery } from '@tanstack/react-query'
import { memo } from 'react'

import { Box, Button, Grid, useModalStore } from '@lifeforge/ui'

import forgeAPI from '@/core/utils/forgeAPI'
import QRLoginModal from '@/system/auth/modals/QRLoginModal'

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
  const { open } = useModalStore()

  const qrLoginSettingsQuery = useQuery(
    forgeAPI.auth.qrLogin.settings.queryOptions()
  )

  const qrLoginEnabled = qrLoginSettingsQuery.data?.enabled ?? true

  const hasAlternativeSignIn = providers.length > 0 || qrLoginEnabled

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
      {qrLoginEnabled && (
        <Button
          icon="tabler:qrcode"
          namespace="common.auth"
          variant="secondary"
          width="100%"
          onClick={() => open(QRLoginModal, {})}
        >
          qrLogin.title
        </Button>
      )}
    </Box>
  )
}

export default memo(AuthSignInButton)
