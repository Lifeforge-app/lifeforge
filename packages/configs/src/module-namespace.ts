const MODULE_NAMESPACE_PATTERN = /^[a-z0-9][a-z0-9_]*$/
const MAX_MODULE_NAMESPACE_LENGTH = 64

function toSnakeCase(value: string): string {
  return value
    .replace(/([a-z0-9])([A-Z])/g, '$1_$2')
    .replace(/([A-Z]+)([A-Z][a-z])/g, '$1_$2')
    .replace(/[^A-Za-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .toLowerCase()
}

/**
 * Derives a module's URL-safe namespace from its official package/module id:
 * - `@lifeforge/lifeforge--calendar` → `calendar`
 * - `@lifeforge/lifeforge--books-library` → `books_library`
 * - `@melvinchia3636/lifeforge--invoice-maker` → `melvinchia3636___invoice_maker`
 */
export function deriveModuleNamespace(moduleId: string): string {
  const scopedName = moduleId.includes('/')
    ? moduleId.slice(moduleId.lastIndexOf('/') + 1)
    : moduleId

  const separator = scopedName.indexOf('--')
  const author = separator === -1 ? '' : scopedName.slice(0, separator)
  const moduleName = toSnakeCase(
    separator === -1 ? scopedName : scopedName.slice(separator + 2)
  )

  if (!author || author === 'lifeforge') {
    return moduleName
  }

  return `${author}___${moduleName}`
}

export function isValidModuleNamespace(namespace: string): boolean {
  return (
    namespace.length > 0 &&
    namespace.length <= MAX_MODULE_NAMESPACE_LENGTH &&
    MODULE_NAMESPACE_PATTERN.test(namespace)
  )
}

export function assertValidModuleNamespace(
  namespace: string,
  moduleName: string
): void {
  if (!isValidModuleNamespace(namespace)) {
    throw new Error(
      `Invalid module namespace "${namespace}" derived from "${moduleName}". ` +
        `Namespaces must match ${MODULE_NAMESPACE_PATTERN} and be at most ` +
        `${MAX_MODULE_NAMESPACE_LENGTH} characters.`
    )
  }
}

export function toRemoteName(namespace: string): string {
  return `m_${namespace}`
}
