// named listeners get only the data; the event name comes as the first argument only with the '*' wildcard
this.$emitter.on('your-custom-event-name', data => {
  console.log('your-custom-event-name', data)
})
