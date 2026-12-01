import instantsearch from 'instantsearch.js'
import {
  searchBox,
  hits,
  currentRefinements,
  refinementList,
  clearRefinements,
  pagination,
  configure
} from 'instantsearch.js/es/widgets'
import 'instantsearch.css/themes/nova.css'
import '../style.css'
import '../instantsearch/style.css'
import './style.css'
import { searchClient, indexName } from '../lib/search-client.js'
import { aa } from '../lib/insights.js'
import { renderAccountBar } from '../lib/fake-auth.js'
import { showToast } from '../lib/toast.js'

renderAccountBar(document.querySelector('#account'))

// insights turns on events: every search asks for a queryID (clickAnalytics) and sends a userToken,
// and the default view, click and filter events are sent. insightsClient: aa makes InstantSearch use
// our copy of search-insights (with the cookie on) instead of loading its own.
// Searches keep the same anonymous userToken as the events, even after sign-in. Personalization
// needs them to match, and it ignores authenticatedUserToken (Algolia's user token docs)
const search = instantsearch({ indexName, searchClient, insights: { insightsClient: aa } })

// The product page needs the objectID to show the product, and the queryID so that adding to cart
// there credits this search
function productUrl(hit) {
  const params = new URLSearchParams({ objectID: hit.objectID })
  if (hit.__queryID) params.set('queryID', hit.__queryID)
  return `/product.html?${params}`
}

// Each widget renders into the element with the matching id in events.html
search.addWidgets([
  searchBox({
    container: '#searchbox',
    placeholder: 'Search products',
  }),

  hits({
    container: '#hits',
    templates: {
      // The title links to the product page and stretches over the card (see style.css).
      // sendEvent('click', ...) sends clickedObjectIDsAfterSearch with the hit's queryID and position.
      // It still arrives after the page changes, because events go out as beacons. onAuxClick covers
      // middle-clicks (open in a new tab). Because we send our own click, InstantSearch skips its
      // default 'Hit Clicked' for the same click.
      // sendEvent('conversion', ...) sends convertedObjectIDsAfterSearch with the hit's queryID.
      // The button calls stopPropagation so a press doesn't also count as a 'Product Clicked'
      item: (hit, { html, components, sendEvent }) => {
        const sendClick = () => {
          sendEvent('click', hit, 'Product Clicked')
          console.log(hit)
        }

        return html`
          <article class="search-hit">
            <img class="search-hit__image" src=${hit.thumbnail} alt="" width="64" height="64" />
            <div class="search-hit__body">
              <h3 class="search-hit__title">
                <a class="search-hit__link" href=${productUrl(hit)} onClick=${sendClick} onAuxClick=${sendClick}>
                  ${components.Highlight({ hit, attribute: 'title' })}
                </a>
              </h3>
              <p class="search-hit__brand">${components.Highlight({ hit, attribute: 'brand' })}</p>
              <p class="search-hit__description">${components.Snippet({ hit, attribute: 'description' })}</p>
            </div>
            <div class="search-hit__actions">
              <span class="search-hit__price">$${hit.price}</span>
              <button
                type="button"
                class="search-hit__add-to-cart"
                onClick=${(event) => {
                  event.stopPropagation()
                  sendEvent('conversion', hit, 'Product Added To Cart')
                  showToast(`Added '${hit.title}' to your cart (objectID ${hit.objectID})`)
                }}
              >
                Add to cart
              </button>
            </div>
          </article>
        `
      },
      empty: (results, { html }) => html`<p>No products found for '${results.query}'.</p>`,
    },
  }),

  configure({
    hitsPerPage: 10,
    // Snippet needs this: Algolia returns about 20 words of the description around the match
    attributesToSnippet: ['description:20'],
  }),

  // Shows the filters that are on, each with its own remove button
  currentRefinements({
    container: '#current-refinements',
  }),

  // Needs category in attributesForFaceting (npm run settings:facets)
  refinementList({
    container: '#refinement-list',
    attribute: 'category',
    showMore: true, // 10 categories first, the rest behind a 'Show more' button
  }),

  // Removes every filter at once. The query stays
  clearRefinements({
    container: '#clear-refinements',
  }),

  pagination({
    container: '#pagination',
  }),
])

search.start()
