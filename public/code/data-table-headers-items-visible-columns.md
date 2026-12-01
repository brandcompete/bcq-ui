// headers prop
[{
  value: String, // "firstName"
  label: String, // "First Name"
  slot: String | null, // optional, custom component name, i.e. "my-custom-first-name-component"
  cssClasses: Array, // optional, CSS classes that will be applied to the header and its columns
  sortType: String, // optional, how the column sorts (if sortable): 'auto' (default: numbers, incl. formatted ones like "$1,605.03", then text), 'number', 'date' or 'string'
  sort: Function, // optional, custom compare function (a, b, itemA, itemB) => Number, overrides sortType
  searchable: Boolean // optional, false excludes the column from the search (hidden columns are never searched)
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

// v-model:visible-columns (the toggle-columns prop must be set to true); toggling a column emits a new array, the one passed in is never modified
[
  'firstName',
  'lastName'
]
