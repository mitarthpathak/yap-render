// Links that open the translator with a message: /?text=I%20need%20water
import { MAX_ONLINE_TEXT_LENGTH } from './islVocabulary'

const PARAM = 'text'

/** The message in a page's query string, or '' when there is none. Long text is cut at a word. */
export function readSharedText(search: string): string {
  const text = (new URLSearchParams(search).get(PARAM) ?? '').replace(/\s+/g, ' ').trim()
  if (text.length <= MAX_ONLINE_TEXT_LENGTH) return text
  return text.slice(0, MAX_ONLINE_TEXT_LENGTH + 1).replace(/\s*\S*$/, '') || text.slice(0, MAX_ONLINE_TEXT_LENGTH)
}

/** A link to the translator on this site that signs `text`. */
export function shareUrl(text: string, pageUrl: string): string {
  const url = new URL('/', pageUrl)
  url.searchParams.set(PARAM, readSharedText(`?${new URLSearchParams({ [PARAM]: text })}`))
  return url.href
}
