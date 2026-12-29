// <bc-data-table :headers="headers" :load="load" item-key="id" searchable filterable sortable />

// with paginated-rows: called for the first page and on every change of the page, the sorting, the search or the filters
// without it (virtual scrolling): page and itemsPerPage are blocks of load-block-size rows, requested as they are scrolled into view
load (query, { signal }) {
  // query, for example:
  // {
  //   page: 2, // zero-based
  //   itemsPerPage: 25,
  //   sort: { key: 'population', direction: 'descending' }, // or null
  //   search: 'ber',
  //   filters: { // like v-model:filters, only the columns with a filter set
  //     name: 'new',
  //     country: ['Germany', 'Spain'],
  //     population: { min: 100000 }, // min, max or both
  //     updated: ['2026-01-01', '2026-06-30']
  //   }
  // }
  const params = new URLSearchParams({
    offset: query.page * query.itemsPerPage,
    limit: query.itemsPerPage,
    search: query.search,
    filters: JSON.stringify(query.filters)
  })
  if (query.sort) {
    params.set('sort', `${query.sort.key}:${query.sort.direction}`)
  }
  // signal: the request is cancelled when a newer one replaces it
  return fetch(`/api/cities?${params}`, { signal }).then(response => {
    // fetch doesn't reject on 4xx and 5xx; an error shows a message with a retry button
    if (!response.ok) {
      throw new Error(`Request failed with status ${response.status}`)
    }
    return response.json()
  }).then(data => ({
    items: data.cities, // the rows of this page
    total: data.count, // the number of rows on all pages
    totals: { population: data.populationSum } // optional, for headers with aggregate
  }))
}
