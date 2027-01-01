import { forgeRouter } from '@lifeforge/server-utils'

import authorizationRoutes from './authorization'
import providerRoutes from './providers'

export default forgeRouter({
  ...authorizationRoutes,
  providers: providerRoutes
})
