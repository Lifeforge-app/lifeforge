import { useTranslation } from 'react-i18next'

import {
  Button,
  Flex,
  OptionsColumn,
  Text,
  WithQueryData,
  useModalStore
} from '@lifeforge/ui'

import forgeAPI from '@/core/utils/forgeAPI'
import PasskeysModal from '@/system/accountSettings/modals/PasskeysModal'

function PasskeysColumn() {
  const { open } = useModalStore()
  const { t } = useTranslation('common.account-settings')

  return (
    <OptionsColumn
      description={t('settings.desc.passkeys')}
      icon="tabler:fingerprint"
      title={t('settings.title.passkeys')}
    >
      <WithQueryData contract={forgeAPI.auth.passkey.credentials.list}>
        {passkeys => (
          <Flex
            align={{ base: 'start', md: 'center' }}
            direction={{ base: 'column', md: 'row' }}
            gap="md"
            width="100%"
          >
            <Text color="muted">
              {t('misc.passkeysCount', {
                number: passkeys.length
              })}
            </Text>
            <Button
              icon="tabler:settings"
              namespace="common.account-settings"
              variant="secondary"
              width={{ base: '100%', md: 'auto' }}
              onClick={() => open(PasskeysModal, {})}
            >
              manage
            </Button>
          </Flex>
        )}
      </WithQueryData>
    </OptionsColumn>
  )
}

export default PasskeysColumn
