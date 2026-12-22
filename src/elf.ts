import * as T from 'three'
import { createCamouflage } from './camouflage'
import { decoyHead, ordinaryCostume } from './decoys'
import type { Decoy, Disguise, HidingPlace } from './hidingPlaces'
import { ball, batch, box, cylinder, gold, group, line, lit, mesh, relief, texture } from './model'

const red = new T.MeshStandardMaterial({ color: '#e81633', emissive: '#670319' })
const green = new T.MeshStandardMaterial({ color: '#068954', emissive: '#003825' })
const skin = new T.MeshStandardMaterial({ color: '#ffbf85', emissive: '#a25832' })
const cream = new T.MeshStandardMaterial({ color: '#fff6d8', emissive: '#8d7855' })
const hair = '#7b2d15'
const ink = '#321324'

const fabrics = {
  pine: new T.MeshStandardMaterial({ color: '#10573d', emissive: '#07291b' }),
  velvet: new T.MeshStandardMaterial({ color: '#8f142c', emissive: '#420b1a' }),
  biscuit: new T.MeshStandardMaterial({ color: '#ac582b', emissive: '#4b2512' }),
  midnight: new T.MeshStandardMaterial({ color: '#173755', emissive: '#0d2134' }),
  honey: new T.MeshStandardMaterial({ color: '#db9136', emissive: '#68360c' }),
  silver: new T.MeshStandardMaterial({
    color: '#daeaff', emissive: '#677f99', metalness: 0.48, roughness: 0.25,
  }),
}
const goldBell = new T.MeshStandardMaterial({ color: '#ffbc00', emissive: '#ffad00', metalness: 0.5 })
const silverBell = new T.MeshStandardMaterial({ color: '#c6eeff', emissive: '#89cfff', metalness: 0.5 })

// The front of the sphere is at one quarter of the texture width.
// Leave gaps around the eyes and mouth, with the original colour between the brush strokes.
const paintedFaces = new Map<string, T.MeshStandardMaterial>()
function facePaint(disguise: Disguise, base: T.Color) {
  const key = `${disguise}-${base.getHexString()}`
  const cached = paintedFaces.get(key)
  if (cached) return cached
  const colour = fabrics[disguise].color
  const map = texture(256, 128, c => {
    c.fillStyle = base.getStyle()
    c.fillRect(0, 0, 256, 128)
    c.fillStyle = colour.getStyle()
    c.fill(new Path2D('M0 31 H128 V58 Q103 51 85 60 L88 56 Q71 58 60 73 L58 60 Q44 55 28 68 L0 79 Z'))
    c.fill(new Path2D('M0 78 Q28 66 44 74 L56 71 Q45 81 46 93 L31 107 H0 Z'))
    c.fill(new Path2D('M69 73 Q88 72 96 57 L92 65 L128 44 V106 L72 106 Q91 94 78 82 L85 81 Z'))
    c.fill(new Path2D('M24 109 Q37 96 57 91 L52 96 Q72 92 90 83 L84 113 H24 Z'))
    c.fillStyle = colour.clone().multiplyScalar(0.36).getStyle()
    c.fill(new Path2D('M0 53 Q33 55 62 42 L50 53 Q19 60 0 73 Z'))
    c.fill(new Path2D('M12 84 L51 75 L32 91 L39 84 L16 100 Z'))
    c.fill(new Path2D('M75 79 Q107 70 128 56 V76 L97 84 L101 80 L85 86 Z'))
    c.fill(new Path2D('M49 108 Q76 91 94 94 L83 103 L88 101 L69 110 Z'))
  })
  const material = new T.MeshStandardMaterial({ map, emissiveMap: map, emissive: '#a37966' })
  paintedFaces.set(key, material)
  return material
}

let mottledCloth: T.Texture | undefined
function clothPattern() {
  return mottledCloth ??= texture(128, 64, c => {
    c.fillStyle = '#ffffff'
    c.fillRect(0, 0, 128, 64)
    // The front of the hat and coat crosses the texture seam.
    for (const offset of [0, 128]) {
      c.save()
      c.translate(offset, 0)
      c.fillStyle = '#838383'
      c.fill(new Path2D('M-50 32 Q-16 44 -19 25 T8 15 Q30 18 37 0 H62 Q51 40 17 33 T-11 54 L-40 64 Z'))
      c.fillStyle = '#bfbfbf'
      c.fill(new Path2D('M-43 0 H20 Q-14 6 -27 31 L-43 20 Z M-7 64 Q1 35 18 44 T50 30 V64 Z'))
      c.restore()
    }
  })
}

