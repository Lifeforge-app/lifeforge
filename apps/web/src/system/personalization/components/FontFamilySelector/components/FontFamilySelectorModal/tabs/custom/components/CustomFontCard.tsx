import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'

import {
  ConfirmationModal,
  ContextMenu,
  ContextMenuItem,
  toast,
  useModalStore,
  usePersonalization
} from '@lifeforge/ui'

import forgeAPI from '@/core/utils/forgeAPI'

import type { CustomFont } from '..'
import FontCard from '../../../components/FontCard'
import { useFontFamilySelector } from '../../../contexts/FontFamilySelectorContext'
import useCustomFontPreview from '../hooks/useCustomFontPreview'
import CustomFontUploadModal from './CustomFontUploadModal'

function CustomFontCard({ font }: { font: CustomFont }) {
  const { t } = useTranslation('common.personalization')
  const queryClient = useQueryClient()
  const { open } = useModalStore()
  const { fontFamily } = usePersonalization()
  const { selectedFont, setSelectedFont } = useFontFamilySelector()

  const isSelected = selectedFont?.replace(/^custom:/, '') === font.id
  const { ref: previewRef, isLoaded: isPreviewLoaded } =
    useCustomFontPreview(font)
  const previewTextStyle = isPreviewLoaded
    ? {
        fontFamily: `"${font.family}", sans-serif`,
        fontWeight: font.weight
      }
    : undefined

  const deleteMutation = useMutation(
    forgeAPI.fonts.custom.remove
      .input({
        id: font.id
      })
      .mutationOptions({
        onSuccess: () => {
          queryClient.invalidateQueries({
            queryKey: forgeAPI.fonts.custom.list.key
          })
          toast.success('Custom font deleted successfully!')
        },
        onError: () => {
          toast.error('Failed to delete custom font')
        }
      })
  )

  const handleDeleteClick = (font: CustomFont) => {
    open(ConfirmationModal, {
      title: t('fontFamily.customFonts.delete.title'),
      description: t('fontFamily.customFonts.delete.description'),
      confirmationButton: 'delete',
      onConfirm: async () => {
        await deleteMutation.mutateAsync(undefined)

        if (selectedFont === `custom:${font.id}`) {
          setSelectedFont(null)
        }
      }
    })
  }

  return (
    <FontCard
      ref={previewRef}
      actions={
        <ContextMenu>
          <ContextMenuItem
            icon="tabler:pencil"
            label="Edit"
            onClick={() => {
              open(CustomFontUploadModal, {
                openType: 'edit',
                initialData: font
              })
            }}
          />
          <ContextMenuItem
            dangerous
            disabled={fontFamily === `custom:${font.id}`}
            icon="tabler:trash"
            label="Delete"
            onClick={() => handleDeleteClick(font)}
          />
        </ContextMenu>
      }
      meta={`Weight ${font.weight}`}
      previewStyle={previewTextStyle}
      selected={isSelected}
      title={font.displayName}
      onClick={() => setSelectedFont(`custom:${font.id}`)}
      onKeyDown={e => {
        if (e.key === 'Enter' || e.key === ' ') {
          setSelectedFont(
            selectedFont === `custom:${font.id}` ? null : `custom:${font.id}`
          )
        }
      }}
    />
  )
}

export default CustomFontCard
