// the providers known by name: providers="['google', 'github']" is enough. The icons are from mdi (some brands, e.g.
// discord, aren't in it anymore: those take an image or the provider-icon slot). brandColor colors the icon; black
// brands have none, so their icon keeps the text color of both themes
export const PROVIDERS = {
  apple: { label: 'Apple', icon: 'apple' },
  bitbucket: { label: 'Bitbucket', icon: 'bitbucket', brandColor: '#2684ff' },
  facebook: { label: 'Facebook', icon: 'facebook', brandColor: '#1877f2' },
  github: { label: 'GitHub', icon: 'github' },
  gitlab: { label: 'GitLab', icon: 'gitlab', brandColor: '#fc6d26' },
  google: { label: 'Google', icon: 'google', brandColor: '#4285f4' },
  linkedin: { label: 'LinkedIn', icon: 'linkedin', brandColor: '#0a80d8' },
  microsoft: { label: 'Microsoft', icon: 'microsoft', brandColor: '#00a4ef' },
  passkey: { label: 'passkey', icon: 'fingerprint' },
  slack: { label: 'Slack', icon: 'slack', brandColor: '#e01e5a' },
  spotify: { label: 'Spotify', icon: 'spotify', brandColor: '#1db954' },
  sso: { label: 'SSO', icon: 'shield-key-outline' },
  steam: { label: 'Steam', icon: 'steam' },
  twitch: { label: 'Twitch', icon: 'twitch', brandColor: '#9146ff' }
}

// a provider's name, or an object with a name whose other keys replace the known ones
export function toProvider (provider) {
  const own = typeof provider === 'string' ? { name: provider } : provider
  return {
    label: own.name,
    icon: 'login-variant',
    ...PROVIDERS[own.name],
    ...own
  }
}
