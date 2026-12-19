import * as T from 'three'
import { light } from './festive'
import {
  batch,
  box,
  brass,
  cylinder,
  group,
  mesh,
  line,
  pi,
  type Point,
  randomSource,
  shadow,
  texture,
} from './model'

export function wallpaper() {
  const map = texture(256, 384, (c) => {
    c.fillStyle = '#175049'
    c.fillRect(0, 0, 256, 384)
    c.strokeStyle = '#396454'
    c.lineWidth = 3
    for (const x of [0, 128, 256])
      for (const y of x === 128 ? [192] : [0, 384]) {
        c.save()
        c.translate(x, y)
        for (const side of [-1, 1]) {
          c.save()
          c.scale(side, 1)
          c.beginPath()
          c.moveTo(0, -192)
          c.bezierCurveTo(15, -96, 125, -99, 128, 0)
          c.bezierCurveTo(125, 99, 15, 96, 0, 192)
          c.stroke()
          for (const sign of [-1, 1]) {
            c.save()
            c.scale(1, sign)
            c.fillStyle = '#346355'
            c.beginPath()
            c.moveTo(0, 8)
            c.bezierCurveTo(50, 83, 92, -14, 53, -13)
            c.bezierCurveTo(17, -6, 78, 24, 0, 8)
            c.fill()
            c.beginPath()
            c.moveTo(0, 125)
            c.bezierCurveTo(0, 74, 53, 64, 32, 47)
            c.quadraticCurveTo(0, 45, 0, 125)
            c.fill()
            c.restore()
          }
          c.restore()
        }
        c.restore()
      }
  })
  map.wrapS = map.wrapT = T.RepeatWrapping
  map.repeat.set(28, 12)
  return new T.MeshStandardMaterial({ map })
}
function floor() {
  const rand = randomSource(35)
  const map = texture(2048, 2048, (c) => {
    for (let row = 0; row < 24; row++) {
      const y = (row * 2048) / 24
      for (let x = -610 + rand() * 600; x < 2048; x += 610) {
        c.fillStyle = ['#88442b', '#965336', '#7d402b', '#9d5533', '#89482c'][Math.floor(rand() * 5)]
        c.fillRect(x, y, 610, 86)
        c.strokeStyle = '#472421'
        c.lineWidth = 2
        c.strokeRect(x, y, 610, 85)
        c.fillStyle = '#d58651'
        c.fillRect(x + 2, y + 2, 606, 1)
        for (let i = 0; i < 85; i++) {
          c.strokeStyle = rand() < 0.5 ? '#541c102e' : '#ffab5e22'
          c.lineWidth = rand() * 2
          const v = y + rand() * 83
          c.beginPath()
          c.moveTo(x + 4, v)
          c.bezierCurveTo(x + 140, v + rand() * 17 - 9, x + 250, v + rand() * 16 - 8, x + 605, v)
          c.stroke()
        }
      }
    }
  })
  return new T.MeshStandardMaterial({ map, roughness: 0.52 })
}
function rug(p: T.Group) {
  const map = texture(1536, 896, (c) => {
    c.translate(768, 448)
    for (const [i, colour] of [
      '#55202a',
      '#cb8247',
      '#791e2c',
      '#c27041',
      '#5c1923',
      '#982434',
      '#e5a95e',
      '#722133',
      '#ac3036',
    ].entries()) {
      const inset = [0, 9, 17, 26, 34, 96, 105, 116, 130][i]
      c.beginPath()
      c.ellipse(0, 0, 766 - inset, 446 - inset, 0, 0, 2 * pi)
      c.fillStyle = colour
      c.fill()
    }
    function motif(x: number, y: number, r: number, n: number) {
      c.save()
      c.translate(x, y)
      c.fillStyle = '#efa85e'
      c.beginPath()
      for (let i = 0; i < 2 * n; i++) {
        const a = (i * pi) / n,
          d = i % 2 ? r * 0.42 : r
        c.lineTo(d * Math.cos(a), d * Math.sin(a))
      }
      c.closePath()
      c.fill()
      c.restore()
    }
    for (let i = 0; i < 72; i++) {
      const a = (i * pi) / 36
      motif(701 * Math.cos(a), 381 * Math.sin(a), i % 2 ? 11 : 26, i % 2 ? 4 : 8)
    }
    for (let i = -5; i <= 5; i++)
      for (let j = -3; j <= 3; j++) {
        if ((i / 5.5) ** 2 + (j / 3.2) ** 2 < 1) motif(i * 108, j * 83, (i + j) % 2 ? 9 : 33, 8)
      }
    c.globalCompositeOperation = 'source-atop'
    c.fillStyle = '#45162233'
    for (let i = -448; i < 448; i += 4) c.fillRect(-768, i, 1536, 1)
  })
  shadow(p, [0, 0.008, 3.22], 9, 5)
  mesh(
    p,
    new T.PlaneGeometry(7.9, 5.58),
    new T.MeshStandardMaterial({ map, alphaTest: 0.45 }),
    [0, 0.014, 4.01],
  ).rotation.x = -pi / 2
}
function winterPainting(root: T.Group) {
  const frame = group(root, [-5.67, 4.42, -1.28])
  frame.scale.setScalar(0.92)
  box(frame, '#66361f', [1.48, 1.71, 0.13], [0, 0, 0], 0.034)
  box(frame, brass, [1.41, 1.64, 0.07], [0, 0, 0.056], 0.017)
  box(frame, '#ffe1af', [1.31, 1.54, 0.04], [0, 0, 0.081])
  const map = texture(400, 480, (c) => {
    const sky = c.createLinearGradient(0, 0, 0, 310)
    sky.addColorStop(0, '#395879')
    sky.addColorStop(0.55, '#db8880')
    sky.addColorStop(1, '#ffd08c')
    c.fillStyle = sky
    c.fillRect(0, 0, 400, 480)
    c.fillStyle = '#ffedb0'
    c.beginPath()
    c.arc(260, 163, 53, 0, 2 * pi)
    c.fill()
    function ridge(colour: string, heights: number[]) {
      c.fillStyle = colour
      c.beginPath()
      c.moveTo(0, 480)
      heights.forEach((y, i) => c.lineTo((400 * i) / (heights.length - 1), y))
      c.lineTo(400, 480)
      c.fill()
    }
    ridge('#ffe4ca', [179, 226, 123, 205, 244, 197, 221, 151, 184])
    ridge('#666487', [199, 236, 170, 222, 263, 211, 254, 175, 205])
    ridge('#364e68', [211, 251, 275, 263, 232])
    ridge('#f6d7c4', [295, 319, 329, 302, 287])
    ridge('#a3b1cb', [335, 344, 325, 309, 321])
    ridge('#fcf0dc', [352, 375, 402, 381, 348])
    function fir(x: number, y: number, height: number, colour: string) {
      c.fillStyle = colour
      c.fillRect(x - 3, y - height, 6, height)
      for (let j = 0; j < 5; j++) {
        const top = y - height + height * j * 0.145
        const width = height * (0.071 + j * 0.027)
        c.beginPath()
        c.moveTo(x, top)
        c.lineTo(x - width, top + height * 0.34)
        c.lineTo(x + width, top + height * 0.34)
        c.fill()
      }
    }
    const rand = randomSource(74)
    for (let i = 0; i < 18; i++) fir(i * 24, 319 - 26 * Math.cos(i / 2.8), 31 + rand() * 59, '#355562')
    fir(55, 422, 287, '#183e43')
    fir(119, 453, 207, '#235257')
    fir(356, 439, 232, '#183e43')
    c.fillStyle = '#fff6dbad'
    for (let i = 0; i < 125; i++) c.fillRect(rand() * 400, rand() * 480, 3, 3)
  })
  mesh(frame, new T.PlaneGeometry(1.15, 1.38), new T.MeshBasicMaterial({ map }), [0, 0, 0.104])
}

