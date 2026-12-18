import { useTranslation } from 'react-i18next'

import { OptionsColumn, Switch } from '@lifeforge/ui'

import { useUserPersonalization } from '@/core/providers/features/UserPersonalizationProvider'

function ApplyThemeToLoginSelector() {
  const { applyThemeToLogin, changeApplyThemeToLogin } =
    useUserPersonalization()

  const { t } = useTranslation('common.personalization')

  return (
    <OptionsColumn
      breakpoint={false}
      description={t('applyThemeToLoginSelector.desc')}
      icon="tabler:login"
      title={t('applyThemeToLoginSelector.title')}
    >
      <Switch value={applyThemeToLogin} onChange={changeApplyThemeToLogin} />
    </OptionsColumn>
  )
}

export default ApplyThemeToLoginSelector