function cap(parent: T.Group, clothColour: T.MeshStandardMaterial, band: T.Material) {
  // Each ring follows the bend of the hat, from its fur trim to the bell.
  const rings = [
    // centre x, centre y, radius, tilt
    [0, 0.115, 0.196, 0],
    [0, 0.165, 0.194, 0],
    [0.008, 0.219, 0.172, 0.09],
    [0.036, 0.263, 0.14, 0.29],
    [0.086, 0.295, 0.104, 0.67],
    [0.14, 0.307, 0.076, 1.26],
    [0.192, 0.299, 0.052, 1.91],
    [0.235, 0.267, 0.031, 2.35],
    [0.26, 0.213, 0.004, 2.87],
  ]
  const cloth = new T.LatheGeometry(rings.map(([, y, r]) => new T.Vector2(r, y)), 24)
  const vertices = cloth.attributes.position
  for (let i = 0; i < vertices.count; i++) {
    const [x, y, , tilt] = rings[i % rings.length]
    const dx = vertices.getX(i)
    vertices.setXY(i, x + dx * Math.cos(tilt), y - dx * Math.sin(tilt))
  }
  cloth.computeVertexNormals()
  mesh(parent, cloth, clothColour, [0, 0, 0])
  ball(parent, band, 0.221, [0, 0.128, 0], [1, 0.235, 1])
}

function hatBell(parent: T.Group, material: T.Material) {
  const bell = group(parent, [0.261, 0.201, 0])
  ball(bell, material, 0.046, [0, 0, 0])
  cylinder(bell, material, 0.047, 0.047, 0.011, [0, -0.003, 0])
  ball(bell, lit('#fff5ae'), 0.01, [-0.014, 0.017, 0.04])
  return bell
}

function face(parent: T.Group, roundEars: boolean) {
  ball(parent, hair, 0.2, [0, 0.026, -0.025], [1, 0.96, 0.93])
  const cheeks = lit('#ff786a').clone()
  // A separate material keeps batch() from merging the painted face with the ears.
  const complexion = ball(parent, skin.clone(), 0.195, [0, 0.012, 0], [1, 0.9, 0.91])
  for (const side of [-1, 1]) {
    if (roundEars) {
      ball(parent, skin, 0.062, [side * 0.208, 0, 0.012])
      ball(parent, '#ec7f59', 0.032, [side * 0.216, 0, 0.065], [1, 1, 0.38])
    } else {
      const ear = new T.Shape()
      ear.moveTo(side * 0.17, -0.048)
      ear.quadraticCurveTo(side * 0.256, -0.057, side * 0.282, 0.063)
      ear.quadraticCurveTo(side * 0.206, 0.029, side * 0.17, 0.038)
      ear.closePath()
      relief(parent, skin, ear, 0.03, [0, 0, 0], 0.007)
      ball(parent, '#ec7f59', 0.033, [side * 0.224, 0, 0.037], [1, 0.45, 0.22]).rotation.z =
        side * 0.69
    }
    ball(parent, hair, 0.038, [side * 0.171, 0.064, 0.06], [0.9, 1.63, 1.2])
    ball(parent, cheeks, 0.038, [side * 0.12, -0.039, 0.13], [1, 0.59, 0.25])
      .rotation.y = side * 0.67
  }
  ball(parent, hair, 0.054, [-0.063, 0.097, 0.144], [1.52, 0.64, 0.67]).rotation.z = 0.32
  ball(parent, hair, 0.044, [0.061, 0.1, 0.145], [1.64, 0.68, 0.77]).rotation.z = -0.19
  ball(parent, '#ff915e', 0.026, [0, -0.027, 0.174], [1.15, 0.87, 1])
  line(parent, ink, 0.009, [
    [-0.05, -0.056, 0.159],
    [-0.009, -0.078, 0.154],
    [0.028, -0.07, 0.156],
    [0.057, -0.045, 0.16],
  ])
  return { complexion, base: skin, cheeks }
}

function outfit(parent: T.Group, coat: T.Material, accents: T.Material, trim: T.Material) {
  cylinder(parent, coat, 0.091, 0.139, 0.224, [0, -0.278, 0])
  cylinder(parent, cream, 0.139, 0.144, 0.028, [0, -0.393, 0])
  cylinder(parent, ink, 0.123, 0.133, 0.05, [0, -0.326, 0])
  box(parent, trim, [0.069, 0.058, 0.017], [0, -0.326, 0.13], 0.005)
  box(parent, ink, [0.04, 0.031, 0.01], [0, -0.326, 0.14])
  ball(parent, trim, 0.015, [0, -0.249, 0.113])
  for (const side of [-1, 1]) {
    ball(parent, cream, 0.076, [side * 0.054, -0.174, 0.06], [1, 0.5, 0.91])
      .rotation.z = side * 0.41
    const leg = group(parent, [side * 0.069, -0.407, 0])
    for (let i = 0; i < 4; i++)
      cylinder(leg, i % 2 ? cream : accents, 0.039, 0.039, 0.033, [0, -0.016 - i * 0.033, 0], 12)
    ball(leg, accents, 0.054, [side * 0.015, -0.145, 0.022], [1.25, 0.89, 1.54])
    ball(leg, accents, 0.036, [side * 0.068, -0.144, 0.069], [1.48, 0.81, 0.9])
      .rotation.z = side * 0.45
    ball(leg, trim, 0.018, [side * 0.112, -0.118, 0.072])
  }
}

