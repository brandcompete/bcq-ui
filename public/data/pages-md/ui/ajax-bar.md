The <code>ajax-bar</code> <a href="/ui" v-link>component</a> is a thin line at the top or bottom of the page that
shows activity while requests run, as on YouTube or GitHub. Place one in the app and drive it through the
<code>bc-ajax-bar:start</code> and <code>bc-ajax-bar:stop</code> <a href="/api/event-bus" v-link>event bus</a> events, for example from axios
interceptors, or through its methods. It counts parallel requests, stays hidden for quick ones
(<code>skip-delay</code>) and creeps forward until the last one is done. It is decorative, so keep your own
<a href="/ui/circular-progress" v-link>loading states</a> for screen readers. This site runs one for its page loads.
