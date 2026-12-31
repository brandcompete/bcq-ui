/*
 * Draws the docs site's 3D models for <bc-model-viewer> with three.js and writes them to public/models/: an axle with two
 * wheels and a rocket (GLB), a crate (glTF with a separate .bin and a texture),
 * a house (OBJ with MTL) and a gear (STL). Our own, so there is no license to follow.
 * Run by hand after changing it: node bcq-cli/demo-models.cjs
 */

const fs = require('fs')
const path = require('path')
const { createCanvas } = require('@napi-rs/canvas')

const target = path.resolve(__dirname, '../public/models')

// what GLTFExporter needs of a browser
globalThis.FileReader = class {
  readAsArrayBuffer (blob) {
    blob.arrayBuffer().then(buffer => {
      this.result = buffer
      this.onloadend()
    })
  }

  readAsDataURL (blob) {
    blob.arrayBuffer().then(buffer => {
      this.result = `data:application/octet-stream;base64,${Buffer.from(buffer).toString('base64')}`
      this.onloadend()
    })
  }
}

const MATERIALS = {
  rubber: { color: '#3d3f45', metalness: 0, roughness: 0.9 },
  steel: { color: '#c9ced6', metalness: 0.85, roughness: 0.3 },
  paint: { color: '#5f8bef', metalness: 0.2, roughness: 0.45 },
  brake: { color: '#42d392', metalness: 0.2, roughness: 0.5 },
  white: { color: '#eef1f5', metalness: 0.05, roughness: 0.4 },
  glass: { color: '#7fc4f5', metalness: 0.3, roughness: 0.1 },
  fire: { color: '#ff9d3c', metalness: 0, roughness: 0.8 },
  wall: { color: '#f2e6cf', metalness: 0, roughness: 0.9 },
  roof: { color: '#b8503f', metalness: 0, roughness: 0.8 },
  wood: { color: '#8a5a35', metalness: 0, roughness: 0.8 },
  grass: { color: '#6fae5c', metalness: 0, roughness: 1 }
}