function arm(parent: T.Group, side: number, coat: T.Material, accents: T.Material) {
  const sleeve = group(parent, [side * 0.09, -0.209, 0])
  ball(sleeve, coat, 0.052, [0, -0.056, 0], [1, 1.76, 1])
  cylinder(sleeve, cream, 0.05, 0.052, 0.032, [0, -0.122, 0])
  ball(sleeve, accents, 0.05, [0, -0.171, 0], [1, 1.17, 1])
  ball(sleeve, accents, 0.025, [-side * 0.043, -0.161, 0.018])
  sleeve.rotation.z = side * 0.56
  return sleeve
}

// The origin is between the eyes so a hiding place can specify the visible part of the elf.
export function createElf(decoy?: Decoy) {
  const root = new T.Group()
  const figure = group(root, [0, 0, -0.164])
  const eyes = group(root)
  const head = group(figure)
  const ordinary = group(figure)
  const coat = green.clone()
  const ordinaryKind = decoy === 'impostor' ? undefined : decoy
  const { complexion, base, cheeks } = ordinaryKind
    ? decoyHead(head, ordinaryKind)
    : face(head, decoy === 'impostor')
  if (ordinaryKind) {
    ordinaryCostume(ordinary, ordinaryKind, coat)
    batch(ordinary)
  } else {
    for (const side of [-1, 1]) {
      ball(eyes, ink, 0.028, [side * 0.073, 0, 0], [1, 1.25, 0.62])
      ball(eyes, lit('#fffaf2'), 0.009, [side * 0.073 - 0.008, 0.012, 0.015])
    }
    batch(eyes)
  }
  batch(head)
  const costume = group(figure)
  const hat = red.clone()
  const accents = red.clone()
  const band = cream.clone()
  cap(costume, hat, band)
  outfit(costume, coat, accents, decoy ? silverBell : gold)
  arm(costume, -1, coat, accents)
  batch(costume)
  const bellMaterial = gold.clone()
  const bell = hatBell(costume, bellMaterial)
  const wavingArm = arm(costume, 1, coat, accents)
  root.traverse((part) => {
    part.castShadow = part.receiveShadow = false
  })

  let camouflage: ReturnType<typeof createCamouflage> | undefined
  function reveal() {
    camouflage?.reveal()
  }

  function dress(place: Pick<HidingPlace, 'greenHat' | 'disguise' | 'camouflage'>, golden: boolean) {
    reveal()
    const painted = place.camouflage === 'paint'
    costume.visible = !ordinaryKind || golden
    ordinary.visible = !costume.visible
    const cloth = place.disguise && fabrics[place.disguise]
    const hadPattern = !!hat.map
    hat.copy(cloth ?? (place.greenHat ? green : red))
    coat.copy(cloth ?? green)
    accents.copy(cloth ?? red)
    if (cheeks) cheeks.visible = !painted
    complexion.material = painted && place.disguise ? facePaint(place.disguise, base.color) : base
    band.copy(painted && cloth ? cloth : cream)
    if (painted) {
      hat.map = coat.map = clothPattern()
      hat.emissiveMap = coat.emissiveMap = hat.map
    }
    // Three.js uses a different shader when a material gains or loses a texture.
    if (hadPattern !== !!hat.map) hat.needsUpdate = coat.needsUpdate = true
    bellMaterial.copy(decoy ? silverBell : cloth ? goldBell : gold)
    if (painted) bellMaterial.emissiveIntensity = 0.55
    bell.scale.setScalar(cloth ? 1.65 : 1)
    if (place.camouflage === 'background') {
      camouflage ??= createCamouflage(root, clothPattern())
      camouflage.apply()
    }
  }

  function update(seconds: number, found: boolean, easy: boolean) {
    const blink = Math.abs((seconds % 4.1) - 3.7)
    eyes.scale.y = Math.max(0.09, Math.min(1, blink / 0.09))
    const wave = Math.abs((seconds % 6) - 5)
    const lift = easy ? 1 - T.MathUtils.smoothstep(wave, 0.5, 0.8) : 0
    const raised = 2.04 + 0.36 * Math.sin(seconds * 10)
    wavingArm.rotation.z = found ? raised : T.MathUtils.lerp(0.56, raised, lift)
  }
  return { root, update, dress, wavingArm, reveal }
}
