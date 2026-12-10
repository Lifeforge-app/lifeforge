import OAuthConfigColumn from './columns/OAuthConfigColumn'
import PasswordColumn from './columns/PasswordColumn'
import QRLoginColumn from './columns/QRLoginColumn'
import ScanToLoginColumn from './columns/ScanToLoginColumn'
import TwoFAColumn from './columns/TwoFAColumn'

function AccountAndSecurityTab() {
  return (
    <>
      <PasswordColumn />
      <OAuthConfigColumn />
      <ScanToLoginColumn />
      <TwoFAColumn />
      <QRLoginColumn />
    </>
  )
}

export default AccountAndSecurityTab
