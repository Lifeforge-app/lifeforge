import fs from 'node:fs'
import path from 'node:path'

export interface LocaleKeyCheckResult {
  file: string
  missingFile: boolean
  missing: string[]
  extra: string[]
}

export function flattenKeys(
  obj: Record<string, unknown>,
  prefix = ''
): string[] {
  const keys: string[] = []

  for (const [key, value] of Object.entries(obj)) {
    const fullKey = prefix ? `${prefix}.${key}` : key

    if (typeof value === 'object' && value !== null && !Array.isArray(value)) {
      keys.push(...flattenKeys(value as Record<string, unknown>, fullKey))
    } else {
      keys.push(fullKey)
    }
  }

  return keys
}

function readJSON(filePath: string): Record<string, unknown> | null {
  try {
    return JSON.parse(fs.readFileSync(filePath, 'utf-8'))
  } catch {
    return null
  }
}

/**
 * Compares a locale's translation files against the English reference locale.
 * Only translation JSON files are checked; package.json metadata is ignored.
 */
export function checkLocaleKeys(
  targetDir: string,
  referenceDir: string
): LocaleKeyCheckResult[] {
  const results: LocaleKeyCheckResult[] = []

  const referenceFiles = fs
    .readdirSync(referenceDir)
    .filter(file => file.endsWith('.json') && file !== 'package.json')
    .sort()

  for (const file of referenceFiles) {
    const targetPath = path.join(targetDir, file)

    if (!fs.existsSync(targetPath)) {
      results.push({
        file,
        missingFile: true,
        missing: [],
        extra: []
      })
      continue
    }

    const referenceData = readJSON(path.join(referenceDir, file))
    const targetData = readJSON(targetPath)

    if (!referenceData || !targetData) continue

    const referenceKeys = new Set(flattenKeys(referenceData))
    const targetKeys = new Set(flattenKeys(targetData))

    const missing = [...referenceKeys].filter(key => !targetKeys.has(key))
    const extra = [...targetKeys].filter(key => !referenceKeys.has(key))

    if (missing.length > 0 || extra.length > 0) {
      results.push({
        file,
        missingFile: false,
        missing,
        extra
      })
    }
  }

  return results
}
