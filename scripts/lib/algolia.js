import { algoliasearch } from 'algoliasearch'

const appId = process.env.VITE_ALGOLIA_APP_ID
const adminKey = process.env.ALGOLIA_ADMIN_KEY
export const indexName = process.env.VITE_ALGOLIA_INDEX_NAME

if (!appId || !adminKey || !indexName) {
  console.error('Missing VITE_ALGOLIA_APP_ID, ALGOLIA_ADMIN_KEY or VITE_ALGOLIA_INDEX_NAME in .env.local')
  process.exit(1)
}

// Admin key: scripts only, never browser code
export const client = algoliasearch(appId, adminKey)

// Prints one record, or "not found", so each demo can show before and after
export async function showRecord(label, objectID, attributesToRetrieve) {
  try {
    const record = await client.getObject({ indexName, objectID, attributesToRetrieve })
    console.log(`${label}:`, record)
  } catch (error) {
    if (error.status !== 404) throw error
    console.log(`${label}: ${objectID} not found`)
  }
}

// Total records in the index (an empty query matches everything)
export async function countRecords() {
  const { nbHits } = await client.searchSingleIndex({
    indexName,
    searchParams: { query: '', hitsPerPage: 0 },
  })
  return nbHits
}
