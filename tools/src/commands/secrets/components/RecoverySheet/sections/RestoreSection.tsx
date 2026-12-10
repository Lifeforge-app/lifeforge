import { marked } from 'marked'

import { Prose } from '@lifeforge/ui'

import Section from '../components/Section'

const RESTORE_MARKDOWN = `1. Install the tooling: \`brew install sops age\`

2. Create the identity file and paste the key above into it:

    \`\`\`bash
    mkdir -p ~/.config/sops/age && chmod 700 ~/.config/sops/age
    printf '%s\\n' 'AGE-SECRET-KEY-...' > ~/.config/sops/age/keys.txt
    chmod 600 ~/.config/sops/age/keys.txt
    \`\`\`

3. Verify the key matches this sheet - the SHA-256 prefix must equal the fingerprint, without dashes:

    \`\`\`bash
    grep -o 'AGE-SECRET-KEY-[A-Z0-9-]*' ~/.config/sops/age/keys.txt \\
      | tr -d '\\n' | shasum -a 256 | cut -c1-16
    \`\`\`

4. Clone the repo, then hydrate and check the environment:

    \`\`\`bash
    pnpm forge secrets hydrate
    pnpm forge secrets check
    \`\`\`

5. Restore the database dump, then confirm the app boots against it.`

function RestoreSection() {
  return (
    <Section title="Restore on a new machine">
      <Prose
        className="lf-prose"
        dangerouslySetInnerHTML={{
          __html: marked.parse(RESTORE_MARKDOWN) as string
        }}
      />
    </Section>
  )
}

export default RestoreSection
