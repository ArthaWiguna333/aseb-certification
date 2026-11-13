import { client, indexName, countRecords, showRecord } from '../lib/algolia.js'

const products = [
  { objectID: 'demo-2', title: 'Demo Notebook', category: 'stationery', price: 4.99, stock: 120, inStock: true, onSale: false },
  { objectID: 'demo-3', title: 'Demo Gel Pen', category: 'stationery', price: 1.99, stock: 300, inStock: true, onSale: true },
  { objectID: 'demo-4', title: 'Demo Backpack', category: 'stationery', price: 49.99, stock: 0, inStock: false, onSale: false },
]

console.log(`Before: ${await countRecords()} records`)

// 1. Save full records in one call. New objectIDs are added. Batches of 1,000 are made for you.
//    Run it twice: the count only goes up the first time, because the same objectIDs are replaced, not added again
const responses = await client.saveObjects({ indexName, objects: products, waitForTasks: true })
console.log(`After first save: ${await countRecords()} records (${products.length} saved in ${responses.length} batch)`)
await showRecord('demo-2 after first save', 'demo-2')

// 2. Save again with fewer attributes. Same as saveObject: each existing record is replaced whole,
//    so demo-2 loses category, stock, inStock and onSale. Only the attributes sent remain.
//    To change only some attributes, use partialUpdateObjects instead
await client.saveObjects({
  indexName,
  objects: [{ objectID: 'demo-2', title: 'Demo Notebook v2', price: 3.99 }],
  waitForTasks: true,
})
await showRecord('demo-2 after second save', 'demo-2')
