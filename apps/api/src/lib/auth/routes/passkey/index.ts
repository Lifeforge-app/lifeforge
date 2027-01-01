import { forgeRouter } from '@lifeforge/server-utils'

import credentialsRoutes from './credentials'
import loginRoutes from './login'
import registerRoutes from './register'

export default forgeRouter({
  credentials: credentialsRoutes,
  login: loginRoutes,
  register: registerRoutes
})
