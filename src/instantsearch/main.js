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
import './style.css'
import { searchClient, indexName } from '../lib/search-client.js'

const search = instantsearch({ indexName, searchClient })

// Each widget renders into the element with the matching id in instantsearch.html
search.addWidgets([
  searchBox({
    container: '#searchbox',
    placeholder: 'Search products',
  }),

  hits({
    container: '#hits',
    templates: {
      item: (hit, { html, components }) => html`
        <article class="search-hit">
          <img class="search-hit__image" src=${hit.thumbnail} alt="" width="64" height="64" />
          <div class="search-hit__body">
            <h3 class="search-hit__title">${components.Highlight({ hit, attribute: 'title' })}</h3>
            <p class="search-hit__brand">${components.Highlight({ hit, attribute: 'brand' })}</p>
            <p class="search-hit__description">${components.Snippet({ hit, attribute: 'description' })}</p>
          </div>
          <span class="search-hit__price">$${hit.price}</span>
        </article>
      `,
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
