The <code>chord-diagram</code> <a href="/ui" v-link>UI component</a> draws the fingering of a chord as a sharp SVG at
any size, from the shorthand guitarists use: <code>frets="x32010"</code> is a C major. It shows finger numbers, finds
barres on its own and moves up the neck when the chord does. The number of strings follows the chord, so ukulele, bass
and 7- and 8-string guitars work too, in upright, horizontal and left-handed layouts. With <code>playable</code> a button
strums the chord, without any audio files. <code>download()</code> saves the diagram as a PNG, JPEG or SVG file.
