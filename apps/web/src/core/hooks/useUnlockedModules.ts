import { moduleUnlockStore } from '@lifeforge/api'
import { useEffect, useState } from 'react'

export function useUnlockedModules() {
  const [modules, setModules] = useState<Set<string>>(() =>
    moduleUnlockStore.getUnlockedModules()
  )

  useEffect(
    () =>
      moduleUnlockStore.subscribe(nextModules => setModules(nextModules)),
    []
  )

  return modules
}
