// the file helpers of <bc-upload>: type checks, icons by kind, sizes, image shrinking and reading dropped folders

// the icons for the kinds of files (mdi names), merged under the file-icons prop
export const DEFAULT_FILE_ICONS = {
  image: 'file-image',
  pdf: 'file-pdf-box',
  video: 'file-video',
  audio: 'file-music',
  archive: 'folder-zip',
  word: 'file-word',
  excel: 'file-excel',
  powerpoint: 'file-powerpoint',
  text: 'file-document',
  code: 'file-code'
}

// image types a canvas can write back (gif would lose its animation, svg has no pixels)
const RESIZABLE_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp'
]

const KINDS = [
  ['pdf', /^application\/pdf$/, /\.pdf$/],
  ['image', /^image\//, /\.(png|jpe?g|gif|webp|avif|svg|bmp|heic)$/],
  ['video', /^video\//, /\.(mp4|mov|webm|mkv|avi)$/],
  ['audio', /^audio\//, /\.(mp3|wav|ogg|flac|m4a|aac)$/],
  ['archive', /(zip|rar|7z|tar|gzip|compressed)/, /\.(zip|rar|7z|tar|gz|tgz|bz2)$/],
  ['word', /(msword|wordprocessingml|opendocument\.text)/, /\.(docx?|odt|rtf)$/],
  ['excel', /(ms-excel|spreadsheetml|opendocument\.spreadsheet|text\/csv)/, /\.(xlsx?|ods|csv)$/],
  ['powerpoint', /(ms-powerpoint|presentationml|opendocument\.presentation)/, /\.(pptx?|odp)$/],
  ['code', /(json|javascript|xml|html|css|typescript)/, /\.(json|js|mjs|ts|xml|html?|css|vue|py|java|c|cpp|cs|go|rb|php|sh|ya?ml)$/],
  ['text', /^text\//, /\.(txt|md|log)$/]
]

// the kind of a file (a key of DEFAULT_FILE_ICONS), from its type, else its extension; null for anything else
export function fileKind (file) {
  const type = (file.type || '').toLowerCase()
  const name = (file.name || '').toLowerCase()
  const kind = KINDS.find(([, typePattern, namePattern]) => (type && typePattern.test(type)) || namePattern.test(name))
  return kind ? kind[0] : null
}

// whether a file matches the accepted types: mime types (image/png), wildcards (image/*) or extensions (.pdf), as in the
// accept attribute; nothing given accepts everything
export function isAllowedType (file, accepted) {
  if (!accepted || !accepted.length) {
    return true
  }
  const type = (file.type || '').toLowerCase()
  const name = (file.name || '').toLowerCase()
  return accepted.some(pattern => {
    const value = String(pattern).trim().toLowerCase()
    if (value.startsWith('.')) {
      return name.endsWith(value)
    }
    if (value.endsWith('/*')) {
      return type.startsWith(value.slice(0, -1))
    }
    return type === value
  })
}

// a byte count with its unit (units: the sizes prop, from Bytes up in steps of 1024)
export function formatBytes (bytes, units, decimals = 2) {
  if (!bytes) {
    return `0 ${units[0]}`
  }
  const index = Math.min(units.length - 1, Math.floor(Math.log(bytes) / Math.log(1024)))
  return `${parseFloat((bytes / Math.pow(1024, index)).toFixed(decimals))} ${units[index]}`
}

// the same file, as far as adding it twice goes
export function fileKey (file) {
  return `${file.name}|${file.size}|${file.lastModified}`
}

// an image scaled down so its longer side is at most maxDimension px, as a new File of the same name and type; other
// files, smaller images and browsers without createImageBitmap give the file back unchanged
export function resizeImage (file, maxDimension, quality) {
  if (!maxDimension || !RESIZABLE_TYPES.includes(file.type) || typeof createImageBitmap === 'undefined') {
    return Promise.resolve(file)
  }
  return createImageBitmap(file).then(bitmap => {
    const scale = Math.min(1, maxDimension / Math.max(bitmap.width, bitmap.height))
    if (scale === 1) {
      bitmap.close()
      return file
    }
    const canvas = document.createElement('canvas')
    canvas.width = Math.round(bitmap.width * scale)
    canvas.height = Math.round(bitmap.height * scale)
    const context = canvas.getContext('2d')
    context.imageSmoothingQuality = 'high'
    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
    bitmap.close()
    return new Promise(resolve => {
      canvas.toBlob(blob => {
        resolve(blob ? new File([blob], file.name, { type: blob.type, lastModified: file.lastModified }) : file)
      }, file.type, quality)
    })
  }).catch(() => file)
}

// a dropped file or folder entry as a list of { file, path } (folders read recursively; a folder's reader gives its
// entries in batches until an empty one)
function readEntry (entry) {
  if (entry.isFile) {
    return new Promise(resolve => {
      entry.file(file => resolve([{ file, path: entry.fullPath.replace(/^\//, '') }]), () => resolve([]))
    })
  }
  if (!entry.isDirectory) {
    return Promise.resolve([])
  }
  const reader = entry.createReader()
  const children = []
  return new Promise(resolve => {
    const next = () => {
      reader.readEntries(batch => {
        if (!batch.length) {
          resolve(children)
          return
        }
        children.push(...batch)
        next()
      }, () => resolve(children))
    }
    next()
  }).then(entries => Promise.all(entries.map(readEntry))).then(lists => lists.flat())
}

// the files of a drop as { file, path }: dropped folders are read with their contents (the entries must be taken
// during the drop event, so this is called from its handler)
export function droppedFiles (dataTransfer) {
  const items = Array.from(dataTransfer.items || [])
  const entries = items.map(item => item.kind === 'file' && item.webkitGetAsEntry ? item.webkitGetAsEntry() : null)
  if (!entries.some(entry => entry && entry.isDirectory)) {
    return Promise.resolve(Array.from(dataTransfer.files || []).map(file => ({ file, path: null })))
  }
  return Promise.all(entries.map(entry => entry ? readEntry(entry) : [])).then(lists => lists.flat())
}
