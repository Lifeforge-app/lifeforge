import _ from 'lodash'
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState
} from 'react'
import { useLocation } from 'react-router'

export interface SectionInfo {
  id: string
  title: string
}

interface ActiveSectionContextValue {
  sections: SectionInfo[]
  activeSection: string
  handleSectionClick: (itemId: string) => void
}

const ActiveSectionContext = createContext<ActiveSectionContextValue | null>(
  null
)

export function ActiveSectionProvider({
  children
}: {
  children: React.ReactNode
}) {
  const [sections, setSections] = useState<SectionInfo[]>([])
  const [activeSection, setActiveSection] = useState<string>('')
  const location = useLocation()
  const userClickedRef = useRef(false)
  const userClickTimeoutRef = useRef<number | null>(null)

  useEffect(() => {
    if (activeSection) {
      document.querySelectorAll('li[aria-current=page]').forEach(li => {
        li.removeAttribute('aria-current')
      })

      const activeLink = document.querySelector(`li a#${activeSection}`)

      if (activeLink?.parentElement) {
        activeLink.parentElement.setAttribute('aria-current', 'page')
      }
    }
  }, [activeSection])

  useEffect(() => {
    const sectionElements = Array.from(
      document.querySelectorAll<HTMLElement>('article section')
    )

    const sectionInfos: SectionInfo[] = sectionElements
      .map(section => {
        const title = section.querySelector('h2,h6')?.textContent ?? ''

        if (!section.id && title) {
          section.id = _.kebabCase(title.replace(/\./g, ''))
        }

        return section.id ? { id: section.id, title } : null
      })
      .filter((section): section is SectionInfo => section !== null)

    setSections(sectionInfos)

    setActiveSection('')

    const sectionIntersectionRatios = new Map<string, number>()

    const observer = new IntersectionObserver(
      entries => {
        if (userClickedRef.current) return

        entries.forEach(entry => {
          sectionIntersectionRatios.set(
            entry.target.id,
            entry.intersectionRatio
          )
        })

        let highestRatio = 0
        let mostVisibleSection = ''

        sectionIntersectionRatios.forEach((ratio, id) => {
          if (ratio > highestRatio) {
            highestRatio = ratio
            mostVisibleSection = id
          }
        })

        if (mostVisibleSection && mostVisibleSection !== activeSection) {
          setActiveSection(mostVisibleSection)
        }
      },
      {
        threshold: [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1],
        rootMargin: '-10% 0px -70% 0px'
      }
    )

    sectionElements.forEach(section => {
      if (section.id) {
        observer.observe(section)
      }
    })

    const firstSection = sectionInfos[0]

    if (firstSection) {
      setActiveSection(firstSection.id)
    }

    return () => {
      document.querySelectorAll('li[aria-current=page]').forEach(li => {
        li.removeAttribute('aria-current')
      })
      observer.disconnect()

      if (userClickTimeoutRef.current) {
        window.clearTimeout(userClickTimeoutRef.current)
      }
    }
  }, [location])

  const handleSectionClick = useCallback((itemId: string) => {
    setActiveSection(itemId)

    setTimeout(() => {
      const sectionElement = document.querySelector(`section#${itemId}`)

      if (sectionElement) {
        sectionElement.scrollIntoView({ behavior: 'smooth' })
      }
    }, 0)

    userClickedRef.current = true

    if (userClickTimeoutRef.current) {
      window.clearTimeout(userClickTimeoutRef.current)
    }

    userClickTimeoutRef.current = window.setTimeout(() => {
      userClickedRef.current = false
    }, 1000)
  }, [])

  return (
    <ActiveSectionContext
      value={{ sections, activeSection, handleSectionClick }}
    >
      {children}
    </ActiveSectionContext>
  )
}

export function useActiveSection() {
  const ctx = useContext(ActiveSectionContext)

  if (!ctx) {
    throw new Error(
      'useActiveSection must be used within an ActiveSectionProvider'
    )
  }

  return ctx
}
