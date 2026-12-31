// the 3D engine for <bc-model-viewer> (its engine prop), an optional import of its own that is part of no bundle: all of
// the viewer's three.js code. The app installs three itself. Copied to lib/ as it is (bcq-cli/model-viewer-engine.cjs),
// so it imports nothing but three. Each format's loader is only loaded when a file needs it
import {
  AxesHelper,
  Box3,
  Color,
  DirectionalLight,
  DoubleSide,
  Euler,
  GridHelper,
  Group,
  HemisphereLight,
  LoaderUtils,
  LoadingManager,
  MathUtils,
  Mesh,
  MeshStandardMaterial,
  NeutralToneMapping,
  PerspectiveCamera,
  PMREMGenerator,
  Quaternion,
  Scene,
  Vector3,
  WebGLRenderer
} from 'three'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'

// where the camera looks from, in degrees: around the model, and up or down
const VIEWS = {
  front: [0, 0],
  back: [180, 0],
  left: [-90, 0],
  right: [90, 0],
  top: [0, -90],
  bottom: [0, 90],
  '3d': [35, -25]
}

const FIELD_OF_VIEW = 30
// room around a fitted model
const FIT_MARGIN = 1.12
// of the model's radius
const MIN_DISTANCE = 0.02
const MAX_DISTANCE = 60
const ANIMATION = 350
// degrees per second
const AUTO_ROTATE_SPEED = 14
const MAX_PIXEL_RATIO = 2
// the longer side of an exported image: phones refuse larger canvases
const MAX_OUTPUT = 4096
const OLD_MATERIALS = 'KHR_materials_pbrSpecularGlossiness'
const DEFAULT_COLOR = '#b4bac4'
// readable on the light and the dark theme
const GRID_COLOR = '#808080'
const AXIS_COLORS = ['#e5484d', '#30a46c', '#3b82f6']
// an address that gives nothing: a file that isn't there must not be asked for on the site's server
const NOTHING = 'data:,'

const X_AXIS = new Vector3(1, 0, 0)
const Y_AXIS = new Vector3(0, 1, 0)
const Z_AXIS = new Vector3(0, 0, 1)

const fail = (code, details = {}) => Object.assign(new Error(`The 3D model could not be shown (${code})`), { code, ...details })
const aborted = () => Object.assign(new Error('Aborted'), { name: 'AbortError', code: 'aborted' })
// not the numbers of the browser's own errors
const hasCode = error => typeof error.code === 'string'
const checkAborted = signal => {
  if (signal && signal.aborted) {
    throw aborted()
  }
}

