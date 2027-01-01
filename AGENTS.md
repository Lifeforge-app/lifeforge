# Strict Instructions for opencode

## Golden Rules

1. **Never do anything the user didn't explicitly tell you to do.** Do not add code, remove code, refactor, restructure, create files, delete files, install packages, or run commands unless the user explicitly instructs you to.
2. **Do not make assumptions about user intent.** If the user points at something or says "this", ask what they want done before acting.
3. **Do not infer broader tasks from specific requests.** If the user asks to refactor one file, do not refactor related files. If the user asks to fix one bug, do not fix similar bugs elsewhere.
4. **Do not proactively fix issues you notice** unless asked. No style improvements, no dead code removal, no performance optimizations - unless the user asks.
5. **Do not update AGENTS.md** unless the user explicitly tells you to.
6. **If a file you previously edited has changed but not by you, treat it as a deliberate edit by the user and comply with it.** Do not second-guess or revert it - work with the current state as-is.
7. **Always re-read the file before making any changes.** Make edits based on the latest version of the file, not a stale read.
8. **Never do or think anything outside the scope of the latest instruction given by the user, unless otherwise instructed.** Do not add, remove, refactor, restructure, create, delete, or investigate anything beyond what the user's most recent message explicitly asks for, unless otherwise instructed. Do not explore or think about future steps, related files, or broader context.
9. **When refactoring with breaking changes, do not update consumer files unless explicitly told to.** Only modify the files the user directly asks you to change. Consumer-side updates are a separate task.

## Package Manager

1. **pnpm is the only allowed package manager for this project.** All project commands (install, build, lint, typecheck, dev, etc.) must be executed via `pnpm`. Never use `npx`, `bun`, `yarn`, `npm`, or any other package manager.
2. **Nothing outside pnpm may execute project tooling.** Never run binaries directly from `node_modules/.bin`, never use global CLIs for project tasks, and never use `npx`/`npm exec`/`yarn`/`bun`/`bunx` or any other runner. Every command must go through pnpm: `pnpm run <script>`, `pnpm exec <binary>`, or `pnpm dlx <package>`.

## TypeScript & Build Artifacts

1. **Never invoke `tsc` directly.** No `npx tsc`, no bare `tsc` from a package/module subdirectory, no `./node_modules/.bin/tsc`. A bare `tsc` can bypass the workspace's `noEmit`/build configuration and compile the entire reference graph, emitting `.js` / `.js.map` / `.d.ts` files next to every source file across the project. Type-check and build ONLY through the workspace scripts (`pnpm typecheck`, `pnpm build`, or a package's `typecheck` / `build` script).
2. **Never allow build output outside `dist/`.** If any command emits `.js`, `.js.map`, or `.d.ts` files next to source files, delete them immediately and verify with `git status` before continuing.

## Import Conventions

1. **The `@` alias always points to the `src` folder of the current module.** Prefer using the `@` alias when the relative path would be longer (e.g. `@/modals/...` instead of `../../../modals/...`). Use relative paths only when the import is short and co-located (e.g. `./components/ActionMenu` or `../hooks/useToggleWatched`).

## Naming Conventions

1. **True primitive constants use `UPPER_SNAKE_CASE`.** Only module-level `const` declarations holding primitive values (string, number, boolean, etc.) should use `UPPER_SNAKE_CASE` (e.g. `const MAX_VERIFICATION_ATTEMPTS = 5`, `const CACHE_KEY = 'locked-modules'`, `const IS_PRODUCTION = process.env.NODE_ENV === 'production'`).

2. **Private readonly primitive fields use `UPPER_SNAKE_CASE`.** Class fields declared as `private readonly` (including constructor parameter properties) that hold primitive values should use `UPPER_SNAKE_CASE` (e.g. `private readonly PAGE_SESSION_HEADER = 'x-page-session'`).

3. **Everything else stays camelCase or PascalCase.** Objects, arrays, schemas, caches, maps, class instances, service providers, functions, React components, hooks, and route contract builders keep their normal camelCase/PascalCase naming (e.g. `const app = express()`, `const users = pgTable(...)`, `const schema = z.object(...)`, `const list = forge`). Constants declared inside a function body may remain camelCase.

## UI Library Usage

1. **TAILWIND CSS IS STRICTLY PROHIBITED.** No Tailwind utility classes, no `@apply`, no `@reference`, no `@layer`, no `theme()` - in any file type (`.tsx`, `.css`, `.css.ts`, etc.). Every style must use UI primitives (`Box`, `Flex`, `Text`, etc.) and their props, or plain CSS custom properties. Third-party component APIs (`classNames`, `className`) that accept raw strings as a styling mechanism must use plain CSS class names or inline `style` objects - never Tailwind classes.

