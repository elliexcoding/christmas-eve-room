import * as T from 'three'
import { ball, batch, box, contactShadow, glow, gold, group, lit, mesh, pi, ruby, texture } from './model'
import { star } from './festive'
import { pulse, type Toy } from './toys'

function illustration(right: boolean) {
  return texture(384, 480, (c) => {
    c.fillStyle = '#fff0bd'
    c.fillRect(0, 0, 384, 480)
    c.strokeStyle = '#c78b3b'
    c.lineWidth = 5
    c.strokeRect(17, 17, 350, 446)
    c.fillStyle = '#96202c'
    c.textAlign = 'center'
    c.font = 'bold italic 47px Georgia, serif'
    c.fillText(right ? 'Christmas Eve' : 'Once upon a', 192, 83, 309)
    c.beginPath()
    c.roundRect(42, 109, 300, 243, 25)
    c.save()
    c.clip()
    c.fillStyle = '#183754'
    c.fillRect(42, 109, 300, 243)
    c.fillStyle = '#fff4c9'
    c.beginPath()
    c.arc(right ? 284 : 109, 168, 34, 0, 2 * pi)
    c.fill()
    for (let i = 0; i < 36; i++) c.fillRect(46 + (i * 97) % 292, 115 + i ** 2 % 175, 5, 5)
    c.fillStyle = '#fffdf2'
    c.beginPath()
    c.ellipse(190, 352, 221, 78, 0, 0, 2 * pi)
    c.fill()
    function fir(x: number, y: number, scale: number) {
      c.save()
      c.translate(x, y)
      c.scale(scale, scale)
      c.fillStyle = '#704431'
      c.fillRect(-7, -42, 14, 42)
      for (let i = 0; i < 3; i++) {
        const w = 64 - i * 13
        c.fillStyle = ['#085547', '#138060', '#22916a'][i]
        c.beginPath()
        c.moveTo(-w, -18 - i * 33)
        c.lineTo(0, -103 - i * 30)
        c.lineTo(w, -18 - i * 33)
        c.fill()
      }
      c.restore()
    }
    fir(306, 303, 0.67)
    fir(82, 318, 0.8)
    if (right) {
      fir(190, 337, 1.19)
      for (let i = 0; i < 9; i++) {
        c.fillStyle = i % 2 ? '#f34235' : '#ffd554'
        c.beginPath()
        c.arc(190 + Math.sin(i * 2.42) * i * 6, 144 + i * 20, 10, 0, 2 * pi)
        c.fill()
      }
    } else {
      c.fillStyle = '#b6292a'
      c.fillRect(135, 224, 121, 87)
      c.fillStyle = '#fff0cd'
      c.fill(new Path2D('M112 230 L193 158 L277 230 Z'))
      c.fillStyle = '#ffcd51'
      for (const x of [146, 220]) c.fillRect(x, 242, 24, 29)
      c.fillStyle = '#4b2925'
      c.fillRect(181, 261, 27, 50)
    }
    c.restore()
    c.fillStyle = '#754230'
    for (let i = 0; i < 3; i++) c.fillRect(53, 381 + i * 22, i === 2 ? 182 : 278, 7)
    const fold = c.createLinearGradient(right ? 0 : 384, 0, right ? 96 : 288, 0)
    fold.addColorStop(0, '#73350599')
    fold.addColorStop(1, '#a95e1200')
    c.fillStyle = fold
    c.fillRect(0, 0, 384, 480)
  })
}

