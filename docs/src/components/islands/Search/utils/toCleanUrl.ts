/** Pagefind indexes built files, so `/a/b.html` has to become `/a/b`. */
export function toCleanUrl(url: string): string {
  return url.replace(/\/index\.html(?=#|$)/, '/').replace(/\.html(?=#|$)/, '')
}
