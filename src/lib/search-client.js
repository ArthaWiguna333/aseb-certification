import { liteClient as algoliasearch } from 'algoliasearch/lite'

export const appId = import.meta.env.VITE_ALGOLIA_APP_ID
export const searchKey = import.meta.env.VITE_ALGOLIA_SEARCH_KEY
export const indexName = import.meta.env.VITE_ALGOLIA_INDEX_NAME

if (!appId || !searchKey || !indexName) {
  const message =
    'Missing VITE_ALGOLIA_APP_ID, VITE_ALGOLIA_SEARCH_KEY or VITE_ALGOLIA_INDEX_NAME in .env.local. Restart npm run dev after adding them.'
  const error = document.createElement('p')
  error.className = 'error'
  error.textContent = message
  document.body.prepend(error)
  throw new Error(message)
}

// Browser code only ever gets the lite client and the Search-Only key.
// The Admin key stays in scripts/ (Node), and has no VITE_ prefix so Vite can't expose it
export const searchClient = algoliasearch(appId, searchKey)
