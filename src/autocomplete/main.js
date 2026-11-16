import instantsearch from 'instantsearch.js'
import { autocomplete } from 'instantsearch.js/es/widgets'
import 'instantsearch.css/themes/nova.css'
import '../style.css'
import './style.css'
import { searchClient, indexName } from '../lib/search-client.js'

const search = instantsearch({ indexName, searchClient })

search.addWidgets([
  autocomplete({
    container: '#autocomplete',
    placeholder: 'Search products',
    showRecent: true, // recent searches, saved in the browser
    indices: [
      {
        indexName,
        getQuery: (item) => item.title, // text put in the box when an item is picked
        templates: {
          header: (_, { html }) => html`<span>Products</span>`,
          item: ({ item, onSelect }, { html, components }) => html`
            <div class="product-hit" onClick=${onSelect}>
              <img class="product-hit__image" src=${item.thumbnail} alt="" width="40" height="40" />
              <span class="product-hit__title">${components.Highlight({ hit: item, attribute: 'title' })}</span>
              <span class="product-hit__price">$${item.price}</span>
            </div>
          `,
          noResults: (_, { html }) => html`<span>No products found.</span>`,
        },
      },
    ],
  }),
])

search.start()