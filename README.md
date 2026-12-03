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

**Why sorting needs a replica:** in Algolia, sort order is a setting of the index, not a parameter of the search, so one index can only have one order. Algolia is fast because it does the sorting work when records are indexed, not when someone searches. Each index stores its records already arranged by its `ranking` settings, so a search only has to find matches in a list that's already in order. There's no `orderBy` option to send with a query. To change the order we change the index's `ranking`, and that applies to every search on that index. So each extra order gets its own replica: a synced copy of the records with its own `ranking`.

### Notes: standard vs virtual replicas

There are two kinds of replica. From the front end they work the same: when the user picks an order, InstantSearch sends the same query and filters to the replica's index name. The differences are behind the scenes, in what Algolia stores and where the sort rule is allowed to go.

| | Standard replica | Virtual replica |
|---|---|---|
| Declared on the primary | `replicas: ['dev_products_price_asc']` | `replicas: ['virtual(dev_products_price_asc)']` |
| Records | A full copy, kept in sync. Counts towards the record limit | No copy. It reads the primary's records |
| Where the sort goes | First in `ranking`: `['asc(price)', 'typo', 'geo', …]` | In `customRanking`, after relevance. A virtual replica can't change `ranking` |
| What the user sees | **Exhaustive sort**: every match, in strict order, weak matches included | **Relevant sort**: only the strong matches, sorted. `relevancyStrictness` (0 to 100) sets how strict 'strong' is, and 0 keeps every match |

For example, in the capstone, searching 'counselling' and sorting A to Z on a standard replica puts 'Bereavement support line' first. It's only tagged 'Cancer counselling', a weak match, but 'B' comes before 'C'. On a virtual replica, the services with 'counselling' in their name would most likely come first, A to Z, and the weak matches would drop out.

**Why both exist:**

- **Standard replicas came first.** They're the copy described in 'Why sorting needs a replica' above: one index has one built-in order, so another order needs another copy of the records.
- **Virtual replicas came later, to fix two side effects.** Strict sorting buried good matches: search 'iPhone' in a shop, sort by price low to high, and cables and cases come first, with the phones pages away. And the copies got expensive: a million products with five sort options means six million records, and every change is written six times.

**Choosing one:**

| If | Use |
|---|---|
| People expect a complete list in strict order (a directory, A to Z, newest first, browsing a category) | Standard |
| People type a search, then sort, and only want the good matches reordered (price low to high after searching 'iPhone') | Virtual |
| There are many records and many sort options, so the copies get expensive | Virtual |
| The replica needs settings of its own beyond the sort | Standard |

Which Algolia plans include virtual replicas has changed over time, so we check the plan before promising one to a client. The capstone uses standard replicas: its 'A to Z' is a directory-style list, so people expect every matching service, alphabetically.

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

- ✅ Module 16: Send and Format Events to Power Smarter Search Experiences (code along)

**Done when:**

- ✅ Click and conversion events are sent with queryID
- ✅ Events are visible in the Algolia dashboard

### Notes: what events are for

Events tell Algolia what users do after they search. There are three types: a view (they saw an item), a click (they clicked an item) and a conversion (they did what the site wants them to do, such as adding to cart, buying, signing up or sending an enquiry). Every event carries a `userToken` (who did it). Events from a results list also carry the `queryID` (which search led to it), so Algolia can credit that search. Demos: `/events.html` and `/product.html`, summarised in 'Notes: events in our demo' below.

| Feature | Uses events for | Needs `queryID` |
|---|---|---|
| Click and conversion analytics | Click-through rate, conversion rate and average click position for each search | Yes |
| A/B testing | Comparing clicks and conversions between variants | Yes |
| Dynamic Re-Ranking | Moving popular results higher for that query | Yes |
| Personalization | Reordering results for each user | No |
| Recommend | Training models such as 'frequently bought together' | No |

**User tokens:** every event needs a `userToken`, an anonymous ID for the browser. We send the same one with searches and events, even after sign-in, because Personalization needs them to match. After sign-in we also add `authenticatedUserToken` (our own user ID, never an email address or name) to events, which links the person's history before and after signing in. Personalization ignores it. Without `useCookie: true`, which needs the visitor's consent, the anonymous token changes on every page load.

