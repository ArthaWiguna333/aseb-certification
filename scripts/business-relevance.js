import { client, indexName } from './lib/algolia.js'

const indexSettings = {
  // Custom ranking only breaks ties: it applies after the textual criteria
  // (typo, words, proximity, attribute, exact) rank two records equally.
  // Criteria are checked in order, so the low-precision one goes first.
  // Records missing an attribute here are always sorted last
  customRanking: [
    'desc(onSale)',    // on-sale products first (booleans sort alphabetically, so true beats false)
    'desc(unitsSold)', // then best sellers first. Almost never ties, so anything after it would rarely apply
  ],
}

// setSettings only changes the settings we send. searchableAttributes from
// textual-relevance.js stays as it was
const { taskID } = await client.setSettings({ indexName, indexSettings })
await client.waitForTask({ indexName, taskID })

// Read the settings back from Algolia to confirm what's live
const live = await client.getSettings({ indexName })
console.log(`customRanking on "${indexName}":`, live.customRanking)
