import { browserSupportsWebAuthn } from '@simplewebauthn/browser'
import { useTranslation } from 'react-i18next'

import {
  Button,
  EmptyStateScreen,
  ModalHeader,
  Stack,
  Text,
  WithQueryData,
  useModalStore
} from '@lifeforge/ui'

import forgeAPI from '@/core/utils/forgeAPI'

import AddPasskeyModal from '../AddPasskeyModal'
import PasskeyItem from './components/PasskeyItem'

function PasskeysModal({ onClose }: { onClose: () => void }) {
  const { t } = useTranslation('common.account-settings')
  const { open } = useModalStore()

  return (
    <Stack minWidth="40vw">
      <ModalHeader
        icon="tabler:fingerprint"
        namespace="common.account-settings"
        title="passkeys"
        onClose={onClose}
      />
      <WithQueryData contract={forgeAPI.auth.passkey.credentials.list}>
        {passkeys => (
          <Stack gap="md">
            {passkeys.length === 0 ? (
              <EmptyStateScreen
                smaller
                icon="tabler:fingerprint-off"
                message={{ title: t('modals.passkeys.empty') }}
                py="lg"
              />
            ) : (
              passkeys.map(passkey => (
                <PasskeyItem key={passkey.id} passkey={passkey} />
              ))
            )}
            {browserSupportsWebAuthn() ? (
              <Button
                icon="tabler:plus"
                namespace="common.account-settings"
                variant="secondary"
                width="100%"
                onClick={() => open(AddPasskeyModal, {})}
              >
                addPasskey
              </Button>
            ) : (
              <Text color="muted">{t('modals.passkeys.unsupported')}</Text>
            )}
          </Stack>
        )}
      </WithQueryData>
    </Stack>
  )
}

export default PasskeysModal
