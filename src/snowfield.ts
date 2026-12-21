import * as T from 'three'
import { mesh, pi, randomSource, texture } from './model'

export function snowfield(scene: T.Scene) {
  // Shape the slopes once in a landscape view, so the lighting stays consistent on phones.
  const surface = new T.PlaneGeometry(1600, 680, 192, 112)
  const vertices = surface.attributes.position
  const { sin, cos, exp } = Math
  const ridge = (distance: number, spread: number) => exp(-((distance / spread) ** 2))
  for (let i = 0; i < vertices.count; i++) {
    const x = surface.attributes.uv.getX(i)
    const y = 1 - surface.attributes.uv.getY(i)
    const rim = 9 * sin(x * 16) + 5 * cos(x * 32) + 8 * cos(x * 6)
    const height =
      34 * ridge(y - 0.15 - 0.044 * sin(15 * x), 0.072)
      + 46 * ridge(y - 0.45 - 0.052 * cos(8 * x + 1.6), 0.094)
      + 39 * ridge(y - 0.69 + 0.07 * sin(12 * x), 0.083)
      + 5 * sin(24 * x + 13 * y) + 2 * cos(35 * x - 26 * y)
    vertices.setXYZ(i, vertices.getX(i), vertices.getY(i) + rim * (1 - y) ** 3, height)
  }
  surface.computeVertexNormals()
  const colour = new T.Color(), blue = new T.Color('#6a8ed4'), ice = new T.Color('#deefff')
  const colours = new T.BufferAttribute(new Float32Array(vertices.count * 3), 3)
  const normal = surface.attributes.normal
  for (let i = 0; i < vertices.count; i++) {
    const slope = normal.getY(i) - 0.6 * normal.getX(i)
    const edge = Math.abs(surface.attributes.uv.getX(i) - 0.47)
    const brightness = 0.43 + 0.39 * slope - edge * edge * 0.63 + vertices.getZ(i) / 430
    colour.copy(blue).lerp(ice, T.MathUtils.clamp(brightness, 0, 1))
    colours.setXYZ(i, colour.r, colour.g, colour.b)
  }
  surface.setAttribute('color', colours)
  const ground = mesh(scene, surface, new T.MeshBasicMaterial({ vertexColors: true }), [0, 286, -850])
  const flecks = texture(2048, 1024, c => {
    const random = randomSource(31)
    for (let i = 0; i < 1800; i++) {
      const x = random() * 2048, y = random() * 1024
      c.fillStyle = i % 3 ? '#ffffff88' : '#6181bf52'
      c.beginPath()
      c.ellipse(x, y, 1 + random() ** 6 * 14, 0.5 + random() * 1.6, 0, 0, 2 * pi)
      c.fill()
    }
  })
  mesh(ground, surface, new T.MeshBasicMaterial({
    map: flecks, transparent: true, depthWrite: false,
  }), [0, 0, 1])
  return ground
}

// Taper each drift into the field. The crest catches the moonlight and the
// front falls into a blue shadow that fades into the snow below.
export function drift(parent: T.Object3D, seed: number) {
  const geometry = new T.PlaneGeometry(1, 1, 60, 16)
  const { position, uv } = geometry.attributes
  const colours = new T.BufferAttribute(new Float32Array(position.count * 4), 4)
  const top = new T.Color('#f5fdff'), base = new T.Color('#8bade4'), colour = new T.Color()
  for (let i = 0; i < position.count; i++) {
    const x = uv.getX(i) * 2 - 1, t = 1 - uv.getY(i)
    const curve = 1 - x * x
    const ripple = Math.sin(7 * x + seed) + 0.45 * Math.cos(13 * x - seed)
    const ridge = curve ** 1.7 * (0.99 + 0.105 * ripple + 0.43 * x * Math.cos(seed))
    const toe = -curve * (0.32 + 0.063 * Math.cos(6 * x + seed))
    const y = T.MathUtils.lerp(ridge, toe, t) + 0.045 * Math.sin(5 * x + seed)
    const z = curve * (0.1 + Math.sin(t * 2.5) * 0.58)
    position.setXYZ(i, x, y, z)
    const slope = t + x * 0.19 - ripple * 0.055
    colour.copy(top).lerp(base, T.MathUtils.smoothstep(slope, 0.06, 1))
    const opacity = (1 - T.MathUtils.smoothstep(t, 0.85, 1)) * T.MathUtils.smoothstep(curve, 0, 0.47)
    colours.setXYZW(i, colour.r, colour.g, colour.b, opacity)
  }
  geometry.setAttribute('color', colours)
  return mesh(parent, geometry, powder, [0, 0, 0])
}

const powder = new T.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false })

export function footprints(scene: T.Scene) {
  const print = texture(64, 112, c => {
    const fill = c.createLinearGradient(0, 0, 22, 112)
    fill.addColorStop(0, '#5177b6')
    fill.addColorStop(0.52, '#91b1e0')
    fill.addColorStop(1, '#bdd6f5')
    c.fillStyle = fill
    c.strokeStyle = '#ffffffb0'
    c.lineWidth = 4
    c.beginPath()
    c.roundRect(9, 5, 46, 63, [23, 23, 12, 12])
    c.roundRect(13, 74, 38, 32, [6, 6, 15, 15])
    c.stroke()
    c.fill()
  })
  const material = new T.MeshBasicMaterial({ map: print, transparent: true, depthWrite: false, opacity: 0.83 })
  const plane = new T.PlaneGeometry(1, 1)
  const steps = Array.from({ length: 26 }, () => mesh(scene, plane, material, [0, 0, -545]))
  return (width: number) => {
    const curve = new T.CatmullRomCurve3([
      [0.7, 616], [0.691, 563], [0.649, 490], [0.609, 416],
      [0.511, 368], [0.43, 349], [0.337, 277],
    ].map(([x, y]) => new T.Vector3(x * width, y, -545)))
    const count = Math.min(steps.length, Math.ceil(curve.getLength() / 24))
    steps.forEach((step, i) => {
      step.visible = i < count
      if (!step.visible) return
      const t = (i / count) ** 1.25
      const side = i % 2 ? 1 : -1
      const direction = curve.getTangentAt(t)
      const size = (0.49 + t * 0.74) * Math.min(1.1, width / 770)
      step.position.copy(curve.getPointAt(t))
      step.position.x -= direction.y * side * 7 * size
      step.position.y += direction.x * side * 5 * size
      step.rotation.z = Math.atan2(direction.x, -direction.y) + side * 0.24
      step.scale.set(13 * size, 19 * size, 1)
    })
  }
}
