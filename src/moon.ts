import * as T from 'three'
import { ball, batch, cylinder, group, lit, mesh, pi, randomSource, texture } from './model'

// Draw the distant view on a plane behind the lander, clear of the window and the elf.
function moonscape(terrain: boolean, random: () => number) {
  return texture(1200, 1200, (c) => {
    function oval(x: number, y: number, w: number, h: number, fill: string | CanvasGradient) {
      c.fillStyle = fill
      c.beginPath()
      c.ellipse(x, y, w, h, 0, 0, 2 * pi)
      c.fill()
    }
    if (!terrain) {
      const sky = c.createLinearGradient(0, 100, 0, 710)
      sky.addColorStop(0, '#03061a')
      sky.addColorStop(0.72, '#101437')
      sky.addColorStop(1, '#503781')
      c.fillStyle = sky
      c.fillRect(0, 0, 1200, 1200)
      for (let i = 0; i < 690; i++) {
        const x = random() * 1200, y = random() * 720, r = random() ** 4 * 2.7 + 0.6
        oval(x, y, r, r, '#d7f4ff')
        if (r > 3) {
          oval(x, y, 10, 1, '#fff4bd')
          oval(x, y, 1, 11, '#fff4bd')
        }
      }

      // Earthrise, with an atmospheric rim and a shadow on the night side.
      c.save()
      c.translate(760, 387)
      c.shadowColor = '#53caff'
      c.shadowBlur = 48
      oval(0, 0, 119, 119, '#a2edff')
      c.shadowBlur = 0
      oval(0, 0, 114, 114, '#2184d6')
      c.clip()
      c.fillStyle = '#62d3a8'
      for (const path of [
        'M-115 -72L-54 -105 -18 -72 -26 -56 -2 -49 -29 -37 -33 -17 -62 -20 -76 8 -91 -6Z',
        'M-71 2L-37 -4 -12 14 9 23 -13 55 -24 58 -40 106 -52 72 -49 46 -70 25Z',
        'M29 -94L37 -64 18 -45 49 -50 54 -27 88 -25 101 1 119 -12 114 -86Z',
        'M41 -32L75 -12 109 23 91 45 72 81 58 75 54 31 28 24 21 4Z',
      ]) c.fill(new Path2D(path))
      c.strokeStyle = '#ecffffca'
      c.lineCap = 'round'
      c.lineWidth = 8
      c.stroke(new Path2D('M-115 -22 Q-94 -40 -56 -33 T4 -44 M11 -73 Q54 -64 88 -82 M-18 15 Q23 27 61 7 M-98 58 Q-51 27 -16 50 M-61 100 Q-28 80 21 97'))
      const shade = c.createRadialGradient(-63, -46, 28, -54, -42, 177)
      shade.addColorStop(0, '#ccffff22')
      shade.addColorStop(0.57, '#1d498926')
      shade.addColorStop(0.79, '#08174dd9')
      shade.addColorStop(1, '#050929')
      oval(0, 0, 115, 115, shade)
      c.restore()
      return
    }

    for (let layer = 0; layer < 2; layer++) {
      let y = 674
      for (let x = 0; x < 1200; x += 60) {
        const next = 644 + random() * 67 + layer * 40
        const peak = Math.min(y, next) - random() * 56
        c.fillStyle = layer ? '#575979' : '#8a8cb2'
        c.fill(new Path2D(`M${x} ${y}l30 ${peak - y}L${x + 60} ${next}V810H${x}Z`))
        c.fillStyle = layer ? '#a9afc6' : '#d9daef'
        c.fill(new Path2D(`M${x} ${y}L${x + 30} ${peak}l-14 ${y - peak + 9}Z`))
        y = next
      }
    }
    const dust = c.createLinearGradient(0, 690, 0, 1060)
    dust.addColorStop(0, '#dedff0')
    dust.addColorStop(1, '#858bab')
    c.fillStyle = dust
    c.fill(new Path2D('M0 714Q240 680 610 725T1200 707V1200H0Z'))
    for (let i = 0; i < 330; i++) {
      const x = random() * 1200, y = 735 + random() * 380
      const r = 1.5 + random() ** 5 * 19
      oval(x, y, r, r * 0.19, '#52537966')
    }
    for (const [x, y, r] of [[315, 775, 88], [583, 912, 111], [902, 800, 55], [486, 821, 44], [795, 979, 82]]) {
      oval(x + 6, y + 4, r * 1.16, r * 0.31, '#8586a3')
      oval(x, y, r * 1.1, r * 0.3, '#f2f1ff')
      oval(x, y, r, r * 0.24, '#555877')
      oval(x + r * 0.22, y + 2, r * 0.73, r * 0.18, '#8c91b1')
    }
  })
}

export function moon(root: T.Group) {
  const random = randomSource(1225)
  const surface = group(root)
  const plane = new T.PlaneGeometry(7.2, 7.2)
  mesh(root, plane, new T.MeshBasicMaterial({ map: moonscape(false, random) }), [5.4, 3.24, -4.5])
  const dust = new T.MeshBasicMaterial({ map: moonscape(true, random), alphaTest: 0.5 })
  mesh(surface, plane, dust, [5.4, 3.24, -4.49])

  // A toy rocket on the near ridge.
  const rocket = group(surface, [5.55, 2.11, -2.62])
  rocket.rotation.y = -0.36
  const red = lit('#ed3346'), ivory = lit('#fff3d8'), dark = lit('#383461')
  ball(rocket, dark, 0.39, [0.075, 0, 0], [1.25, 0.08, 0.54])
  cylinder(rocket, dark, 0.12, 0.17, 0.17, [0, 0.115, 0])
  const hull = new T.LatheGeometry([
    new T.Vector2(0.12, 0.19),
    new T.Vector2(0.18, 0.34),
    new T.Vector2(0.21, 0.53),
    new T.Vector2(0.2, 0.65),
    new T.Vector2(0.173, 0.762),
  ], 24)
  mesh(rocket, hull, ivory, [0, 0, 0])
  cylinder(rocket, red, 0, 0.173, 0.31, [0, 0.917, 0])
  cylinder(rocket, red, 0.19, 0.164, 0.086, [0, 0.302, 0])
  for (const side of [-1, 1])
    ball(rocket, red, 0.077, [side * 0.21, 0.244, 0], [1, 3.3, 0.76]).rotation.z = side * 0.36
  for (const [i, mat] of [dark, lit('#66dbff')].entries())
    ball(rocket, mat, i ? 0.074 : 0.103, [0, 0.595, 0.193 + i * 0.015], [1, 1, 0.25])
  ball(rocket, ivory, 0.021, [-0.026, 0.621, 0.23])
  batch(rocket)
  return surface
}
