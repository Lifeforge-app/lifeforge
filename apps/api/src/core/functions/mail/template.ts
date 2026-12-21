interface EmailTemplateOptions {
  title: string
  previewText?: string
  content: string
  text?: string
  action?: {
    label: string
    url: string
  }
}

interface RenderedEmail {
  subject: string
  html: string
  text: string
}

const ACCENT = '#cddc39'
const ACCENT_TEXT = '#111827'
const PAGE_BG = '#09090b'
const CARD_BG = '#18181b'
const TEXT = '#f4f4f5'
const MUTED = '#a1a1aa'
const SUBTLE = '#71717a'
const BORDER = '#3f3f46'
const FONT_STACK =
  "'Onest', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif"

const FOOTER_TEXT =
  "This email was sent from your LifeForge instance. If you didn't request it, you can safely ignore it."

export const LIFEFORGE_LOGO_CID = 'lifeforge-logo'

export const LIFEFORGE_LOGO_BASE64 =
  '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'

export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

function stripHtml(html: string): string {
  return html
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/p>/gi, '\n\n')
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .trim()
}

export function renderEmailTemplate({
  title,
  previewText,
  content,
  text,
  action
}: EmailTemplateOptions): RenderedEmail {
  const safeTitle = escapeHtml(title)
  const safePreview = escapeHtml(previewText ?? title)
  const safeAction = action
    ? {
        label: escapeHtml(action.label),
        url: /^https?:\/\//i.test(action.url) ? escapeHtml(action.url) : ''
      }
    : null

  const ctaHtml =
    safeAction && safeAction.url
      ? `
                <table role="presentation" cellpadding="0" cellspacing="0" border="0" align="center" style="margin:28px auto 0;">
                  <tr>
                    <td align="center" bgcolor="${ACCENT}" style="border-radius:10px;">
                      <a href="${safeAction.url}" target="_blank" rel="noopener noreferrer" style="display:inline-block;padding:13px 26px;font-family:${FONT_STACK};font-size:15px;font-weight:600;color:${ACCENT_TEXT};text-decoration:none;border-radius:10px;">${safeAction.label}</a>
                    </td>
                  </tr>
                </table>`
      : ''

  const html = `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="color-scheme" content="dark">
    <meta name="supported-color-schemes" content="dark">
    <title>${safeTitle}</title>
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Onest:wght@400;500;600;700&display=swap" rel="stylesheet">
    <style>
      @import url('https://fonts.googleapis.com/css2?family=Onest:wght@400;500;600;700&display=swap');
      @media (max-width: 600px) {
        .email-card { width: 100% !important; }
        .email-pad { padding-left: 22px !important; padding-right: 22px !important; }
        .email-title { font-size: 25px !important; }
      }
    </style>
  </head>
  <body style="margin:0;padding:0;background-color:${PAGE_BG};color:${TEXT};font-family:${FONT_STACK};-webkit-text-size-adjust:100%;">
    <div style="display:none;font-size:1px;color:${CARD_BG};line-height:1px;max-height:0;max-width:0;opacity:0;overflow:hidden;">${safePreview}</div>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:${PAGE_BG};">
      <tr>
        <td align="center" style="padding:40px 16px;">
          <table role="presentation" class="email-card" width="600" cellpadding="0" cellspacing="0" border="0" style="width:100%;max-width:600px;background-color:${CARD_BG};border-radius:14px;border:1px solid ${BORDER};border-collapse:separate;overflow:hidden;">
            <tr>
              <td style="height:6px;background-color:${ACCENT};background-image:linear-gradient(90deg,${ACCENT},#d8e45c);border-radius:14px 14px 0 0;font-size:0;line-height:0;">&nbsp;</td>
            </tr>
            <tr>
              <td class="email-pad" style="padding:0 34px;">
                <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-top:28px;">
                  <tr>
                    <td width="26" valign="middle" style="line-height:0;">
                      <img src="cid:${LIFEFORGE_LOGO_CID}" width="26" height="26" alt="LifeForge" style="display:block;width:26px;height:26px;border:0;outline:none;text-decoration:none;">
                    </td>
                    <td valign="middle" style="padding-left:10px;font-family:${FONT_STACK};font-size:18px;font-weight:600;letter-spacing:-0.01em;color:${TEXT};">LifeForge<span style="color:#9cc05e;">.</span></td>
                  </tr>
                </table>

                <h1 class="email-title" style="margin:32px 0 12px;font-family:${FONT_STACK};font-size:28px;line-height:1.2;font-weight:700;letter-spacing:-0.02em;color:${TEXT};">${safeTitle}</h1>
                <div style="margin:0;font-family:${FONT_STACK};font-size:16px;line-height:1.65;color:${MUTED};">${content}</div>${ctaHtml}

                <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-top:32px;border-top:1px solid ${BORDER};">
                  <tr>
                    <td style="padding:20px 0 28px;">
                      <p style="margin:0;font-family:${FONT_STACK};font-size:13px;line-height:1.6;color:${SUBTLE};">${FOOTER_TEXT}</p>
                    </td>
                  </tr>
                </table>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`

  const textContent = text ?? stripHtml(content)
  const textLines = [
    title,
    '',
    textContent,
    ...(safeAction && safeAction.url
      ? ['', `${action!.label}: ${action!.url}`]
      : []),
    '',
    FOOTER_TEXT
  ]

  return {
    subject: title,
    html,
    text: textLines.join('\n')
  }
}
