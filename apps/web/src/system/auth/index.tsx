import { WithQueryData } from '@lifeforge/ui'

import forgeAPI from '@/core/utils/forgeAPI'

import LoginThemeGate from './components/LoginThemeGate'
import LoginPage from './pages/LoginPage'
import UserCreationPage from './pages/UserCreationPage'

function Auth() {
  return (
    <WithQueryData contract={forgeAPI.user.exists}>
      {exists =>
        exists ? (
          <LoginThemeGate>
            <LoginPage />
          </LoginThemeGate>
        ) : (
          <UserCreationPage />
        )
      }
    </WithQueryData>
  )
}

export default Auth
