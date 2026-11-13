import { client, indexName, showRecord } from '../lib/algolia.js'

// Removes the record created by save-object.js
const objectID = 'demo-1'

await showRecord('Before', objectID, ['title'])

const response = await client.deleteObject({ indexName, objectID })
await client.waitForTask({ indexName, taskID: response.taskID })

await showRecord('After', objectID, ['title'])
