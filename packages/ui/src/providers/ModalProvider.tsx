import {
  type FC,
  type ReactNode,
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState
} from 'react'

export type ModalRole = 'dialog' | 'alertdialog'

// Modal data is intentionally unconstrained: each modal component owns its own
// payload shape, and the stack must hold them side by side.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type ModalComponent<P = any> = FC<{
  data: P
  onClose: () => void
}> & {
  /**
   * ARIA role of the dialog hosting this component. Defaults to `dialog`;
   * use `alertdialog` for confirmations that interrupt the user.
   */
  modalRole?: ModalRole
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type ModalInstance<P = any> = {
  id: string
  dedupeKey?: string
  component: ModalComponent<P>
  data: P
  isClosing: boolean
}

interface ModalState {
  stack: ModalInstance[]
  open: <P>(
    component: ModalComponent<P>,
    data: P,
    dedupeKey?: string
  ) => void
  close: (id: string) => void
  remove: (id: string) => void
}

const ModalContext = createContext<ModalState | null>(null)

export function ModalProvider({ children }: { children: ReactNode }) {
  const [stack, setStack] = useState<ModalInstance[]>([])
  const idCounter = useRef(0)

  const open: ModalState['open'] = useCallback(
    (component, data, dedupeKey) => {
      const id = String(idCounter.current++)

      setStack(prev => {
        if (
          dedupeKey &&
          prev.some(
            entry => entry.dedupeKey === dedupeKey && !entry.isClosing
          )
        ) {
          return prev
        }

        return [
          ...prev,
          { id, dedupeKey, component, data, isClosing: false }
        ]
      })
    },
    []
  )

  const close: ModalState['close'] = useCallback((id: string) => {
    setStack(prev => {
      const index = prev.findIndex(entry => entry.id === id)

      if (index === -1) return prev

      const next = [...prev]
      next[index] = { ...next[index], isClosing: true }

      return next
    })
  }, [])

  const remove: ModalState['remove'] = useCallback((id: string) => {
    setStack(prev => {
      const index = prev.findIndex(entry => entry.id === id)

      if (index === -1) return prev

      const next = [...prev]
      next.splice(index, 1)

      return next
    })
  }, [])

  const value = useMemo<ModalState>(
    () => ({ stack, open, close, remove }),
    [stack, open, close, remove]
  )

  return <ModalContext value={value}>{children}</ModalContext>
}

export function useModalStore(): ModalState {
  const ctx = useContext(ModalContext)

  if (!ctx) {
    throw new Error('ModalProvider is missing in the component tree')
  }

  return ctx
}
