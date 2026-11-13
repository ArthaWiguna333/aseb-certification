import { client, indexName, countRecords } from '../lib/algolia.js'

// Removes the records created by save-objects.js
const objectIDs = ['demo-2', 'demo-3', 'demo-4']

console.log(`Before: ${await countRecords()} records`)

// Takes objectID strings, not whole records
await client.deleteObjects({ indexName, objectIDs, waitForTasks: true })

console.log(`After:  ${await countRecords()} records`)
