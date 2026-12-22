import { useTranslation } from 'react-i18next'

import { LifeForgeLogo, Text } from '@lifeforge/ui'

function AuthHeader() {
  const { t } = useTranslation('common.auth')

  return (
    <>
      <LifeForgeLogo mb="lg" />
      <Text
        align="center"
        as="h2"
        size={{ base: '4xl', sm: '5xl' }}
        tracking="wide"
        weight="semibold"
      >
        {t('header')}
      </Text>
      <Text
        align="center"
        as="p"
        color="muted"
        mt={{ base: 'sm', sm: 'md' }}
        size={{ base: 'base', sm: 'xl' }}
      >
        {t('desc')}
      </Text>
    </>
  )
}

export default AuthHeader
