import { Icon } from '@iconify/react'
import { useEffect } from 'react'
import { useLocation } from 'react-router'

import { Scrollbar } from '@lifeforge/ui'

import { BLACKLISTED_PAGES } from '../Rightbar'
import NavigationBar from './components/NavigationBar'

function Boilerplate({ children }: { children: React.ReactNode }) {
  const location = useLocation()

  useEffect(() => {
    const hash = location.hash

    if (hash) {
      const element = document.getElementById(hash.slice(1))

      if (element) {
        element.scrollIntoView({ behavior: 'smooth', block: 'start' })
      }
    } else {
      document
        .querySelector('section')
        ?.parentElement?.parentElement?.scrollTo(0, 0)
    }
  }, [location])

  return (
    <article className="relative h-full min-h-0 flex-1 p-6 !pb-0 sm:p-12 xl:ml-[18em]">
      <Scrollbar>
        <div
          className={`flex w-full min-w-0 flex-col sm:pl-8 ${BLACKLISTED_PAGES.some(page => location.pathname.startsWith(page)) ? '' : 'lg:w-[calc(100%-20em)]'}`}
        >
          {children}
          <NavigationBar />
          <hr className="border-bg-200 dark:border-bg-800 my-12 border-t-[1.5px]" />
          <div className="flex flex-col items-center justify-center gap-2 pb-6 sm:pb-12">
            <div className="text-bg-500 flex items-center gap-2">
              <Icon className="size-6" icon="tabler:creative-commons" />
              <Icon className="size-6" icon="tabler:creative-commons-by" />
              <Icon className="size-6" icon="tabler:creative-commons-nc" />
              <Icon className="size-6" icon="tabler:creative-commons-sa" />
            </div>
            <p className="text-bg-500 text-center text-sm">
              A project by{' '}
              <a
                className="text-custom-500 underline"
                href="https://thecodeblog.net"
                rel="noreferrer"
                target="_blank"
              >
                Melvin Chia
              </a>{' '}
              licensed under{' '}
              <a
                className="text-custom-500 underline"
                href="https://polyformproject.org/licenses/noncommercial/1.0.0"
                rel="noreferrer"
                target="_blank"
              >
                PolyForm Noncommercial 1.0.0
              </a>
              .
            </p>
          </div>
        </div>
      </Scrollbar>
    </article>
  )
}

export default Boilerplate