For example, Sam's laptop is `anonymous-AAA` and Sam's phone is `anonymous-BBB`. With only `userToken`, Algolia sees two unrelated people. Once Sam signs in on both, their events also carry `authenticatedUserToken: sam-123`, so Algolia can tell both browsers are the same person.

| | `userToken` | `authenticatedUserToken` |
|---|---|---|
| Search analytics | Counts users (from the token on searches) | Not mentioned in the docs |
| Click and conversion rates | Not needed, these use the `queryID` | Not needed |
| Personalization | The profile key, so it must match on searches and events | Not used |
| Recommend | Links events to a user profile | Not mentioned in the docs |
| Linking sessions | One anonymous ID per browser | Joins those IDs to one person |

`userToken` does the work: analytics, Personalization and Recommend all key off it. `authenticatedUserToken` only records which browsers belong to the same person. The [user token page](https://www.algolia.com/doc/guides/sending-events/concepts/usertoken) doesn't say which features use that link.

### Notes: sendEvent vs aa

`sendEvent` is InstantSearch's shortcut. Inside a widget, it fills in `index`, `queryID`, `objectIDs` and `positions` from the hit, then calls `aa` (the `search-insights` library) for us. Anywhere else, such as a product page, checkout or sign-in, we call `aa` and pass every field. We never send the same action both ways, or it counts twice. With `insights` on, InstantSearch also sends views, result clicks and filter clicks by itself, but never conversions.

```js
// The same click, both ways
sendEvent('click', hit, 'Product Clicked')

aa('clickedObjectIDsAfterSearch', {
  eventName: 'Product Clicked',
  index: 'dev_products',
  queryID: hit.__queryID,
  objectIDs: [hit.objectID],
  positions: [hit.__position],
})
```

### Notes: common events

`…AfterSearch` methods credit a search, so they need the `queryID`. The others are for actions outside search and only feed Personalization and Recommend. `eventName` is our own label.

| What happened | `aa` method | Needs | With `sendEvent` |
|---|---|---|---|
| Clicked a search result | `clickedObjectIDsAfterSearch` | `queryID`, `objectIDs`, `positions` | `sendEvent('click', hit, name)` |
| Converted after a search | `convertedObjectIDsAfterSearch` | `queryID`, `objectIDs` | `sendEvent('conversion', hit, name)` |
| Added to cart or purchased after a search, with revenue | `addedToCartObjectIDsAfterSearch`, `purchasedObjectIDsAfterSearch` | The above plus `objectData`, `value`, `currency` | Usually `aa` |
| Clicked or converted outside search | `clickedObjectIDs`, `convertedObjectIDs` | `objectIDs` | Not possible, use `aa` |
| Clicked a filter | `clickedFilters` | `filters` | Sent by itself |
| Saw items | `viewedObjectIDs` | `objectIDs` | Sent by itself for results |

### Notes: events in our demo

The Events page ([src/events/main.js](src/events/main.js)) sends events through InstantSearch, and the product page ([src/product/main.js](src/product/main.js)) calls `aa`. Both share one `search-insights` setup with the cookie on ([src/lib/insights.js](src/lib/insights.js)). The fake sign-in ([src/lib/fake-auth.js](src/lib/fake-auth.js)) adds `authenticatedUserToken: "demo-user-1"` to every event. The `queryID` reaches the product page in its URL (`?objectID=…&queryID=…`).

| Page | When | Event | Sent by |
|---|---|---|---|
| Events | Results appear | Hits Viewed (view) | InstantSearch |
| Events | A category is ticked | Filter Applied (filter click) | InstantSearch |
| Events | A product is clicked | Product Clicked (click after search) | `sendEvent` |
| Events | Add to cart | Product Added To Cart (conversion after search) | `sendEvent` |
| Product | The page loads | Product Viewed (view) | `aa` |
| Product | Add to cart | Product Added To Cart (conversion after search, or without a search if the URL has no `queryID`) | `aa` |

## 6. Capstone build

Build one sandbox app end to end that covers data foundation, relevance, UX and events, using a realistic content dataset (for example, articles or courses exported from a CMS). If a client project using Algolia is in the pipeline, use that platform's content model.

**Done when:**

- ✅ All repo items from subtasks 2 to 5 work together in one app
- ✅ README explains relevance decisions (searchable attribute order and what custom ranking does)

### Notes: capstone

We built the capstone in its own repo, [aseb-capstone-project](https://github.com/ArthaWiguna333/aseb-capstone-project)
