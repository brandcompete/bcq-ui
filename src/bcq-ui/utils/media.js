// shared by <bc-audio-player> and <bc-video-player>: time formatting, the skip icons, chapters and the Media Session
// (lock screen, media keys). both also keep one player of the app playing through the bus event 'bc-media:play'
// ({ id }), written out in the components, where the docs check finds bus events

// the skip amounts with an icon of their own (rewind-10, fast-forward-30, ...)
const SKIP_ICONS = [5, 10, 15, 30, 45, 60]

const SESSION_ACTIONS = ['play', 'pause', 'previoustrack', 'nexttrack', 'seekbackward', 'seekforward', 'seekto']

// 75 -> 1:15, 3725 -> 1:02:05
export const formatTime = value => {
  const total = Math.max(Math.floor(Number(value) || 0), 0)
  const hours = Math.floor(total / 3600)
  const minutes = Math.floor(total % 3600 / 60)
  const seconds = String(total % 60).padStart(2, '0')
  return hours ? `${hours}:${String(minutes).padStart(2, '0')}:${seconds}` : `${minutes}:${seconds}`
}

// 'Back {seconds} seconds' with { seconds: 10 }
export const fillTemplate = (text, values) => String(text).replace(/\{(\w+)\}/g, (match, key) => values[key] !== undefined ? values[key] : match)

export const skipIcon = (name, seconds) => SKIP_ICONS.includes(seconds) ? `${name}-${seconds}` : name

// chapters in time order, the times as numbers
export const sortChapters = chapters => (chapters || [])
  .map(chapter => ({ ...chapter, time: Number(chapter.time) || 0 }))
  .sort((a, b) => a.time - b.time)

// the chapter a time is in (a little ahead, so a jump to a chapter's start counts as in it)
export const chapterAt = (chapters, time) => chapters.filter(chapter => chapter.time <= time + 0.25).pop() || null

const hasMediaSession = () => typeof navigator !== 'undefined' && !!navigator.mediaSession

// metadata: { title, artist, album, artwork (an image url) }; handlers: action -> function or null
export const setMediaSession = (metadata, handlers) => {
  if (!hasMediaSession()) {
    return false
  }
  const session = navigator.mediaSession
  if (typeof window.MediaMetadata === 'function') {
    session.metadata = new window.MediaMetadata({
      title: metadata.title || '',
      artist: metadata.artist || '',
      album: metadata.album || '',
      artwork: metadata.artwork ? [{ src: new URL(metadata.artwork, document.baseURI).href }] : []
    })
  }
  SESSION_ACTIONS.forEach(action => {
    try {
      session.setActionHandler(action, handlers[action] || null)
    } catch (error) {
      // an action the browser doesn't know
    }
  })
  return true
}

export const clearMediaSession = () => {
  if (!hasMediaSession()) {
    return
  }
  navigator.mediaSession.metadata = null
  SESSION_ACTIONS.forEach(action => {
    try {
      navigator.mediaSession.setActionHandler(action, null)
    } catch (error) {
      // an action the browser doesn't know
    }
  })
}
