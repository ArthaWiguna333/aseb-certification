import { client, indexName, showRecord } from '../lib/algolia.js'

const objectID = '1'
const attributes = ['title', 'brand', 'price', 'stock']

await showRecord('Before', objectID, attributes)

// Only price and stock change. title, brand and everything else stay as they are
const response = await client.partialUpdateObject({
  indexName,
  objectID,
  attributesToUpdate: {
    price: 7.99,
    stock: { _operation: 'Decrement', value: 1 }, // built-in operation: no need to know the current stock
  },
  createIfNotExists: false,
})
await client.waitForTask({ indexName, taskID: response.taskID })

await showRecord('After', objectID, attributes)
