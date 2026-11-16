# ASEB certification training

Progress tracker for the Algolia Search Engineering Basic (ASEB) certification, from the subtasks of [LF-156](https://luminarydigital.atlassian.net/browse/LF-156).

## 1. Set up Academy login, sandbox Algolia app, API keys and local repo

- ✅ Log in to Algolia Academy and enrol in the ASEB certification
- ✅ Create a sandbox Algolia application
- ✅ Note the search-only and admin API keys; store the admin key in environment variables only, never commit it
- ✅ Create a local sandbox repo and share it with the reviewer

## 2. Data foundation (modules 1 to 5)

- ✅ Module 1: Introduction to Search Engineering Basics
- ✅ Module 2: Structuring Data for Optimal Search
- ✅ Module 3: Pushing Data to Algolia
- ✅ Module 4: Pushing Data to an Index using the Algolia CLI
- ✅ Module 5: Data Sync: Keeping Your Index Fresh

**Done when:**

- ✅ Indexing script pushes from JSON plus at least one other method (API client or CLI)
- ✅ Partial update or sync script demonstrates keeping the index fresh

### Notes: keeping the index in sync

Each method has a demo script in [scripts/sync/](scripts/sync/), written for `algoliasearch` v5. The tutorial videos use v4, where we call methods on an index object (`index.saveObjects(products)`). In v5 there's no `initIndex`, so `indexName` goes into every call.

Every method here writes data, so it needs a key with write access (the Admin key in this repo). Run them from scripts, never from browser code.

**The one idea to remember:** 'save' replaces the whole record, 'partial update' only touches the attributes we send.

#### Quick reference

| Method (v5) | Tutorial (v4) | What it does | Use it when |
|---|---|---|---|
| `saveObject` | `index.saveObject(record)` | Adds one record, or **replaces the whole record** if the `objectID` exists. **Attributes we don't send are removed** | One item is created or edited, and we're sending the full record |
| `saveObjects` | `index.saveObjects(records)` | Same as `saveObject`, for many records. **Each existing record is replaced whole: attributes we don't send are removed** | First import, or a bulk update with full records |
| `partialUpdateObject` | `index.partialUpdateObject(changes)` | Changes **only the attributes we send**, on one record. Everything else stays | One field changes, such as price |
| `partialUpdateObjects` | `index.partialUpdateObjects(changes)` | Same as `partialUpdateObject`, for many records. Everything else stays | A feed updates some fields on many records, such as stock |
| `deleteObject` | `index.deleteObject(id)` | Deletes one record by `objectID` | One item is unpublished or deleted |
| `deleteObjects` | `index.deleteObjects(ids)` | Deletes many records by `objectID` | Bulk removal |
| `replaceAllObjects` | `index.replaceAllObjects(records)` | Swaps the whole index for a new set of records, with no downtime | Full reindex, or we can't tell what was deleted |

#### Demo scripts

Each script prints a before and after, so we can see what the method did.

| Method | Command | What we'll see |
|---|---|---|
| `saveObject` | `npm run sync:save-object` | Adds `demo-1`, then saves it again with fewer attributes and the missing ones disappear |
| `saveObjects` | `npm run sync:save-objects` | Adds `demo-2` to `demo-4` in one call, then saves `demo-2` again with fewer attributes and the missing ones disappear. Run it twice and the count only goes up the first time |
| `partialUpdateObject` | `npm run sync:partial-update-object` | Changes the price and decrements the stock of product `1`. Its title and brand stay |
| `partialUpdateObjects` | `npm run sync:partial-update-objects` | Marks products `2` and `3` as out of stock |
| `deleteObject` | `npm run sync:delete-object` | Deletes `demo-1` |
| `deleteObjects` | `npm run sync:delete-objects` | Deletes `demo-2` to `demo-4` |
| `replaceAllObjects` | `npm run sync:replace-all` | Swaps in [data/products-replace.json](data/products-replace.json): four discontinued products gone, one new product (`195`) added |

## 3. Relevance (modules 6 to 9)

- ✅ Module 6: Configuring Textual Relevance via the Dashboard
- ✅ Module 7: Configuring Textual Relevance via the API
- ✅ Module 8: Configure Business Relevance with the Dashboard
- ✅ Module 9: Configuring Business Relevance via the API

**Done when:**

- ✅ Index settings are applied via the API and version-controlled in the repo
- ✅ We've experimented with searchable attribute order and custom ranking, and can explain the effect of each

### Notes: textual and business relevance

Algolia compares results using these rules, in this order. If two results are equal on one rule, it moves on to the next:

`typo` → `geo` → `words` → `filters` → `proximity` → `attribute` → `exact` → `custom`

The first seven measure how well the text matches (textual relevance). `custom` is where our business rules come in (business relevance).

| | Textual relevance | Business relevance | Sort-by |
|---|---|---|---|
| Setting | `searchableAttributes` | `customRanking` | `ranking`, on a replica |
| Question it answers | How well does this record match the query? | Among equally good matches, which matters more to the business? | What order did the user ask for? |
| When it applies | First | Only to break ties, after every textual criterion | Before relevance, sorting every result |
| Our script | [textual-relevance.js](scripts/textual-relevance.js) | [business-relevance.js](scripts/business-relevance.js) | Not built yet (step 4) |

**Sort-by:** sorts every result strictly by one attribute (for example price) before relevance. We use it only when the user picks an order from a 'Sort by' dropdown, and always on a replica index, never the main one, so default search stays sorted by relevance.

## 4. User experience (modules 10 to 15)

- ✅ Module 10: Comparing Frontend and Backend Search Approaches
- ✅ Module 11: Building Search Interfaces with UI Libraries
- ✅ Module 12: Autocomplete: Building InstantSearch Experiences
- ✅ Module 13: Setting Up InstantSearch
- ✅ Module 14: Extending InstantSearch Widgets
- ✅ Module 15: Algolia Connectors: Customizing Widgets

**Done when:**

- ✅ InstantSearch page has a search box, hits with highlighting or snippets, at least one refinement list and pagination
- ✅ Autocomplete is implemented
- ✅ At least one custom widget is built with a connector
- ✅ Only the search-only API key is used client side

### Notes: autocomplete

Autocomplete shows results in a dropdown as we type. Each keystroke queries Algolia and the widget renders the top hits from each index in `indices`. Demo: [src/autocomplete/main.js](src/autocomplete/main.js), at `/autocomplete.html`.

**Widget or library:** we use the `autocomplete` widget from `instantsearch.js`, which runs inside our InstantSearch instance and shares its search client with the other widgets. We're not using the standalone `@algolia/autocomplete-js` library the tutorial shows, because it runs outside InstantSearch and needs an extra install. We'd only reach for it when we need tags or facet sources (users adding and removing filters as tags).

**Why the widget:** it's Algolia's recommended approach. The [docs](https://www.algolia.com/doc/ui-libraries/autocomplete/introduction/what-is-autocomplete) say 'Prefer using the Autocomplete widget from InstantSearch instead of the standalone Autocomplete library', because it 'integrates more closely with your search experience'. It also saves a package, and the same widget can drop straight into our InstantSearch page later.

### Notes: InstantSearch page

[instantsearch.html](instantsearch.html) uses only the default widgets: `searchBox`, `hits`, `currentRefinements`, `refinementList`, `clearRefinements`, `pagination` and `configure` (search parameters with no UI). Each is added with `search.addWidgets()` in [src/instantsearch/main.js](src/instantsearch/main.js) and renders into the element whose id matches its `container`. The refinement list only works for attributes in `attributesForFaceting`, so we set `category` with `npm run settings:facets`.

**Highlight vs snippet:** by default, all searchable attributes are highlighted (ours are `title`, `brand` and `description`), but nothing is snippeted until we list it in `attributesToSnippet`. `components.Highlight` shows the whole value with the matches marked, so we use it for short fields (`title`, `brand`). `components.Snippet` shows only the words around the match, ending in '…', so we use it for long text (`description`, set to 20 words in `configure`, 10 if we don't give a number).

### Notes: custom widget

A connector is a built-in function that links our own UI to the Algolia search state. It adds what the widget needs to the search, hands us its part of each answer and gives us a `refine` function to change the state. We write the render function (the UI) and any custom logic. Our example, [src/instantsearch-custom-widget/radio-list.js](src/instantsearch-custom-widget/radio-list.js), uses `connectMenu` to show the categories as radio buttons.

`connectMenu` is one of many. Most built-in widgets have a matching connector, such as `connectSearchBox`, `connectHits`, `connectRefinementList`, `connectPagination`, `connectRange` and `connectSortBy`, so we can rebuild any of them with our own UI.

## 5. Events (module 16)

- [ ] Module 16: Send and Format Events to Power Smarter Search Experiences (code along)

**Done when:**

- [ ] Click and conversion events are sent with queryID
- [ ] Events are visible in the Algolia dashboard

## 6. Capstone build

Build one sandbox app end to end that covers data foundation, relevance, UX and events, using a realistic content dataset (for example, articles or courses exported from a CMS). If a client project using Algolia is in the pipeline, use that platform's content model.

**Done when:**

- [ ] All repo items from subtasks 2 to 5 work together in one app
- [ ] README explains relevance decisions (searchable attribute order and what custom ranking does)
