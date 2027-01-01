import { forgeRouter } from '@lifeforge/server-utils'

import oauthRoutes from './routes/oauth'
import passkeyRoutes from './routes/passkey'
import passwordResetRoutes from './routes/passwordReset'
import sessionRoutes from './routes/session'
import stepUpRoutes from './routes/stepUp'
import twoFactorRoutes from './routes/twoFactor'

export default forgeRouter({
  oauth: oauthRoutes,
  passkey: passkeyRoutes,
  passwordReset: passwordResetRoutes,
  session: sessionRoutes,
  stepUp: stepUpRoutes,
  twoFactor: twoFactorRoutes
})
