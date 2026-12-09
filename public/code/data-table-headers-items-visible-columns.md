// headers prop
[{
  value: String, // "firstName"
  label: String, // "First Name"
  slot: String | null, // optional, custom component name, i.e. "my-custom-first-name-component"
  cssClasses: Array, // optional, CSS classes that will be applied to the header and its columns
  sortType: String, // optional, how the column sorts (if sortable): 'auto' (default: numbers, incl. formatted ones like "$1,605.03", then text), 'number', 'date' or 'string'
  sort: Function, // optional, custom compare function (a, b, itemA, itemB) => Number, overrides sortType
  resizable: Boolean, // optional, false: no resize handle for this column (if the resizable-columns prop is set)
  searchable: Boolean, // optional, false excludes the column from the search (hidden columns are never searched)
  filterable: Boolean, // optional, false: no filter for this column (if the filterable prop is set)
  filterType: String, // optional, the column filter (if filterable): 'text' (default, contains), 'number' (min/max) or 'select' (checkboxes of the column's values), 'date' (a date range) or 'boolean' (any/yes/no)
  filterItems: Array, // optional, the values a 'select' filter lists, instead of the column's distinct values
  filter: Function // optional, custom match function (value, filter, item) => Boolean; filter is the column's entry of v-model:filters
}, {
  value: String, // "lastName"
  label: String, // "Last Name"
  slot: String | null, // optional, custom component name, i.e. "my-custom-last-name-component"
  cssClasses: Array // optional, CSS classes that will be applied to the header and its columns
}, {
  value: String, // "age"
  label: String, // "Age"
  slot: String | null, // optional, custom component name, i.e. "my-custom-age-component"
  cssClasses: Array // optional, CSS classes that will be applied to the header and its columns
}]

// items prop
[{
  firstName: [String | Number | Array | Object | Boolean | null | undefined], // 'John'
  lastName: [String | Number | Array | Object | Boolean | null | undefined] // 'Smith',
  age: [String | Number | Array | Object | Boolean | null | undefined] // 25,
}]

// v-model:filters (the filterable prop must be set to true), keyed by header value; every change emits a new object
{
  firstName: 'jo', // text: contains, case-insensitive
  age: { min: 30, max: 40 }, // number: either bound may be left out
  gender: ['female'], // select: the checked values
  created: ['2026-01-01', '2026-03-31'], // date: ISO dates, both ends included
  isActive: true // boolean: true or false (any: no entry)
}

// v-model:column-order: header values (set by dragging the headers if reorderable-columns is set); every header is listed on emitting, hidden ones too, and headers missing from it follow in the order of headers
[
  'lastName',
  'firstName',
  'age'
]

// v-model:column-widths, keyed by header value: fixed widths in px (set by dragging the header edges if resizable-columns is set); columns without one get their measured width
{
  firstName: 180,
  age: 80
}

// v-model:visible-columns (the toggle-columns prop must be set to true); toggling a column emits a new array, the one passed in is never modified
[
  'firstName',
  'lastName'
]
