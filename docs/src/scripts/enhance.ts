/* ---------------------------------- Theme --------------------------------- */

const root = document.documentElement
const THEME_KEY = 'theme'

function applyStoredTheme() {
  const stored = localStorage.getItem(THEME_KEY) || 'system'
  const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches

  root.classList.toggle(
    'dark',
    stored === 'dark' || (stored === 'system' && prefersDark)
  )
}

function setupThemeToggle() {
  const toggle = document.getElementById('theme-toggle')

  toggle?.addEventListener('click', () => {
    const next = root.classList.contains('dark') ? 'light' : 'dark'

    localStorage.setItem(THEME_KEY, next)
    applyStoredTheme()
  })
}

/* --------------------------------- Sidebar -------------------------------- */

function setupSidebar() {
  const sidebar = document.getElementById('sidebar')
  const backdrop = document.getElementById('sidebar-backdrop')
  const toggle = document.getElementById('sidebar-toggle')

  const close = () => {
    sidebar?.classList.remove('open')
    backdrop?.classList.remove('visible')
  }

  toggle?.addEventListener('click', () => {
    sidebar?.classList.toggle('open')
    backdrop?.classList.toggle('visible')
  })

  backdrop?.addEventListener('click', close)

  sidebar?.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', close)
  })
}

/* ---------------------------------- Code ---------------------------------- */

const CODE_ICON =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m7 8-4 4 4 4m10-8 4 4-4 4m-3.5-12-3 16"/></svg>'
const COPY_ICON =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="14" height="14" x="8" y="8" rx="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/></svg>'
const CHECK_ICON =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12 5 5 9-9"/></svg>'

const MERMAID_LANGUAGES = new Set(['mermaid'])

function getLanguage(pre: HTMLPreElement): string {
  const code = pre.querySelector('code')
  const match = code?.className.match(/language-([\w-]+)/)

  return match?.[1] ?? pre.dataset.language ?? 'text'
}

async function renderMermaid(pre: HTMLPreElement) {
  const code = pre.querySelector('code')
  const chart = code?.textContent ?? ''
  const container = document.createElement('div')

  container.className = 'mermaid-chart'

  const { default: mermaid } = await import('mermaid')

  mermaid.initialize({
    startOnLoad: false,
    theme: 'dark',
    themeVariables: {
      primaryColor: '#3b82f6',
      primaryTextColor: '#fff',
      primaryBorderColor: '#1e40af',
      lineColor: '#64748b',
      secondaryColor: '#1e293b',
      tertiaryColor: '#0f172a'
    }
  })

  try {
    const id = `mermaid-${Math.random().toString(36).slice(2)}`
    const { svg } = await mermaid.render(id, chart)

    container.innerHTML = svg
    pre.replaceWith(container)
  } catch {
    container.classList.add('mermaid-error')
    container.textContent = 'Failed to render diagram'
    pre.replaceWith(container)
  }
}

function enhanceCodeBlocks() {
  document.querySelectorAll<HTMLPreElement>('article pre').forEach(pre => {
    if (pre.closest('.code-block-shell')) return

    const language = getLanguage(pre)

    if (MERMAID_LANGUAGES.has(language)) {
      void renderMermaid(pre)

      return
    }

    const shell = document.createElement('div')

    shell.className = 'code-block-shell'

    const header = document.createElement('div')

    header.className = 'code-block-header'
    header.style.cssText =
      'display:flex;align-items:center;justify-content:space-between;padding:0.5rem 1rem;border-bottom:1.5px solid var(--code-border)'
    header.innerHTML = `<span style="display:inline-flex;align-items:center;gap:0.5rem;color:var(--code-muted);font-family:'JetBrains Mono',monospace;font-size:1rem">${CODE_ICON}${language}</span>`

    const copyButton = document.createElement('button')

    copyButton.className = 'code-copy'
    copyButton.type = 'button'
    copyButton.style.cssText =
      "display:inline-flex;align-items:center;gap:0.4rem;border:none;background:transparent;color:var(--code-muted);cursor:pointer;font-family:'JetBrains Mono',monospace;font-size:0.875rem;padding:0.4rem 0.6rem;border-radius:var(--radius-sm)"
    copyButton.innerHTML = `${COPY_ICON}<span>Copy</span>`

    copyButton.addEventListener('click', async () => {
      const text = pre.querySelector('code')?.textContent ?? ''

      try {
        await navigator.clipboard.writeText(text)
        copyButton.innerHTML = `${CHECK_ICON}<span>Copied!</span>`
        window.setTimeout(() => {
          copyButton.innerHTML = `${COPY_ICON}<span>Copy</span>`
        }, 2000)
      } catch {
        copyButton.innerHTML = `<span>Failed</span>`
      }
    })

    header.append(copyButton)
    pre.before(shell)
    shell.append(header, pre)
  })
}

/* --------------------------------- Images --------------------------------- */

function setupImageZoom() {
  const dialog = document.getElementById(
    'image-dialog'
  ) as HTMLDialogElement | null
  const image = document.getElementById(
    'image-dialog-img'
  ) as HTMLImageElement | null

  if (!dialog || !image) return

  dialog.querySelector('.image-dialog-close')?.addEventListener('click', () => {
    dialog.close()
  })

  dialog.addEventListener('click', event => {
    if (event.target === dialog) dialog.close()
  })

  document.querySelectorAll<HTMLImageElement>('article img').forEach(img => {
    img.classList.add('zoomable')
    img.addEventListener('click', () => {
      image.src = img.currentSrc || img.src
      image.alt = img.alt
      dialog.showModal()
    })
  })
}

/* -------------------------------- Scrollspy ------------------------------- */

function setupScrollSpy() {
  const links = Array.from(
    document.querySelectorAll<HTMLAnchorElement>('.rightbar-link')
  )

  const sections = links
    .map(link => document.getElementById(link.hash.slice(1)))
    .filter((section): section is HTMLElement => section !== null)

  if (!sections.length) return

  const setActive = (id: string) => {
    links.forEach(link => {
      link.classList.toggle('active', link.hash === `#${id}`)
    })
  }

  const ratios = new Map<string, number>()

  const observer = new IntersectionObserver(
    entries => {
      entries.forEach(entry => {
        ratios.set(entry.target.id, entry.intersectionRatio)
      })

      let highest = 0
      let visible = ''

      ratios.forEach((ratio, id) => {
        if (ratio > highest) {
          highest = ratio
          visible = id
        }
      })

      if (visible) setActive(visible)
    },
    {
      threshold: [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1],
      rootMargin: '-10% 0px -70% 0px'
    }
  )

  sections.forEach(section => observer.observe(section))
  setActive(sections[0].id)
}

function init() {
  setupThemeToggle()
  setupSidebar()
  enhanceCodeBlocks()
  setupImageZoom()
  setupScrollSpy()
}

document.addEventListener('astro:after-swap', () => {
  // The swapped document replaces the <html> attributes, so the class added
  // at runtime has to be restored before the new page paints.
  applyStoredTheme()
  document.querySelector('main')?.scrollTo({ top: 0 })
})

document.addEventListener('astro:page-load', init)
