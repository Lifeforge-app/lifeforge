type UnlockListener = (modules: Set<string>) => void

export class ModuleUnlockStore {
  private unlockedModules = new Set<string>()

  private readonly listeners = new Set<UnlockListener>()

  private notify(): void {
    for (const listener of this.listeners) {
      listener(new Set(this.unlockedModules))
    }
  }

  getUnlockedModules(): Set<string> {
    return new Set(this.unlockedModules)
  }

  unlock(namespace: string): void {
    if (this.unlockedModules.has(namespace)) return

    this.unlockedModules.add(namespace)
    this.notify()
  }

  lock(namespace: string): void {
    if (!this.unlockedModules.has(namespace)) return

    this.unlockedModules.delete(namespace)
    this.notify()
  }

  clearAll(): void {
    if (this.unlockedModules.size === 0) return

    this.unlockedModules.clear()
    this.notify()
  }

  subscribe(listener: UnlockListener): () => void {
    this.listeners.add(listener)
    listener(new Set(this.unlockedModules))

    return () => {
      this.listeners.delete(listener)
    }
  }
}

export const moduleUnlockStore = new ModuleUnlockStore()
