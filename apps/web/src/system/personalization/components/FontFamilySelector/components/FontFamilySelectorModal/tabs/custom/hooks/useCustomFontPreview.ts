import { useEffect, useRef, useState } from 'react'

import forgeAPI from '@/core/utils/forgeAPI'

import type { CustomFont } from '..'

interface LoadedPreviewFace {
  face: FontFace
  refs: number
}

const loadedPreviewFaces = new Map<string, LoadedPreviewFace>()
const pendingPreviewFaces = new Map<string, Promise<FontFace>>()

async function acquirePreviewFace(
  key: string,
  family: string,
  weight: number,
  url: string
): Promise<FontFace> {
  const existing = loadedPreviewFaces.get(key)

  if (existing) {
    existing.refs += 1

    return existing.face
  }

  let pending = pendingPreviewFaces.get(key)

  if (!pending) {
    pending = (async () => {
      const face = new FontFace(family, `url("${url}")`, {
        weight: String(weight),
        style: 'normal',
        display: 'swap'
      })

      await face.load()
      document.fonts.add(face)

      return face
    })()

    pendingPreviewFaces.set(key, pending)
    void pending
      .finally(() => {
        pendingPreviewFaces.delete(key)
      })
      .catch(() => {})
  }

  const face = await pending

  const loaded = loadedPreviewFaces.get(key)

  if (loaded) {
    loaded.refs += 1
  } else {
    loadedPreviewFaces.set(key, { face, refs: 1 })
  }

  return face
}

function releasePreviewFace(key: string) {
  const existing = loadedPreviewFaces.get(key)

  if (!existing) {
    return
  }

  existing.refs -= 1

  if (existing.refs <= 0) {
    document.fonts.delete(existing.face)
    loadedPreviewFaces.delete(key)
  }
}

function useCustomFontPreview(
  font: Pick<CustomFont, 'family' | 'weight' | 'file' | 'previewFile'>
) {
  const ref = useRef<HTMLElement>(null)
  const [isVisible, setIsVisible] = useState(false)
  const [isLoaded, setIsLoaded] = useState(false)

  const sourceKey = (font.previewFile ?? font.file)?.key ?? null

  useEffect(() => {
    const element = ref.current

    if (!element || !sourceKey) {
      setIsVisible(false)

      return
    }

    if (typeof IntersectionObserver === 'undefined') {
      setIsVisible(true)

      return
    }

    const observer = new IntersectionObserver(entries => {
      const entry = entries[0]

      if (entry) {
        setIsVisible(entry.isIntersecting)
      }
    })

    observer.observe(element)

    return () => {
      observer.disconnect()
      setIsVisible(false)
    }
  }, [sourceKey])

  useEffect(() => {
    if (!isVisible || !sourceKey) {
      setIsLoaded(false)

      return
    }

    const cacheKey = `${sourceKey}:${font.family}:${font.weight}`
    const url = forgeAPI.getMedia({ key: sourceKey })

    let cancelled = false
    let acquired = false

    acquirePreviewFace(cacheKey, font.family, font.weight, url)
      .then(() => {
        acquired = true

        if (cancelled) {
          releasePreviewFace(cacheKey)

          return
        }

        setIsLoaded(true)
      })
      .catch(() => {
        if (!cancelled) {
          setIsLoaded(false)
        }
      })

    return () => {
      cancelled = true
      setIsLoaded(false)

      if (acquired) {
        releasePreviewFace(cacheKey)
      }
    }
  }, [isVisible, sourceKey, font.family, font.weight])

  return {
    ref,
    isLoaded
  }
}

export default useCustomFontPreview
