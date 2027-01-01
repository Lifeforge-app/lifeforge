import { forgeRouter } from '@lifeforge/server-utils'

import oauthRoutes from './routes/oauth'
import passkeyRoutes from './routes/passkey'
import passwordResetRoutes from './routes/passwordReset'
import sessionRoutes from './routes/session'
import twoFactorRoutes from './routes/twoFactor'

export default forgeRouter({
  oauth: oauthRoutes,
  passkey: passkeyRoutes,
  passwordReset: passwordResetRoutes,
  session: sessionRoutes,
  twoFactor: twoFactorRoutes
})
