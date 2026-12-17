The <code>chat-message</code> component is one bubble of a chat or comment thread, for support widgets and AI
assistants: received messages on the left, <code>sent</code> ones on the right. Several messages of one sender form a
group with <code>first</code> and <code>last</code>: the name on the first, the <a href="/ui/avatar" v-link>avatar</a> on the
last, joined corners in between. It shows a time and a delivery <code>status</code> (with Retry on errors), plain text or
sanitized <code>html</code>, and an <code>actions</code> slot for reactions. <code>&lt;bc-chat-typing&gt;</code> is the
"…" bubble while someone types. Put both in a <code>role="log"</code> element, so screen readers announce new messages.
