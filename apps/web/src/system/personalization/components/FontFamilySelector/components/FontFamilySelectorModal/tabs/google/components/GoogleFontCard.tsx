import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useEffect } from 'react'

import { usePromiseLoading } from '@lifeforge/api'
import { Button, toast } from '@lifeforge/ui'

import forgeAPI from '@/core/utils/forgeAPI'
import {
  addFontToStylesheet,
  removeFontFromStylesheet
} from '@/system/personalization/components/FontFamilySelector/components/FontFamilySelectorModal/tabs/google/utils/stylesheet'

import type { FontFamily } from '..'
import FontCard from '../../../components/FontCard'

function GoogleFontCard({
  font,
  selectedFont,
  isPinned,
  setSelectedFont
}: {
  font: FontFamily
  selectedFont: string | null
  isPinned: boolean
  setSelectedFont: (font: string) => void
}) {
  const queryClient = useQueryClient()

  const togglePinMutation = useMutation(
    forgeAPI.fonts.pins.toggle.mutationOptions({
      onSuccess: () => {
        queryClient.invalidateQueries({
          queryKey: forgeAPI.fonts.pins.list.key
        })
      },
      onError: () => {
        toast.error('Failed to toggle font pin')
      }
    })
  )
  const [loadingPin, handleTogglePin] = usePromiseLoading(async () => {
    await togglePinMutation.mutateAsync({ family: font.family })
  })
  useEffect(() => {
    addFontToStylesheet(font)

    return () => {
      removeFontFromStylesheet(font.family)
    }
  }, [font])

  return (
    <FontCard
      asButton
      actions={
        <Button
          icon={isPinned ? 'tabler:heart-filled' : 'tabler:heart'}
          loading={loadingPin}
          variant="plain"
          onClick={e => {
            e.stopPropagation()
            handleTogglePin()
          }}
        />
      }
      meta={`${font.variants.length} variants`}
      previewStyle={{ fontFamily: font.family }}
      selected={selectedFont === font.family}
      title={font.family}
      onClick={() => setSelectedFont(font.family)}
    />
  )
}

export default GoogleFontCard
