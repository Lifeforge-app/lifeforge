import { useEffect } from 'react'
import { useLocation } from 'react-router'

function useScrollToHash() {
  const location = useLocation()

  useEffect(() => {
    const hash = location.hash

    if (hash) {
      const element = document.getElementById(hash.slice(1))

      if (element) {
        element.scrollIntoView({ behavior: 'smooth', block: 'start' })

        return
      }
    }

    // The article body is rendered inside an OverlayScrollbars viewport, which
    // is a descendant of the article rather than one of its ancestors.
    const viewport =
      document.querySelector<HTMLElement>(
        'article [data-overlayscrollbars-viewport]'
      ) ?? null

    if (viewport) {
      viewport.scrollTo({ top: 0 })
    } else {
      window.scrollTo({ top: 0 })
    }
  }, [location])
}

export default useScrollToHash
