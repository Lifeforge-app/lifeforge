import { forgeRouter } from '@lifeforge/server-utils'

import * as loginRoutes from './routes/login'
import * as logoutRoutes from './routes/logout'
import * as oauthAuthRoutes from './routes/oauth/authorization'
import * as oauthProviderRoutes from './routes/oauth/providers'
import * as passkeyCrudRoutes from './routes/passkey/crud'
import * as passkeyLoginRoutes from './routes/passkey/login'
import * as passkeyRegisterRoutes from './routes/passkey/register'
import * as passwordResetRoutes from './routes/passwordReset'
import * as refreshRoutes from './routes/refresh'
import * as twoFARoutes from './routes/twoFA'

export default forgeRouter({
  '2fa': twoFARoutes,
  login: loginRoutes.login,
  logout: logoutRoutes.logout,
  oauth: forgeRouter({
    ...oauthAuthRoutes,
    providers: oauthProviderRoutes
  }),
  passkey: forgeRouter({
    register: forgeRouter({
      options: passkeyRegisterRoutes.options,
      verify: passkeyRegisterRoutes.verify
    }),
    login: forgeRouter({
      available: passkeyLoginRoutes.available,
      options: passkeyLoginRoutes.options,
      verify: passkeyLoginRoutes.verify
    }),
    list: passkeyCrudRoutes.list,
    rename: passkeyCrudRoutes.rename,
    remove: passkeyCrudRoutes.remove
  }),
  passwordReset: passwordResetRoutes,
  refresh: refreshRoutes.refresh
})
