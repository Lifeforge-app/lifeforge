import { useCallback, useEffect, useRef } from 'react'

export function useSearchDialog(onOpen: () => void) {
  const dialogRef = useRef<HTMLDialogElement>(null)

  const focusInput = () => dialogRef.current?.querySelector('input')?.focus()

  const open = useCallback(() => {
    const dialog = dialogRef.current

    if (!dialog || dialog.open) return

    onOpen()
    dialog.showModal()
    dialog.querySelector('input')?.focus()
  }, [onOpen])

  const close = () => dialogRef.current?.close()

  /**
   * Clicks on the backdrop land on the dialog element itself, but so do clicks
   * on its own padding — compare against the panel rect to only close outside.
   */
  const onBackdropClick = (event: React.MouseEvent<HTMLDialogElement>) => {
    const dialog = event.currentTarget

    if (event.target !== dialog) return

    const rect = dialog.getBoundingClientRect()

    if (
      event.clientX < rect.left ||
      event.clientX > rect.right ||
      event.clientY < rect.top ||
      event.clientY > rect.bottom
    ) {
      close()
    }
  }

  useEffect(() => {
    const triggers = ['search-open', 'search-open-mobile'].map(id =>
      document.getElementById(id)
    )

    const onTrigger = () => open()
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        open()
      }
    }

    triggers.forEach(trigger => trigger?.addEventListener('click', onTrigger))
    document.addEventListener('keydown', onKeyDown)

    return () => {
      triggers.forEach(trigger =>
        trigger?.removeEventListener('click', onTrigger)
      )
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [open])

  return { close, dialogRef, focusInput, onBackdropClick, open }
}
