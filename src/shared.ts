/** Text sent to the app from a phone's share menu or a shortcut: /?text=... */
export function sharedText(search: string): string {
  const params = new URLSearchParams(search)
  return ['title', 'text', 'url']
    .map((key) => params.get(key)?.trim())
    .filter(Boolean)
    .join('\n')
    .slice(0, 5000)
}