function popUp(book: T.Group) {
  const cottage = group(book, [-0.38, 0.21, 0.2])
  const tree = group(book, [0.38, 0.21, 0.2])
  const snow = lit('#fff3d4')
  const red = lit('#c62a36')
  box(cottage, red, [0.48, 0.31, 0.02], [0, 0.155, 0])
  box(cottage, red, [0.08, 0.19, 0.02], [0.16, 0.39, -0.01])
  box(cottage, snow, [0.1, 0.03, 0.025], [0.16, 0.49, -0.01])
  box(cottage, lit('#602b29'), [0.1, 0.18, 0.01], [0, 0.09, 0.014])
  const roof = new T.Shape()
  roof.moveTo(-0.32, 0.29)
  roof.lineTo(0, 0.54)
  roof.lineTo(0.32, 0.29)
  mesh(cottage, new T.ShapeGeometry(roof), snow, [0, 0, 0.012])
  for (const x of [-0.15, 0.15]) {
    box(cottage, lit('#ffea75'), [0.099, 0.11, 0.01], [x, 0.163, 0.014])
    glow(cottage, [x, 0.163, 0.03], 0.38, '#ffb32e', 0.8)
  }
  batch(cottage)

  box(tree, lit('#783c25'), [0.073, 0.16, 0.02], [0, 0.08, 0])
  for (let i = 0; i < 3; i++) {
    const w = 0.29 - i * 0.054
    const tier = new T.Shape()
    tier.moveTo(-w, 0)
    tier.lineTo(0, 0.29)
    tier.lineTo(w, 0)
    const colour = lit(i % 2 ? '#138060' : '#07594c')
    mesh(tree, new T.ShapeGeometry(tier), colour, [0, 0.09 + i * 0.13, 0.012 + i * 0.005])
    for (const side of [-1, 1])
      ball(tree, side === 1 ? red : lit('#ffca49'), 0.031, [side * w * 0.54, 0.14 + i * 0.13, 0.03])
  }
  batch(tree)
  const topper = star(tree, [0, 0.637, 0.04])
  cottage.visible = tree.visible = false

  function unfold(card: T.Group, t: number) {
    const open = T.MathUtils.smoothstep(t, 0, 0.23) * (1 - T.MathUtils.smoothstep(t, 0.65, 0.88))
    card.visible = open > 0
    card.rotation.x = (open - 1) * pi / 2
    card.scale.y = T.MathUtils.smoothstep(open, 0, 0.3)
  }
  return (t: number) => {
    unfold(cottage, t)
    unfold(tree, t - 0.12)
    topper.scale.setScalar(0.23 + 0.13 * pulse(t, 0.35, 0.4))
    topper.rotation.z = 2 * pi * T.MathUtils.smoothstep(t, 0.35, 0.75)
  }
}

export function storybook(root: T.Group): Toy & { cover: T.Group } {
  const book = group(root, [-1.65, 0.025, 3.65])
  book.rotation.y = -0.24
  contactShadow(book, [0, -0.005, 0], 1.68, 1.11, 'box')
  box(book, ruby, [1.62, 0.068, 1.06], [0, 0.041, 0], 0.031)
  box(book, gold, [1.52, 0.087, 0.98], [0, 0.112, 0], 0.017)
  for (const side of [-1, 1]) {
    // Give the pages a curved spine and a solid edge along the front of the book.
    const paper = new T.PlaneGeometry(0.76, 0.98, 20, 1)
    const edge = new T.PlaneGeometry(0.76, 0.045, 20, 1)
    const v = paper.attributes.position
    for (let i = 0; i < v.count; i++) {
      const t = 0.5 + side * v.getX(i) / 0.76
      const rise = Math.sin(pi * t) * (0.105 - 0.075 * t)
      v.setZ(i, rise)
      if (v.getY(i) > 0) edge.attributes.position.setY(i, rise + 0.0225)
    }
    mesh(book, edge, '#ffe4a2', [side * 0.38, 0.1355, 0.491])
    paper.computeVertexNormals()
    const page = new T.MeshStandardMaterial({ map: illustration(side > 0), side: T.DoubleSide })
    mesh(book, paper, page, [side * 0.38, 0.158, 0]).rotation.x = -pi / 2
  }
  box(book, '#097355', [0.084, 0.014, 0.27], [0, 0.138, 0.58]).rotation.x = 0.32
  batch(book)
  return {
    cover: book,
    base: group(book, [0, -0.21, 0.08]),
    label: 'Open the pop-up storybook',
    width: 1.94, height: 0.7, duration: 3.6,
    pose: popUp(book),
  }
}
