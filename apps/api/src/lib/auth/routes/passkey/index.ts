import { forgeRouter } from '@lifeforge/server-utils'

import crudRoutes from './crud'
import loginRoutes from './login'
import registerRoutes from './register'

export default forgeRouter({
  register: registerRoutes,
  login: loginRoutes,
  ...crudRoutes
})
