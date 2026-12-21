import { WithQueryData } from '@lifeforge/ui'

import forgeAPI from '@/core/utils/forgeAPI'

import SMTPConfigurationForm from './components/SMTPConfigurationForm'

function SMTPConfigurationTab() {
  return (
    <WithQueryData contract={forgeAPI.user.settings.getSmtp}>
      {config => <SMTPConfigurationForm config={config} />}
    </WithQueryData>
  )
}

export default SMTPConfigurationTab
