import { client, indexName, showRecord } from '../lib/algolia.js'

const objectID = 'demo-1'

// 1. Save a full record. The objectID doesn't exist yet, so it's added
const first = await client.saveObject({
  indexName,
  body: {
    objectID,
    title: 'Demo Water Bottle',
    description: 'Insulated steel bottle that keeps drinks cold for 24 hours.',
    category: 'sports-accessories',
    brand: 'Demo',
    price: 29.99,
    stock: 40,
    inStock: true,
    onSale: false,
  },
})
await client.waitForTask({ indexName, taskID: first.taskID })
await showRecord('After first save', objectID)

// 2. Save again with fewer attributes. The whole record is replaced,
//    so description, category, brand, stock, inStock and onSale disappear
// only the attributes provided in the body remain
const second = await client.saveObject({
  indexName,
  body: { objectID, title: 'Demo Water Bottle v2', price: 24.99 },
})
await client.waitForTask({ indexName, taskID: second.taskID })
await showRecord('After second save', objectID)
