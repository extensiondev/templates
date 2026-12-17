// Unverified against the live site: the name selectors were written without
// signing in to LinkedIn and are proven only against stand-in/index.html.
// PROFILE_PATH follows the public profile address shape (/in/<name>/).

export const PROFILE_PATH = /^\/in\/([^/?#]+)\/?/

export const SELECTORS = {
  name: [
    'main section h1.text-heading-xlarge',
    'main section h1.inline',
    'main section h1',
    'main h1'
  ]
} satisfies Record<string, string[]>