Promise.all([
  import('three'),
  import('three/addons/exporters/GLTFExporter.js'),
  import('three/addons/exporters/OBJExporter.js'),
  import('three/addons/exporters/STLExporter.js')
]).then(([THREE, { GLTFExporter }, { OBJExporter }, { STLExporter }]) => {
  const materials = Object.fromEntries(Object.entries(MATERIALS).map(([name, values]) => [name, new THREE.MeshStandardMaterial({ name, ...values })]))
  const add = (parent, name, geometry, material, x = 0, y = 0, z = 0) => {
    const mesh = new THREE.Mesh(geometry, materials[material])
    mesh.name = name
    mesh.position.set(x, y, z)
    parent.add(mesh)
    return mesh
  }
  // a cylinder along the axle (x)
  const rod = (radius, length, segments = 32, end = radius) => new THREE.CylinderGeometry(radius, end, length, segments).rotateZ(-Math.PI / 2)
  // a profile of [radius, x] points turned around the axle
  const turned = (points, segments = 48) => new THREE.LatheGeometry(points.map(([radius, x]) => new THREE.Vector2(radius, x)), segments).rotateZ(-Math.PI / 2)

  // meters
  const tire = turned([[0.3, -0.11], [0.42, -0.14], [0.47, -0.12], [0.5, -0.07], [0.5, 0.07], [0.47, 0.12], [0.42, 0.14], [0.3, 0.11], [0.3, -0.11]])
  const rim = turned([[0.3, -0.11], [0.27, -0.1], [0.26, 0.02], [0.2, 0.05], [0.1, 0.05], [0.1, 0.03], [0.2, 0.03], [0.25, 0], [0.29, -0.09], [0.3, 0.11], [0.27, 0.1], [0.26, 0.02]])
  const nut = rod(0.018, 0.04, 6)
  const model = new THREE.Group()
  model.name = 'axle'
  add(model, 'beam', rod(0.06, 1.5), 'paint')
  add(model, 'differential', new THREE.SphereGeometry(0.17, 32, 20).scale(0.9, 1, 1), 'paint')
  add(model, 'input shaft', new THREE.CylinderGeometry(0.05, 0.08, 0.16, 24).rotateX(Math.PI / 2), 'steel', 0, 0, 0.2)
  ;[-1, 1].forEach(side => {
    const wheel = new THREE.Group()
    wheel.name = side < 0 ? 'left wheel' : 'right wheel'
    wheel.position.x = side * 0.85
    wheel.rotation.y = side < 0 ? Math.PI : 0
    add(wheel, 'tire', tire, 'rubber')
    add(wheel, 'rim', rim, 'steel')
    add(wheel, 'hub', rod(0.075, 0.12, 32, 0.06), 'steel', 0.07)
    add(wheel, 'brake drum', rod(0.21, 0.1, 48), 'brake', -0.06)
    Array.from({ length: 8 }, (item, index) => index * Math.PI / 4).forEach(angle => {
      add(wheel, 'nut', nut, 'steel', 0.06, Math.cos(angle) * 0.15, Math.sin(angle) * 0.15)
    })
    model.add(wheel)
    add(model, 'spring seat', new THREE.BoxGeometry(0.1, 0.04, 0.24), 'steel', side * 0.45, 0.075, 0)
  })
  materials.steel.side = THREE.DoubleSide
  model.updateMatrixWorld(true)

  fs.mkdirSync(target, { recursive: true })
  const write = (name, content) => {
    fs.writeFileSync(path.join(target, name), content)
    console.log(`✓ public/models/${name} (${Math.round(fs.statSync(path.join(target, name)).size / 1024)} KB)`)
  }

  const writeObj = (name, object) => {
    object.updateMatrixWorld(true)
    const obj = new OBJExporter().parse(object).replace(/-?\d+\.\d+(e-?\d+)?/g, number => String(Math.round(number * 1e3) / 1e3))
    const used = new Set(Array.from(obj.matchAll(/^usemtl (.+)$/gm), match => match[1]))
    write(`${name}.obj`, `# made for the Becquerel UI docs\nmtllib ${name}.mtl\n${obj}`)
    write(`${name}.mtl`, Object.entries(MATERIALS).filter(([material]) => used.has(material)).map(([material, { color, metalness }]) => {
      const rgb = [1, 3, 5].map(at => (parseInt(color.slice(at, at + 2), 16) / 255).toFixed(3)).join(' ')
      const shine = (0.05 + metalness * 0.5).toFixed(2)
      return `newmtl ${material}\nKd ${rgb}\nKs ${shine} ${shine} ${shine}\nNs ${metalness > 0.5 ? 90 : 20}\n`
    }).join('\n'))
  }
  // z is up, as in CAD, and millimeters
  const writeStl = (name, object, scale) => {
    const upright = new THREE.Group()
    upright.add(object.clone())
    upright.rotation.x = Math.PI / 2
    upright.scale.setScalar(scale)
    upright.updateMatrixWorld(true)
    write(`${name}.stl`, Buffer.from(new STLExporter().parse(upright, { binary: true }).buffer))
  }
  const writeGlb = (name, object) => new GLTFExporter().parseAsync(object, { binary: true }).then(glb => write(`${name}.glb`, Buffer.from(glb)))

  // a gear with a hub and six holes
  const teeth = 24
  const shape = new THREE.Shape(Array.from({ length: teeth }, (item, index) => index).flatMap(index => [[0, 0.42], [0.22, 0.42], [0.34, 0.5], [0.66, 0.5], [0.78, 0.42]].map(([share, radius]) => {
    const angle = (index + share) / teeth * Math.PI * 2
    return new THREE.Vector2(Math.cos(angle) * radius, Math.sin(angle) * radius)
  })))
  const hole = (radius, x = 0, y = 0) => new THREE.Path().absarc(x, y, radius, 0, Math.PI * 2, true)
  shape.holes = [hole(0.08), ...Array.from({ length: 6 }, (item, index) => hole(0.07, Math.cos(index * Math.PI / 3) * 0.26, Math.sin(index * Math.PI / 3) * 0.26))]
  const ring = new THREE.Shape().absarc(0, 0, 0.15, 0, Math.PI * 2, false)
  ring.holes = [hole(0.08)]
  const gear = new THREE.Group()
  const lying = geometry => geometry.rotateX(-Math.PI / 2)
  add(gear, 'gear', lying(new THREE.ExtrudeGeometry(shape, { depth: 0.12, bevelEnabled: false, curveSegments: 24 })), 'steel')
  add(gear, 'hub', lying(new THREE.ExtrudeGeometry(ring, { depth: 0.22, bevelEnabled: false, curveSegments: 24 })), 'steel')
  writeStl('gear', gear, 100)

  const house = new THREE.Group()
  add(house, 'lawn', new THREE.BoxGeometry(9, 0.2, 8), 'grass', 0, -0.1)
  add(house, 'walls', new THREE.BoxGeometry(5, 2.6, 4), 'wall', 0, 1.3)
  const gable = new THREE.Shape([[-2.4, 0], [2.4, 0], [0, 1.9]].map(([x, y]) => new THREE.Vector2(x, y)))
  add(house, 'roof', new THREE.ExtrudeGeometry(gable, { depth: 5.6, bevelEnabled: false }).rotateY(Math.PI / 2), 'roof', -2.8, 2.6)
  add(house, 'chimney', new THREE.BoxGeometry(0.5, 1.4, 0.5), 'roof', 1.4, 4, -0.8)
  add(house, 'door', new THREE.BoxGeometry(0.9, 1.8, 0.1), 'wood', 0, 0.9, 2.02)
  ;[-1.6, 1.6].forEach(x => {
    add(house, 'window frame', new THREE.BoxGeometry(1.1, 1.1, 0.08), 'white', x, 1.5, 2.02)
    add(house, 'window', new THREE.BoxGeometry(0.9, 0.9, 0.1), 'glass', x, 1.5, 2.04)
  })
  ;[[-3.6, 2.4], [3.7, -1.8]].forEach(([x, z]) => {
    add(house, 'trunk', new THREE.CylinderGeometry(0.14, 0.18, 0.9, 10), 'wood', x, 0.45, z)
    add(house, 'tree', new THREE.ConeGeometry(0.75, 1.5, 12), 'grass', x, 1.6, z)
    add(house, 'tree top', new THREE.ConeGeometry(0.55, 1.2, 12), 'grass', x, 2.4, z)
  })
  writeObj('house', house)

  const rocket = new THREE.Group()
  const standing = points => new THREE.LatheGeometry(points.map(([radius, y]) => new THREE.Vector2(radius, y)), 48)
  add(rocket, 'body', standing([[0, 0], [0.38, 0], [0.5, 0.5], [0.56, 1.1], [0.54, 1.7], [0.44, 2.3]]), 'white')
  add(rocket, 'nose', standing([[0.44, 2.3], [0.34, 2.65], [0.2, 2.95], [0.07, 3.15], [0, 3.2]]), 'paint')
  add(rocket, 'window frame', new THREE.TorusGeometry(0.2, 0.045, 16, 40), 'steel', 0, 1.65, 0.53)
  add(rocket, 'window', new THREE.SphereGeometry(0.19, 32, 16).scale(1, 1, 0.35), 'glass', 0, 1.65, 0.52)
  add(rocket, 'nozzle', standing([[0.3, -0.25], [0.2, 0], [0, 0]]), 'steel')
  add(rocket, 'flame', standing([[0, -1], [0.12, -0.7], [0.2, -0.4], [0.17, -0.2], [0, -0.1]]), 'fire')
  const fin = new THREE.Shape([[0.4, 0.95], [0.95, 0.25], [0.95, -0.35], [0.34, 0.15]].map(([x, y]) => new THREE.Vector2(x, y)))
  const finGeometry = new THREE.ExtrudeGeometry(fin, { depth: 0.07, bevelEnabled: false }).translate(0, 0, -0.035)
  ;[0, 1, 2, 3].forEach(index => {
    add(rocket, 'fin', finGeometry, 'paint').rotation.y = Math.PI / 4 + index * Math.PI / 2
  })

  // the crate's texture: boards with a frame and a diagonal
  const canvas = createCanvas(512, 512)
  const context = canvas.getContext('2d')
  const board = (color, x, y, width, height) => {
    context.fillStyle = color
    context.fillRect(x, y, width, height)
    context.strokeStyle = 'rgba(50, 28, 10, 0.7)'
    context.lineWidth = 4
    context.strokeRect(x, y, width, height)
  }
  ;['#b98650', '#c4925b', '#b17e49', '#bf8c55', '#b68350'].forEach((color, index) => board(color, index * 102.4, 0, 102.4, 512))
  context.save()
  context.translate(256, 256)
  context.rotate(-Math.PI / 4)
  board('#a8743f', -330, -36, 660, 72)
  context.restore()
  ;[[0, 0, 512, 64], [0, 448, 512, 64], [0, 64, 64, 384], [448, 64, 64, 384]].forEach(area => board('#9c6a38', ...area))
  context.fillStyle = '#e8e2d6'
  ;[[32, 32], [480, 32], [32, 480], [480, 480]].forEach(([x, y]) => {
    context.beginPath()
    context.arc(x, y, 8, 0, Math.PI * 2)
    context.fill()
  })
  write('crate.png', canvas.toBuffer('image/png'))
  const crate = new THREE.Group()
  add(crate, 'crate', new THREE.BoxGeometry(1, 1, 1), 'wood')

  return writeGlb('axle', model)
    .then(() => writeGlb('rocket', rocket))
    .then(() => new GLTFExporter().parseAsync(crate, { binary: false }))
    .then(gltf => {
      // the geometry and the texture as files of their own
      write('crate.bin', Buffer.from(gltf.buffers[0].uri.split(',')[1], 'base64'))
      gltf.buffers[0].uri = 'crate.bin'
      Object.assign(gltf, { images: [{ uri: 'crate.png' }], textures: [{ source: 0 }] })
      gltf.materials[0].pbrMetallicRoughness = { baseColorTexture: { index: 0 }, metallicFactor: 0, roughnessFactor: 0.8 }
      write('crate.gltf', `${JSON.stringify(gltf, null, 2)}\n`)
    })
}).catch(error => {
  console.error(`✗ ${error.message}`)
  process.exitCode = 1
})