function windowFrame(root: T.Group) {
  const p = group(root, [4.35, 3.24, -1.27])
  const walnut = '#6e3120'
  for (const s of [-1, 1]) {
    box(p, walnut, [0.22, 4.1, 0.34], [s * 1.83, 0, 0], 0.04)
    box(p, walnut, [3.96, 0.2, 0.35], [0, s * 1.93, 0], 0.035)
    box(p, '#b36c39', [0.052, 3.83, 0.2], [s * 1.704, 0, 0.055], 0.012)
    box(p, '#b36c39', [3.46, 0.05, 0.2], [0, s * 1.81, 0.055], 0.009)
  }
  box(p, walnut, [0.103, 3.7, 0.19], [0, 0, 0], 0.015)
  box(p, walnut, [3.54, 0.1, 0.19], [0, 0.18, 0], 0.015)
  box(p, '#93502b', [4.17, 0.16, 0.76], [0, -1.94, 0.16], 0.04)
  box(p, walnut, [3.84, 0.18, 0.44], [0, -2.08, 0.1], 0.02)
  cylinder(p, brass, 0.043, 0.043, 4.82, [0, 2.23, 0.61]).rotation.z = pi / 2
  for (const s of [-1, 1]) {
    const geo = new T.PlaneGeometry(1, 1, 64, 48)
    const v = geo.attributes.position
    for (let i = 0; i < v.count; i++) {
      const u = v.getX(i) + 0.5,
        t = 0.5 - v.getY(i)
      const tie = Math.pow(Math.abs(t - 0.62), 0.76)
      v.setXYZ(
        i,
        s * (1.73 + 0.6 * (1 - tie) + (u - 0.82) * (0.25 + 1.39 * tie)),
        2.22 - 5.28 * t + 0.08 * Math.cos(u * 25) * t,
        0.62 + 0.095 * Math.cos(u * 27) + 0.05 * Math.sin(t * 11),
      )
    }
    geo.computeVertexNormals()
    mesh(p, geo, new T.MeshStandardMaterial({ color: '#8f1328', side: T.DoubleSide }), [0, 0, 0])
    box(p, brass, [0.36, 0.135, 0.3], [s * 2.24, -1.05, 0.62], 0.06)
  }
}
function ceiling(root: T.Group) {
  box(root, '#512619', [26, 0.28, 19], [0, 6.61, 7.6])
  for (let i = -4; i <= 4; i++) box(root, '#351819', [0.26, 0.38, 19], [i * 2, 6.37, 7.6], 0.03)
  for (const z of [1.8, 5.2, 8.7]) {
    box(root, '#442217', [26, 0.3, 0.32], [0, 6.11, z], 0.02)
    const cord: Point[] = []
    for (let i = 0; i <= 60; i++) {
      const x = (i - 30) * 0.2
      const y = 5.944 - 0.64 * Math.cos(x * 0.78 + z) ** 2
      cord.push([x, y, z])
      if (i % 2 === 0) light(root, [x, y - 0.05, z], 0.043)
    }
    line(root, '#39291c', 0.016, cord)
  }
}
export function room(root: T.Group, wall: T.Material) {
  for (const [x, w, y, h] of [
    [-5.205, 15.59, 6, 12],
    [9.555, 6.89, 6, 12],
    [4.35, 3.52, 0.66, 1.32],
    [4.35, 3.52, 8.55, 6.9],
  ]) {
    const geo = new T.PlaneGeometry(w, h)
    const uv = geo.attributes.uv
    for (let i = 0; i < uv.count; i++)
      uv.setXY(i, (x + (uv.getX(i) - 0.5) * w) / 26, (y + (uv.getY(i) - 0.5) * h) / 12)
    mesh(root, geo, wall, [x, y, -1.36])
  }
  mesh(root, new T.PlaneGeometry(26, 22), floor(), [0, 0, 9.6]).rotation.x = -pi / 2
  for (let i = -13; i <= 13; i++) {
    box(root, '#54291e', [0.97, 1.14, 0.12], [i, 0.57, -1.29], 0.015)
    box(root, '#723820', [0.82, 0.8, 0.1], [i, 0.59, -1.23], 0.03)
    box(root, '#4a221b', [0.72, 0.71, 0.1], [i, 0.59, -1.2], 0.02)
  }
  for (const y of [0.1, 1.13, 6.05, 6.27]) box(root, '#70331f', [26, 0.18, 0.36], [0, y, -1.18], 0.03)
  for (const x of [-6.52, -2.25, 2.25, 6.52]) box(root, '#56261a', [0.24, 6.1, 0.26], [x, 3, -1.2], 0.03)
  winterPainting(root)
  windowFrame(root)
  rug(root)
  ceiling(root)
  batch(root)
}
