/**
 * The UI library's barrel re-exports its icon picker, which imports the full
 * iconify collections JSON without an ESM import attribute. The docs never use
 * that picker, so the module is stubbed to keep the dev server working.
 */
export const collections = {}
