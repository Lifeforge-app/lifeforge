import OAuthConfigColumn from './columns/OAuthConfigColumn'
import PasswordColumn from './columns/PasswordColumn'
import TwoFAColumn from './columns/TwoFAColumn'

function AccountAndSecurityTab() {
  return (
    <>
      <PasswordColumn />
      <OAuthConfigColumn />
      <TwoFAColumn />
    </>
  )
}

export default AccountAndSecurityTab
