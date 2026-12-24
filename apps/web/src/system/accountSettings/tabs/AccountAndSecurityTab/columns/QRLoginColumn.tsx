import { useQuery } from '@tanstack/react-query'
import { useCallback } from 'react'
import { useTranslation } from 'react-i18next'

import {
  Button,
  OptionsColumn,
  QRCodeScanner,
  toast,
  useModalStore
} from '@lifeforge/ui'

import forgeAPI from '@/core/utils/forgeAPI'

import QRLoginApprovalModal from '../../../modals/QRLoginScannerModal'

function QRLoginColumn() {
  const { open } = useModalStore()
  const { t } = useTranslation('common.auth')
  const settingsQuery = useQuery(forgeAPI.auth.qrLogin.settings.queryOptions())

  const handleOpenScanner = useCallback(() => {
    open(QRCodeScanner, {
      beepVolume: 0.5,
      onScanned: (scannedData: string) => {
        // Validate that this is a LifeForge QR login code
        try {
          const parsed = JSON.parse(scannedData)

          if (parsed.type !== 'lifeforge-qr-login') {
            toast.error(t('qrLogin.invalidQR'))

            return
          }

          open(QRLoginApprovalModal, { scannedData })
        } catch {
          toast.error(t('qrLogin.invalidQR'))
        }
      }
    })
  }, [open, t])

  if (settingsQuery.data?.enabled === false) {
    return null
  }

  return (
    <OptionsColumn
      description={t('qrLogin.description')}
      icon="tabler:qrcode"
      title={t('qrLogin.scanQRCode')}
    >
      <Button
        icon="tabler:scan"
        namespace="common.auth"
        variant="secondary"
        width="100%"
        onClick={handleOpenScanner}
      >
        qrLogin.title
      </Button>
    </OptionsColumn>
  )
}

export default QRLoginColumn
