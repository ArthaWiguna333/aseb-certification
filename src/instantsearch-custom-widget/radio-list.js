import { connectMenu } from 'instantsearch.js/es/connectors'

// A custom widget: one category at a time, shown as radio buttons.
// connectMenu does the search logic and gives us the items plus a refine function.
// We only write the markup. It runs again after every search, so it's always up to date.
// The markup reuses the RefinementList class names, so the Nova theme styles it like the checkbox list
function renderRadioList(renderOptions) {
  const { items, refine, widgetParams, canToggleShowMore, isShowingMore, toggleShowMore } = renderOptions
  const container = document.querySelector(widgetParams.container)
  const nothingSelected = !items.some((item) => item.isRefined)
  console.log(items);

  const option = ({ value, label, isRefined, count }) => `
    <li class="ais-RefinementList-item ${isRefined ? 'ais-RefinementList-item--selected' : ''}">
      <label class="ais-RefinementList-label">
        <input class="radio-list__radio" type="radio" name="${widgetParams.attribute}" value="${value}" ${isRefined ? 'checked' : ''} />
        <span class="ais-RefinementList-labelText">${label}</span>
        ${count === undefined ? '' : `<span class="ais-RefinementList-count">${count}</span>`}
      </label>
    </li>
  `

  container.innerHTML = `
    <div class="ais-RefinementList">
      <ul class="ais-RefinementList-list">
        ${option({ value: '', label: 'All', isRefined: nothingSelected })}
        ${items.map(option).join('')}
      </ul>
      ${canToggleShowMore ? `<button class="ais-RefinementList-showMore" type="button">${isShowingMore ? 'Show less' : 'Show more'}</button>` : ''}
    </div>
  `

  // refine(value) swaps in the new category. An empty value clears the current one, which is how 'All' works
  container.querySelectorAll('input').forEach((input) => {
    input.addEventListener('change', () => refine(input.value))
  })
  container.querySelector('.ais-RefinementList-showMore')?.addEventListener('click', toggleShowMore)
}

export const radioList = connectMenu(renderRadioList)
