import { useCallback, useRef } from 'react'

export function useTid() {
  const tid = useRef('')

  const setTid = useCallback((value: string) => {
    tid.current = value
  }, [])

  return { tid, setTid }
}
