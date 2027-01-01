import dayjs from 'dayjs'
import { useTranslation } from 'react-i18next'

import type { InferOutput } from '@lifeforge/api'
import {
  Card,
  ContextMenu,
  ContextMenuItem,
  Flex,
  Icon,
  Stack,
  Text,
  colorWithOpacity,
  surface,
  useModalStore,
  usePersonalization
} from '@lifeforge/ui'

import forgeAPI from '@/core/utils/forgeAPI'

import DeletePasskeyModal from '../../DeletePasskeyModal'
import RenamePasskeyModal from '../../RenamePasskeyModal'

function PasskeyItem({
  passkey
}: {
  passkey: InferOutput<typeof forgeAPI.auth.passkey.credentials.list>[number]
}) {
  const { language } = usePersonalization()
  const { t } = useTranslation('common.account-settings')
  const { open } = useModalStore()

  return (
    <Card
      align="center"
      bg={surface.light}
      direction="row"
      gap="2xl"
      justify="between"
    >
      <Flex align="center" gap="md">
        <Flex
          centered
          bg={colorWithOpacity('bg-500', '10%')}
          flexShrink="0"
          height="3em"
          r="md"
          width="3em"
        >
          <Icon color="muted" icon="tabler:fingerprint" size="1.5em" />
        </Flex>
        <Stack>
          <Text size="lg" weight="medium">
            {passkey.name}
          </Text>
          <Text color="muted" size="sm">
            {t(
              passkey.backedUp
                ? 'misc.passkeys.backedUp'
                : 'misc.passkeys.deviceBound'
            )}
            {' · '}
            {passkey.lastUsedAt
              ? t('misc.passkeys.lastUsedAt', {
                  date: dayjs(passkey.lastUsedAt)
                    .locale(language)
                    .format('MMM DD, YYYY, HH:mm')
                })
              : t('misc.passkeys.neverUsed')}
          </Text>
        </Stack>
      </Flex>
      <ContextMenu>
        <ContextMenuItem
          icon="tabler:pencil"
          label="Edit"
          onClick={() => open(RenamePasskeyModal, { passkey })}
        />
        <ContextMenuItem
          dangerous
          icon="tabler:trash"
          label="Delete"
          onClick={() => open(DeletePasskeyModal, { passkey })}
        />
      </ContextMenu>
    </Card>
  )
}

export default PasskeyItem
