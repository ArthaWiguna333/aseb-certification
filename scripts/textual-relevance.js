import { client, indexName } from './lib/algolia.js'

const indexSettings = {
  // Order = priority. A match in an earlier attribute ranks higher.
  // A plain name is ordered: within that attribute, a match near the start ranks higher.
  // unordered(...) ignores where in the attribute the match is.
  // Attributes not listed (category, tags, price, sku, thumbnail and so on) are no longer searchable
  searchableAttributes: [
    'unordered(title)',                  // product name: the strongest signal (ordered)
    'unordered(brand)',                  // short and precise, but ranks below any title match (ordered)
    'unordered(description)', // long text: the weakest signal, word position doesn't matter
  ],
}

// setSettings only changes the settings we send. Everything else stays as it was
const { taskID } = await client.setSettings({ indexName, indexSettings })
await client.waitForTask({ indexName, taskID })

// Read the settings back from Algolia to confirm what's live
const live = await client.getSettings({ indexName })
console.log(`searchableAttributes on "${indexName}":`, live.searchableAttributes)
