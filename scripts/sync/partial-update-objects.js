import { client, indexName, showRecord } from '../lib/algolia.js'

// A stock feed says these two products just sold out
const changes = [
  { objectID: '2', stock: 0, inStock: false, availabilityStatus: 'Out of Stock' },
  { objectID: '3', stock: 0, inStock: false, availabilityStatus: 'Out of Stock' },
]
const attributes = ['title', 'stock', 'inStock', 'availabilityStatus']

for (const { objectID } of changes) await showRecord(`Before ${objectID}`, objectID, attributes)

// Each object has its objectID plus only the attributes to change.
// Missing objectIDs aren't created unless you pass createIfNotExists: true
await client.partialUpdateObjects({ indexName, objects: changes, waitForTasks: true })

for (const { objectID } of changes) await showRecord(`After ${objectID}`, objectID, attributes)
