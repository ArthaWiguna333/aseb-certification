import { client, indexName } from './lib/algolia.js'

const indexSettings = {
  // Attributes we can filter on. The refinement list on the InstantSearch page
  // only shows values for attributes listed here
  attributesForFaceting: [
    'category',
  ],
}

// setSettings only changes the settings we send. Relevance settings stay as they were
const { taskID } = await client.setSettings({ indexName, indexSettings })
await client.waitForTask({ indexName, taskID })

// Read the settings back from Algolia to confirm what's live
const live = await client.getSettings({ indexName })
console.log(`attributesForFaceting on "${indexName}":`, live.attributesForFaceting)
