import { readFile } from 'node:fs/promises'
import { client, indexName, countRecords } from '../lib/algolia.js'

// Default file: a new catalogue export where four sold-out products were
// discontinued and one product was added. Pass another file to use that
// instead, for example data/products.json to restore the original 194
const file = process.argv[2] ?? 'data/products-replace.json'
const products = JSON.parse(await readFile(file, 'utf8'))

// replaceAllObjects with an empty array would empty the whole index
if (!Array.isArray(products) || products.length === 0) {
  console.error(`${file} has no records, stopping`)
  process.exit(1)
}

console.log(`Before: ${await countRecords()} records`)

// Copies settings, rules and synonyms to a temporary index, pushes the records
// there, then swaps it in for the original. Search serves the old data until the swap
await client.replaceAllObjects({ indexName, objects: products })

console.log(`After:  ${await countRecords()} records (from ${file})`)
