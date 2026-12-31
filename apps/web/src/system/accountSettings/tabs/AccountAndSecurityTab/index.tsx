import OAuthConfigColumn from './columns/OAuthConfigColumn'
import PasskeysColumn from './columns/PasskeysColumn'
import PasswordColumn from './columns/PasswordColumn'
import TwoFAColumn from './columns/TwoFAColumn'

function AccountAndSecurityTab() {
  return (
    <>
      <PasswordColumn />
      <PasskeysColumn />
      <OAuthConfigColumn />
      <TwoFAColumn />
    </>
  )
}

export default AccountAndSecurityTab
