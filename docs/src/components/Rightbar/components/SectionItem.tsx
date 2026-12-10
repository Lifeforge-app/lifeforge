import { Text, Transition } from '@lifeforge/ui'

import { sectionLink } from '../Rightbar.css'
import {
  type SectionInfo,
  useActiveSection
} from '../contexts/ActiveSectionProvider'

function SectionItem({ section }: { section: SectionInfo }) {
  const { activeSection, handleSectionClick } = useActiveSection()

  return (
    <Transition>
      <Text
        aria-current={activeSection === section.id ? 'page' : undefined}
        as="a"
        className={sectionLink}
        color={{
          base: 'bg-600',
          dark: 'bg-400',
          hover: 'bg-800',
          darkHover: 'bg-100'
        }}
        display="block"
        href={`#${section.id}`}
        id={section.id}
        position="relative"
        px="md"
        py="sm"
        onClick={e => {
          e.preventDefault()
          handleSectionClick(section.id)
        }}
      >
        {section.title}
      </Text>
    </Transition>
  )
}

export default SectionItem