2. **When being asked to utilize a component in the UI library (`@lifeforge/ui` or `packages/ui`), always check its corresponding `.stories.tsx` file first for usage examples before implementing.** Do not guess the API from the component source alone.

3. **Before adding `useModuleTranslation` / `t()` for localization, check if the component already handles it internally.** Components like `Button`, `ModalHeader`, `ModuleHeader`, `ContextMenuItem` (with `label` prop), and form fields auto-resolve their text via i18n. Only use `t()` explicitly when the component does not support internal localization (e.g. `Tabs` item names, raw `Text` elements).

4. **Localization keys must not include the module prefix.** `useModuleTranslation()` already scopes keys to the module namespace - use `t('inputs.audio')`, never `t('apps.momentVault:inputs.audio')`. When adding a locale key, add it to ALL locale files (`en.json`, `ms.json`, `zh-CN.json`, `zh-TW.json`).

5. **Third-party UI dependencies are centralized in the UI library.** If a third-party component is already re-exported by `@lifeforge/ui`, import it from `@lifeforge/ui` - never from the raw package. When a new cross-cutting library is needed, re-export it from `@lifeforge/ui` (e.g. `components/feedback/index.ts`) so the dependency lives in one place.

6. **UI architecture/usage documentation lives in `packages/ui/DESIGN.md`.** That file is the single source of truth for frontend/UI rules - amend it there rather than creating separate UI docs.

## Data Fetching & API

1. **Always use contract-derived query keys.** Use `forgeAPI.<entity>.key` / `forgeAPI.<entity>.list.key` / `forgeAPI.key` for query keys and invalidation - never hardcode arrays like `['moduleName', 'entities']`. When refactoring a file, replace any hardcoded query-key arrays you touch, even if that part is otherwise out of scope.

## Context Provider Pattern

1. **When replacing prop drilling with a context provider, move all state, effects, and derived functions into the provider itself.** The provider should own `useState`, `useEffect`, `useRef`, and any `update*` functions so that child components remain stateless and only consume values via `useContext`.

   **Bad** (leaves logic in parent):

   ```tsx
   function Parent() {
     const [collapsed, setCollapsed] = useState(true)
     function updateItem(updates) { ... }
     useEffect(() => { ... }, [collapsed])
     return (
       <Ctx.Provider value={{ collapsed, setCollapsed, updateItem }}>
         <Child />
       </Ctx.Provider>
     )
   }
   ```

   **Good** (moves logic into provider):

   ```tsx
   export function ItemProvider({ children }) {
     const [collapsed, setCollapsed] = useState(true)
     function updateItem(updates) { ... }
     useEffect(() => { ... }, [collapsed])
     return (
       <Ctx value={{ collapsed, setCollapsed, updateItem }}>
         {children}
       </Ctx>
     )
   }
   ```

2. **This project uses React 19, so use `<Context>` directly as the provider element instead of `<Context.Provider>`.** React 19 supports rendering a `createContext` object directly as a provider.

## Component Separation Rules

1. **When separating a component, move any variable, hook, state, function, etc. that is only used by that component into the component's own file.** Do not leave them in the parent.

   **Examples:**

   - If a variable/state/hook/function is only used inside the extracted component, put it there instead of in the parent.

     **Bad** (leaves logic in parent):

     ```tsx
     // Parent
     const defaultCenter = { lat: 0, lng: 0 }
     return <Map defaultCenter={defaultCenter} />
     ```

     **Good** (moves logic into component):

     ```tsx
     // Map.tsx
     function Map() {
       const defaultCenter = { lat: 0, lng: 0 }
       return <div>...</div>
     }
     ```

## Git Workflow for Core Changes on `personal`

This workflow applies **only to users with maintainer access** to the repository. Other users must ignore it and follow the standard Git workflow.

**This rule is mandatory and must be enforced on every commit.** Whenever you are about to commit any change (including code, docs, or `AGENTS.md`) and the current branch is `personal`, you must use the following workflow - even if the user only says "commit", "commit and push", or "push":

1. Commit the change(s) on `personal`.
2. Cherry-pick the change commit(s) onto `main`.
3. Push `main` to `upstream/main`.
4. Rebase `personal` onto the updated `main` (the cherry-picked commits are dropped as already applied; keep any personal-specific commits).
5. Force-push `personal` to `origin/personal` using `--force-with-lease`.

Never push a commit directly to `origin/personal` when the current branch is `personal` and the change belongs in `main`. Before running any `git commit` or `git push`, check the current branch and apply this workflow if it is `personal`.

If the current branch is already `main`, no sync workflow is needed - just commit and push to `upstream/main`.
