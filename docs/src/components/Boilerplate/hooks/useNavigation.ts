import { useMemo } from 'react'
import { useLocation } from 'react-router'

import ROUTES from '../../../Router'

export interface NavTarget {
  group: string
  section: string
  title: string
}

function useNavigation() {
  const location = useLocation()

  const pages = useMemo<NavTarget[]>(
    () =>
      ROUTES.flatMap(group =>
        group.children.map(child => ({
          group: group.path.slice(1),
          section: child.path,
          title: child.title
        }))
      ),
    []
  )

  const currentIndex = useMemo(() => {
    const [, group, section] = location.pathname.split('/')

    return pages.findIndex(
      page => page.group === group && page.section === section
    )
  }, [location.pathname, pages])

  const lastSection =
    currentIndex > 0 ? (pages[currentIndex - 1] ?? null) : null

  const nextSection =
    currentIndex >= 0 && currentIndex < pages.length - 1
      ? (pages[currentIndex + 1] ?? null)
      : null

  return { nextSection, lastSection }
}

export default useNavigation
