import { ModalManager, Stack, WithQueryData } from '@lifeforge/ui'

import forgeAPI from '@/core/utils/forgeAPI'

import AuthFooter from '../components/AuthFooter'
import AuthForm from '../components/AuthForm'
import AuthHeader from '../components/AuthHeader'
import AuthSideImage from '../components/AuthSideImage'
import useOAuthCallback from '../hooks/useOAuthCallback'

function LoginPage() {
  useOAuthCallback()

  return (
    <WithQueryData contract={forgeAPI.auth.oauth.providers.listEnabled}>
      {providers => (
        <>
          <Stack
            as="section"
            overflowY="auto"
            pb="lg"
            pt="2xl"
            px={{ base: 'xl', sm: '2xl' }}
            width={{ base: '100%', lg: '50%' }}
          >
            <Stack centered height="100%">
              <AuthHeader />
              <AuthForm providers={providers.map(p => p.provider)} />
            </Stack>
            <AuthFooter />
          </Stack>
          <AuthSideImage />
          <ModalManager />
        </>
      )}
    </WithQueryData>
  )
}

export default LoginPage
