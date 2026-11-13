import { client, indexName } from './lib/algolia.js'
import products from '../data/products.json' with { type: 'json' }

// v5 has no initIndex: the index name goes into each call
const responses = await client.saveObjects({
  indexName,
  objects: products,
  waitForTasks: true,
})

console.log(`Pushed ${products.length} products to "${indexName}" in ${responses.length} batch(es)`)
