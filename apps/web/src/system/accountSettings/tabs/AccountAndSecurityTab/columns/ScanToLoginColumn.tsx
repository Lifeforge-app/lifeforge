import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'

import { Flex, OptionsColumn, Switch, Text } from '@lifeforge/ui'

import forgeAPI from '@/core/utils/forgeAPI'

function ScanToLoginColumn() {
  const { t } = useTranslation('common.account-settings')
  const queryClient = useQueryClient()
  const settingsQuery = useQuery(forgeAPI.auth.qrLogin.settings.queryOptions())

  const updateMutation = useMutation(
    forgeAPI.auth.qrLogin.updateSettings.mutationOptions({
      onSuccess: () => {
        queryClient.invalidateQueries({
          queryKey: forgeAPI.auth.qrLogin.settings.key
        })
      }
    })
  )

  const enabled = settingsQuery.data?.enabled ?? true

  return (
    <OptionsColumn
      description={t('settings.desc.scanToLogin')}
      icon="tabler:qrcode"
      title={t('settings.title.scanToLogin')}
    >
      <Flex align="center" gap="md" justify="between" width="100%">
        <Text color="muted">
          {t(enabled ? 'misc.enabled' : 'misc.disabled')}
        </Text>
        <Switch
          value={enabled}
          onChange={value => updateMutation.mutate({ enabled: value })}
        />
      </Flex>
    </OptionsColumn>
  )
}

export default ScanToLoginColumn
