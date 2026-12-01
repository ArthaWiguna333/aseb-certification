import '../style.css'
import './style.css'
import { searchClient, indexName } from '../lib/search-client.js'
import { aa } from '../lib/insights.js'
import { renderAccountBar } from '../lib/fake-auth.js'
import { showToast } from '../lib/toast.js'

renderAccountBar(document.querySelector('#account'))

// The Events page links here with ?objectID=…&queryID=…
// queryID is missing when someone opens the page directly (a bookmark, a shared link)
const params = new URLSearchParams(window.location.search)
const objectID = params.get('objectID')
const queryID = params.get('queryID')

const message = document.querySelector('#product-message')

// The lite client can't fetch one record by its ID, so we search with a filter on objectID.
// analytics: false stops this lookup counting as a user search in Analytics
async function fetchProduct(id) {
  const { results } = await searchClient.searchForHits({
    requests: [
      {
        indexName,
        filters: `objectID:"${id.replaceAll('"', '\\"')}"`,
        hitsPerPage: 1,
        analytics: false,
      },
    ],
  })
  return results[0].hits[0]
}

// textContent, not innerHTML, so nothing in the record can inject markup
function showProduct(product) {
  document.title = `${product.title} | Algolia training`
  document.querySelector('#product-image').src = product.thumbnail
  document.querySelector('#product-category').textContent = product.category
  document.querySelector('#product-title').textContent = product.title
  document.querySelector('#product-brand').textContent = product.brand ?? ''
  document.querySelector('#product-price').textContent = `$${product.price}`
  document.querySelector('#product-description').textContent = product.description
  document.querySelector('#product').hidden = false
  message.hidden = true
}

// Step 4: this page has no InstantSearch and no hits, so there's no sendEvent.
// We call aa ourselves and pass every field
function sendEvents(product) {
  // A view needs no queryID. It feeds Personalization and Recommend
  aa('viewedObjectIDs', {
    eventName: 'Product Viewed',
    index: indexName,
    objectIDs: [product.objectID],
  })

  document.querySelector('#add-to-cart').addEventListener('click', () => {
    const event = {
      eventName: 'Product Added To Cart',
      index: indexName,
      objectIDs: [product.objectID],
    }

    if (queryID) {
      // Came from a search: the queryID from the URL credits that search with the conversion
      aa('convertedObjectIDsAfterSearch', { ...event, queryID })
    } else {
      // Opened directly: there's no search to credit, so this only feeds Personalization and Recommend
      aa('convertedObjectIDs', event)
    }

    showToast(`Added '${product.title}' to your cart (objectID ${product.objectID})`)
  })
}

async function main() {
  if (!objectID) {
    message.textContent = 'No product chosen. Open one from the search page.'
    return
  }

  const product = await fetchProduct(objectID)
  if (!product) {
    message.textContent = `No product found with objectID ${objectID}.`
    return
  }

  showProduct(product)
  sendEvents(product)
}

main()
