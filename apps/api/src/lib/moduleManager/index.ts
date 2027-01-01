import { forgeRouter } from '@lifeforge/server-utils'

import * as categoriesRoutes from './routes/categories'
import * as modulesRoutes from './routes/modules'
import * as toggleModuleLockRoutes from './routes/toggleModuleLock'

export default forgeRouter({
  ...modulesRoutes,
  ...toggleModuleLockRoutes,
  categories: categoriesRoutes
})