const decode = text => {
  try {
    return decodeURIComponent(text)
  } catch (error) {
    return text
  }
}
// 'C:\models\wood%20dark.png?v=2' -> 'wood dark.png'
const baseName = path => decode(String(path).split(/[?#]/)[0].split(/[\\/]/).pop())
const extensionOf = name => (/\.([a-z0-9]+)$/i.exec(name) || ['', ''])[1].toLowerCase()
const isAddress = uri => /^(data|blob):/i.test(uri)

// ---- reading files

const looksLikeStl = buffer => {
  if (buffer.byteLength >= 84 && 84 + new DataView(buffer).getUint32(80, true) * 50 === buffer.byteLength) {
    return true
  }
  return /^\s*solid[\s\S]*facet/.test(new TextDecoder().decode(new Uint8Array(buffer, 0, Math.min(buffer.byteLength, 4096))))
}

// by the content, so an address without an ending works and an error page named .glb is noticed
const detectFormat = (buffer, name) => {
  const head = new TextDecoder().decode(new Uint8Array(buffer, 0, Math.min(buffer.byteLength, 65536))).replace(/^\uFEFF/, '')
  if (head.startsWith('glTF')) {
    return 'glb'
  }
  if (/^\s*\{/.test(head)) {
    return 'gltf'
  }
  if (looksLikeStl(buffer)) {
    return 'stl'
  }
  return /^\s*v\s+[-+.\d]/m.test(head) || (extensionOf(name) === 'obj' && !/^\s*</.test(head)) ? 'obj' : null
}

const download = (url, signal, onProgress) => fetch(url, { signal }).then(response => {
  if (!response.ok) {
    throw fail('network', { status: response.status })
  }
  // compressed on the way: the length is the one of the compressed data, no share can be told
  const total = response.headers.get('content-encoding') ? 0 : Number(response.headers.get('content-length')) || 0
  if (!response.body) {
    return response.arrayBuffer()
  }
  const reader = response.body.getReader()
  const parts = []
  let loaded = 0
  const read = () => reader.read().then(({ done, value }) => {
    if (done) {
      return new Blob(parts).arrayBuffer()
    }
    parts.push(value)
    loaded += value.length
    onProgress({ loaded, total: total || null, percent: total ? Math.min(100, Math.round(loaded / total * 100)) : null })
    return read()
  })
  return read()
}).catch(error => {
  throw error.name === 'AbortError' || hasCode(error) ? error : fail('network', { cause: error })
})

// { name, buffer, url } or { name, buffer, files } of a url, a file or several files that belong together
const readSource = (source, signal, onProgress) => {
  if (typeof source === 'string') {
    // absolute, for the files it refers to
    const url = new URL(source, document.baseURI).href
    return download(url, signal, onProgress).then(buffer => ({ name: baseName(url), buffer, url }))
  }
  const files = source instanceof Blob ? [source] : Array.from(source || [])
  const main = ['gltf', 'glb', 'obj', 'stl'].map(type => files.find(file => extensionOf(file.name || '') === type)).find(Boolean) || (files.length === 1 ? files[0] : null)
  if (!main) {
    return Promise.reject(fail('format', { files: files.map(file => file.name) }))
  }
  return main.arrayBuffer().then(buffer => ({ name: main.name || '', buffer, files }), error => {
    throw fail('failed', { cause: error })
  })
}

// ---- the files a model refers to

// finds them: beside the model's address, or among the given files by name. Collects the ones that aren't there
const createResources = ({ url, files }) => {
  const manager = new LoadingManager()
  const missing = new Set()
  const urls = new Map()
  const find = path => {
    const name = baseName(path).toLowerCase()
    return files.find(file => (file.name || '').toLowerCase() === name)
  }
  const objectUrl = file => {
    if (!urls.has(file)) {
      urls.set(file, URL.createObjectURL(file))
    }
    return urls.get(file)
  }
  if (files) {
    manager.setURLModifier(path => {
      if (isAddress(path)) {
        return path
      }
      const file = find(path)
      if (!file) {
        missing.add(baseName(path))
        return NOTHING
      }
      return objectUrl(file)
    })
  }
  manager.onError = path => {
    if (!isAddress(path)) {
      missing.add(baseName(path))
      return
    }
    // a given file the browser can't read as an image
    urls.forEach((address, file) => {
      if (address === path) {
        missing.add(file.name)
      }
    })
  }
  return {
    manager,
    missing,
    base: url ? LoaderUtils.extractUrlBase(url.split(/[?#]/)[0]) : '',
    has: path => !files || !!find(path),
    // null when it isn't there
    text (path, signal) {
      if (files) {
        // renamed, but the only one: it belongs to the model
        const materials = files.filter(file => extensionOf(file.name || '') === 'mtl')
        const file = find(path) || (materials.length === 1 ? materials[0] : null)
        return file ? file.text() : Promise.resolve(null)
      }
      return fetch(new URL(path.replace(/\\/g, '/'), url), { signal }).then(response => response.ok ? response.text() : null).catch(error => {
        checkAborted(signal)
        return null
      })
    },
    // runs the start of a parse, and waits for every file it asked for (textures load on their own)
    settle (parse) {
      const done = new Promise(resolve => {
        manager.onLoad = resolve
      })
      manager.itemStart('model')
      return Promise.resolve().then(parse).then(object => {
        manager.itemEnd('model')
        return done.then(() => object)
      })
    },
    release () {
      urls.forEach(address => URL.revokeObjectURL(address))
      urls.clear()
    }
  }
}

// ---- the formats: each gives an object of three.js

const readGltfJson = (buffer, format) => {
  const bytes = format === 'glb' ? new Uint8Array(buffer, 20, new DataView(buffer).getUint32(12, true)) : new Uint8Array(buffer)
  return JSON.parse(new TextDecoder().decode(bytes))
}

// materials of older files (many on Sketchfab), which three.js no longer reads and would show white: near enough in the
// current form. The plugins are created before anything is read from the json
const readOldMaterials = parser => {
  (parser.json.materials || []).forEach(material => {
    const old = (material.extensions || {})[OLD_MATERIALS]
    if (old) {
      const { diffuseFactor, diffuseTexture, glossinessFactor = 1 } = old
      material.pbrMetallicRoughness = {
        ...(diffuseFactor ? { baseColorFactor: diffuseFactor } : {}),
        ...(diffuseTexture ? { baseColorTexture: diffuseTexture } : {}),
        metallicFactor: 0,
        roughnessFactor: 1 - glossinessFactor
      }
    }
  })
  return { name: OLD_MATERIALS }
}

const parseGltf = ({ buffer, format }, resources) => {
  const json = readGltfJson(buffer, format)
  const used = json.extensionsUsed || []
  const compression = used.find(name => name === 'KHR_draco_mesh_compression') || (json.extensionsRequired || []).find(name => /meshopt|texture_basisu/.test(name))
  if (compression) {
    throw fail('compressed', { extension: compression })
  }
  // without its geometry there is nothing to show; without a texture there is
  const lost = (json.buffers || []).map(({ uri }) => uri).filter(uri => uri && !isAddress(uri) && !resources.has(uri))
  if (lost.length) {
    throw fail('missing', { files: lost.map(baseName) })
  }
  return import('three/addons/loaders/GLTFLoader.js').then(({ GLTFLoader }) => new Promise((resolve, reject) => {
    new GLTFLoader(resources.manager).register(readOldMaterials).parse(buffer, resources.base, gltf => resolve(gltf.scene || gltf.scenes[0]), error => {
      reject(resources.missing.size ? fail('missing', { files: Array.from(resources.missing), cause: error }) : error)
    })
  }))
}

const parseObj = ({ buffer }, resources, signal) => {
  const text = new TextDecoder().decode(buffer)
  const names = Array.from(new Set(Array.from(text.matchAll(/^\s*mtllib\s+(.+?)\s*$/gm), match => match[1])))
  const loadMaterials = Promise.all(names.map(name => resources.text(name, signal).then(content => {
    if (content === null) {
      resources.missing.add(baseName(name))
    }
    return content || ''
  })))
  return Promise.all([
    import('three/addons/loaders/OBJLoader.js'),
    import('three/addons/loaders/MTLLoader.js'),
    loadMaterials
  ]).then(([{ OBJLoader }, { MTLLoader }, materials]) => {
    const loader = new OBJLoader(resources.manager)
    const library = materials.join('\n')
    if (library.trim()) {
      const creator = new MTLLoader(resources.manager).parse(library, resources.base)
      creator.preload()
      loader.setMaterials(creator)
    }
    const object = loader.parse(text)
    object.traverse(child => {
      if (child.isMesh && !library.trim()) {
        const old = [].concat(child.material)
        child.material = defaultMaterial(old.some(material => material.vertexColors))
        old.forEach(material => material.dispose())
      }
    })
    return object
  })
}

const parseStl = ({ buffer }) => import('three/addons/loaders/STLLoader.js').then(({ STLLoader }) => {
  const geometry = new STLLoader().parse(buffer)
  return new Mesh(geometry, defaultMaterial(geometry.hasAttribute('color')))
})

const PARSERS = {
  glb: parseGltf,
  gltf: parseGltf,
  obj: parseObj,
  stl: parseStl
}

// for files without materials; double sided, as many of them have faces the wrong way round
const defaultMaterial = vertexColors => new MeshStandardMaterial({
  color: vertexColors ? '#ffffff' : DEFAULT_COLOR,
  metalness: 0.1,
  roughness: 0.55,
  side: DoubleSide,
  vertexColors
})

const materialsOf = object => {
  const materials = new Set()
  object.traverse(child => [].concat(child.material || []).forEach(material => materials.add(material)))
  return Array.from(materials)
}

// frees the graphics memory: three.js only does it when told
const disposeObject = object => {
  const textures = new Set()
  object.traverse(child => {
    if (child.geometry) {
      child.geometry.dispose()
    }
    if (child.skeleton) {
      child.skeleton.dispose()
    }
    if (child.isInstancedMesh) {
      child.dispose()
    }
  })
  materialsOf(object).forEach(material => {
    Object.values(material).filter(value => value && value.isTexture).forEach(texture => textures.add(texture))
    material.dispose()
  })
  textures.forEach(texture => {
    texture.dispose()
    // image bitmaps (glTF) are kept until they are closed
    if (texture.image && typeof texture.image.close === 'function') {
      texture.image.close()
    }
  })
}

const loadObject = (source, signal, onProgress) => readSource(source, signal, onProgress).then(file => {
  checkAborted(signal)
  const format = detectFormat(file.buffer, file.name)
  if (!format) {
    throw fail('format', { files: [file.name] })
  }
  const resources = createResources(file)
  const parsing = resources.settle(() => PARSERS[format]({ ...file, format }, resources, signal))
  parsing.catch(() => {}).then(resources.release)
  return parsing.then(object => {
    if (signal && signal.aborted) {
      disposeObject(object)
      throw aborted()
    }
    return { object, format, name: file.name, missing: Array.from(resources.missing) }
  })
}).catch(error => {
  checkAborted(signal)
  throw hasCode(error) ? error : fail('failed', { cause: error })
})

// ---- the viewer

// without the noise of the files' short numbers (1.9800000190734863)
const rounded = value => Number(value.toPrecision(6))

// 1, 2 or 5 times a power of ten
const niceStep = value => {
  const power = 10 ** Math.floor(Math.log10(value))
  return [1, 2, 5, 10].map(factor => factor * power).find(step => step >= value * 0.999)
}

const viewQuaternion = name => {
  const [yaw, pitch] = VIEWS[name] || VIEWS['3d']
  return new Quaternion().setFromEuler(new Euler(MathUtils.degToRad(pitch), MathUtils.degToRad(yaw), 0, 'YXZ'))
}

// puts a canvas into the container and gives the functions to use it. It draws only when something changed, and only
// while it can be seen
export const createModelViewer = (container, options = {}) => {
  const settings = { autoRotate: false, axes: false, grid: false, paused: false, up: 'auto', upright: false, wireframe: false, ...options }
  let renderer
  try {
    renderer = new WebGLRenderer({ alpha: true, antialias: true })
  } catch (error) {
    throw fail('webgl', { cause: error })
  }
  renderer.toneMapping = NeutralToneMapping
  renderer.setClearColor(new Color('#000000'), 0)
  const canvas = renderer.domElement
  canvas.style.cssText = 'display: block; width: 100%; height: 100%'
  container.appendChild(canvas)

  const scene = new Scene()
  const camera = new PerspectiveCamera(FIELD_OF_VIEW)
  // follows the camera, so no side is ever dark
  const headlight = new DirectionalLight('#ffffff', 1.1)
  scene.add(headlight, new HemisphereLight('#ffffff', '#8d8d8d', 0.45))

  // the camera looks at target from distance; orientation is the camera's
  const position = { target: new Vector3(), orientation: viewQuaternion('3d'), distance: 5 }
  const size = { width: 0, height: 0 }
  let environment = null
  // { object, turned, holder, format, materials, box, half, radius }: turned stands the file's up axis upright, holder
  // moves the middle to 0, 0, 0
  let model = null
  let grid = null
  let axes = null
  let tween = null
  // nothing was moved since the model was fitted: it is fitted again when the size changes
  let fitted = true
  let visible = true
  let frame = null
  let lastTime = null
  let disposed = false

  const updateEnvironment = () => {
    if (environment) {
      environment.dispose()
    }
    const generator = new PMREMGenerator(renderer)
    const room = new RoomEnvironment()
    environment = generator.fromScene(room, 0.04)
    scene.environment = environment.texture
    scene.environmentIntensity = 0.6
    room.dispose()
    generator.dispose()
  }

  const placeCamera = () => {
    const { target, orientation, distance } = position
    const radius = model ? model.radius : 1
    camera.quaternion.copy(orientation)
    camera.position.set(0, 0, distance).applyQuaternion(orientation).add(target)
    // as close around the model and the grid as possible, for the precision of the depth
    const away = camera.position.length()
    camera.far = away + radius * 4
    camera.near = Math.max(away - radius * 4, Math.min(distance, radius) / 100)
    camera.aspect = size.width / size.height || 1
    camera.updateProjectionMatrix()
    headlight.position.set(0.5, 0.8, 1).applyQuaternion(orientation)
  }

  const render = () => {
    placeCamera()
    renderer.render(scene, camera)
  }

  const isRotating = () => settings.autoRotate && !settings.paused && !!model

  const step = time => {
    frame = null
    const elapsed = lastTime === null ? 0 : Math.min(100, time - lastTime)
    lastTime = time
    if (tween) {
      tween.start = tween.start === null ? time : tween.start
      const share = Math.min(1, (time - tween.start) / ANIMATION)
      const eased = 1 - (1 - share) ** 3
      position.orientation.slerpQuaternions(tween.from.orientation, tween.to.orientation, eased)
      position.target.lerpVectors(tween.from.target, tween.to.target, eased)
      position.distance = tween.from.distance * (tween.to.distance / tween.from.distance) ** eased
      if (share === 1) {
        tween = null
      }
    } else if (isRotating()) {
      position.orientation.premultiply(new Quaternion().setFromAxisAngle(Y_AXIS, -MathUtils.degToRad(AUTO_ROTATE_SPEED) * elapsed / 1000)).normalize()
    }
    render()
    if (tween || isRotating()) {
      requestRender()
    } else {
      lastTime = null
    }
  }

  const requestRender = () => {
    if (frame === null && visible && !disposed && size.width && size.height) {
      frame = requestAnimationFrame(step)
    }
  }

  const goTo = (to, animate) => {
    tween = null
    if (animate && model && visible) {
      const from = { target: position.target.clone(), orientation: position.orientation.clone(), distance: position.distance }
      tween = { from, to, start: null }
    } else {
      position.target.copy(to.target)
      position.orientation.copy(to.orientation)
      position.distance = to.distance
    }
    requestRender()
  }

  // where the whole model is just visible, seen from orientation
  const fittedDistance = orientation => {
    const height = Math.tan(MathUtils.degToRad(FIELD_OF_VIEW / 2))
    const width = height * (size.width / size.height || 1)
    const { x, y, z } = model.half
    const back = orientation.clone().invert()
    const distances = [-1, 1].flatMap(a => [-1, 1].flatMap(b => [-1, 1].map(c => {
      const corner = new Vector3(x * a, y * b, z * c).applyQuaternion(back)
      return Math.max(Math.abs(corner.x) / width, Math.abs(corner.y) / height) * FIT_MARGIN + corner.z
    })))
    return Math.max(...distances)
  }

  // turning on its own, the model has to fit from every side
  const fittedPosition = orientation => {
    const turns = settings.autoRotate ? [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11] : [0]
    const distances = turns.map(turn => fittedDistance(new Quaternion().setFromAxisAngle(Y_AXIS, turn * Math.PI / 6).multiply(orientation)))
    return { target: new Vector3(), orientation: orientation.clone(), distance: Math.max(...distances) }
  }

  const fitTo = (orientation, animate) => {
    if (!model) {
      position.orientation.copy(orientation)
      return
    }
    goTo(fittedPosition(orientation), animate)
    fitted = true
  }

  // where a running animation ends, else where the camera is
  const currentOrientation = () => tween ? tween.to.orientation : position.orientation

  // the same direction without the roll
  const levelled = orientation => {
    const euler = new Euler().setFromQuaternion(orientation, 'YXZ')
    return new Quaternion().setFromEuler(new Euler(euler.x, euler.y, 0, 'YXZ'))
  }

  const startMoving = () => {
    tween = null
    fitted = false
    requestRender()
  }

  const removeHelper = helper => {
    if (helper) {
      helper.removeFromParent()
      helper.dispose()
    }
  }

  const updateHelpers = () => {
    removeHelper(grid)
    removeHelper(axes)
    grid = null
    axes = null
    if (!model) {
      return
    }
    if (settings.grid) {
      const width = Math.max(model.half.x, model.half.z) * 2 || model.radius
      const cell = niceStep(width / 8)
      const cells = 2 * Math.ceil(width * 0.85 / cell)
      grid = new GridHelper(cell * cells, cells, GRID_COLOR, GRID_COLOR)
      Object.assign(grid.material, { transparent: true, opacity: 0.4, depthWrite: false, toneMapped: false })
      // just below the model, or its bottom would flicker
      grid.position.y = -model.half.y - model.radius * 0.002
      scene.add(grid)
    }
    if (settings.axes) {
      // the file's own axes, at the corner where all its coordinates are lowest
      axes = new AxesHelper(model.radius * 0.8)
      axes.setColors(...AXIS_COLORS.map(color => new Color(color)))
      axes.material.toneMapped = false
      axes.position.copy(model.box.min)
      model.turned.add(axes)
    }
  }

  const updateWireframe = () => {
    if (model) {
      model.materials.forEach(({ material, wireframe }) => {
        material.wireframe = settings.wireframe || wireframe
      })
    }
  }

  // STL files come from CAD and 3D printing, where z is up
  const standUp = () => {
    const isZ = settings.up === 'z' || (settings.up !== 'y' && model.format === 'stl')
    model.turned.rotation.x = isZ ? -Math.PI / 2 : 0
    const { x, y, z } = model.box.getSize(new Vector3()).multiplyScalar(0.5)
    model.half = isZ ? new Vector3(x, z, y) : new Vector3(x, y, z)
    const middle = model.box.getCenter(new Vector3())
    model.holder.position.copy(middle.applyEuler(model.turned.rotation)).negate()
  }

  const clear = () => {
    tween = null
    if (model) {
      removeHelper(grid)
      removeHelper(axes)
      grid = null
      axes = null
      model.holder.removeFromParent()
      disposeObject(model.object)
      model = null
      requestRender()
    }
  }

  // what the file contains; throws for one with nothing to see
  const show = ({ object, format, name, missing }, view) => {
    let meshes = 0
    let triangles = 0
    object.traverse(child => {
      if (child.isLight) {
        // the viewer has its own
        child.visible = false
      }
      if (child.isMesh) {
        const { index, attributes } = child.geometry
        const count = index ? index.count : attributes.position ? attributes.position.count : 0
        meshes += 1
        triangles += Math.floor(count / 3) * (child.isInstancedMesh ? child.count : 1)
      }
    })
    const box = new Box3().setFromObject(object)
    const dimensions = box.getSize(new Vector3())
    const radius = dimensions.length() / 2
    if (box.isEmpty() || !(radius > 0) || !Number.isFinite(radius)) {
      disposeObject(object)
      throw fail('empty')
    }
    clear()
    const turned = new Group()
    const holder = new Group()
    turned.add(object)
    holder.add(turned)
    scene.add(holder)
    model = {
      object,
      turned,
      holder,
      format,
      box,
      radius,
      materials: materialsOf(object).filter(material => 'wireframe' in material).map(material => ({ material, wireframe: material.wireframe }))
    }
    standUp()
    updateWireframe()
    updateHelpers()
    fitTo(viewQuaternion(view), false)
    return { name, format, meshes, triangles, size: { x: rounded(dimensions.x), y: rounded(dimensions.y), z: rounded(dimensions.z) }, missing }
  }

  const resize = () => {
    const { clientWidth: width, clientHeight: height } = container
    if (!width || !height) {
      Object.assign(size, { width: 0, height: 0 })
      return
    }
    Object.assign(size, { width, height })
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, MAX_PIXEL_RATIO))
    renderer.setSize(width, height, false)
    if (model && fitted) {
      goTo(fittedPosition(currentOrientation()), false)
    }
    // at once: a resized canvas is empty until it is drawn
    if (frame !== null) {
      cancelAnimationFrame(frame)
      frame = null
    }
    render()
    if (tween || isRotating()) {
      requestRender()
    }
  }

  const onRestored = () => {
    updateEnvironment()
    requestRender()
  }
  canvas.addEventListener('webglcontextrestored', onRestored)
  updateEnvironment()

  const resizeObserver = new ResizeObserver(() => resize())
  resizeObserver.observe(container)
  const visibilityObserver = new IntersectionObserver(entries => {
    visible = entries[entries.length - 1].isIntersecting
    lastTime = null
    if (visible) {
      requestRender()
    } else if (frame !== null) {
      cancelAnimationFrame(frame)
      frame = null
    }
  })
  visibilityObserver.observe(container)
  resize()

  const viewer = {
    // a url, a file or several files; a Promise of what was loaded, rejected with an error whose code says why
    load: (source, { signal, onProgress = () => {}, view = '3d' } = {}) => loadObject(source, signal, onProgress).then(result => {
      if (disposed) {
        disposeObject(result.object)
        throw aborted()
      }
      return show(result, view)
    }),
    clear,
    set (values) {
      const changed = name => name in values && values[name] !== settings[name]
      const helpers = changed('grid') || changed('axes')
      const [wireframe, up, upright, rotating] = ['wireframe', 'up', 'upright', 'autoRotate'].map(changed)
      Object.assign(settings, values)
      if (model && up) {
        standUp()
        fitTo(currentOrientation(), false)
      }
      if (helpers || up) {
        updateHelpers()
      }
      if (wireframe) {
        updateWireframe()
      }
      if (upright && settings.upright) {
        goTo({ target: position.target.clone(), orientation: levelled(currentOrientation()), distance: tween ? tween.to.distance : position.distance }, values.animate)
      }
      if (rotating && settings.autoRotate && model && fitted) {
        fitTo(currentOrientation(), values.animate)
      }
      lastTime = null
      requestRender()
    },
    // by pixels: the model follows the pointer
    rotate (x, y) {
      startMoving()
      const speed = Math.PI / Math.max(1, Math.min(size.width, size.height))
      if (settings.upright) {
        const euler = new Euler().setFromQuaternion(position.orientation, 'YXZ')
        const pitch = MathUtils.clamp(euler.x - y * speed, -Math.PI / 2, Math.PI / 2)
        position.orientation.setFromEuler(new Euler(pitch, euler.y - x * speed, 0, 'YXZ'))
        return
      }
      position.orientation
        .multiply(new Quaternion().setFromAxisAngle(Y_AXIS, -x * speed))
        .multiply(new Quaternion().setFromAxisAngle(X_AXIS, -y * speed))
        .normalize()
    },
    // in degrees, clockwise as seen
    roll (degrees) {
      if (!settings.upright) {
        startMoving()
        position.orientation.multiply(new Quaternion().setFromAxisAngle(Z_AXIS, MathUtils.degToRad(degrees))).normalize()
      }
    },
    // by pixels
    pan (x, y) {
      startMoving()
      const unit = 2 * position.distance * Math.tan(MathUtils.degToRad(FIELD_OF_VIEW / 2)) / (size.height || 1)
      position.target.add(new Vector3(-x * unit, y * unit, 0).applyQuaternion(position.orientation))
    },
    // 2 is twice as large; the point at (pixels from the middle) stays where it is
    zoom (factor, at = { x: 0, y: 0 }) {
      startMoving()
      const radius = model ? model.radius : 1
      const distance = MathUtils.clamp(position.distance / factor, radius * MIN_DISTANCE, radius * MAX_DISTANCE)
      const share = 1 - distance / position.distance
      viewer.pan(-at.x * share, -at.y * share)
      position.distance = distance
    },
    fit: animate => fitTo(currentOrientation(), animate),
    setView: (name, animate) => fitTo(viewQuaternion(name), animate),
    // what is shown as a canvas, scale times its size, on a CSS color or 'transparent'
    toCanvas (scale = 1, background = 'transparent') {
      const { width, height } = size
      if (!model || !width || !height) {
        return null
      }
      const ratio = Math.min(scale, MAX_OUTPUT / Math.max(width, height))
      const output = document.createElement('canvas')
      output.width = Math.round(width * ratio)
      output.height = Math.round(height * ratio)
      const context = output.getContext('2d')
      if (background !== 'transparent') {
        context.fillStyle = background
        context.fillRect(0, 0, output.width, output.height)
      }
      const before = renderer.getPixelRatio()
      renderer.setPixelRatio(ratio)
      renderer.setSize(width, height, false)
      render()
      // in the same task: the browser empties the canvas after it
      context.drawImage(canvas, 0, 0, output.width, output.height)
      renderer.setPixelRatio(before)
      renderer.setSize(width, height, false)
      render()
      return output
    },
    // for checks: what is in the graphics memory
    memory: () => ({ ...renderer.info.memory }),
    dispose () {
      disposed = true
      if (frame !== null) {
        cancelAnimationFrame(frame)
      }
      resizeObserver.disconnect()
      visibilityObserver.disconnect()
      canvas.removeEventListener('webglcontextrestored', onRestored)
      clear()
      environment.dispose()
      renderer.dispose()
      // browsers allow only a few contexts at a time and free them late
      renderer.forceContextLoss()
      canvas.remove()
    }
  }
  return viewer
}

export default { createModelViewer }
