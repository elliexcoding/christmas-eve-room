import * as T from 'three'
import { box, gold, group, line, mesh, pi, relief, texture } from './model'

export function snowboard(root: T.Group) {
  const board = group(root, [-2.63, 0.018, -0.21])
  board.rotation.set(-0.225, 0.1, 0.068)
  const outline = new T.Shape()
  outline.moveTo(-0.32, 0.38)
  outline.bezierCurveTo(-0.36, -0.12, 0.36, -0.12, 0.32, 0.38)
  outline.quadraticCurveTo(0.252, 1.95, 0.32, 3.6)
  outline.bezierCurveTo(0.36, 4.11, -0.36, 4.11, -0.32, 3.6)
  outline.quadraticCurveTo(-0.252, 1.95, -0.32, 0.38)
  relief(board, '#f5d6a5', outline, 0.055, [0, 0, 0], 0.012)
  const print = texture(256, 1536, (c) => {
    c.fillStyle = '#12304b'
    c.fillRect(0, 0, 256, 1536)
    c.fillStyle = '#fa5740'
    c.beginPath()
    c.arc(128, 145, 74, 0, 2 * pi)
    c.fill()
    for (const colour of ['#fce9be', '#75cfc3', '#107873', '#10414f']) {
      c.fillStyle = colour
      c.fill(new Path2D('M0 220 L58 152 L91 191 L153 110 L256 242 L256 1536 L0 1536 Z'))
      c.translate(0, 52)
    }
    for (const [i, colour] of ['#f5cd79', '#e04727', '#f5cd79'].entries()) {
      c.fillStyle = colour
      c.fillRect(0, 234 + i * 31, 256, 18)
    }
  })
  const face = new T.ShapeGeometry(outline)
  const v = face.attributes.position
  for (let i = 0; i < v.count; i++) face.attributes.uv.setXY(i, 0.5 + v.getX(i) / 0.66, v.getY(i) / 4)
  mesh(board, face, new T.MeshStandardMaterial({ map: print }), [0, 0, 0.069])
  for (const s of [-1, 1]) {
    const binding = group(board, [0, 1.94 + s * 0.63, 0.102])
    binding.rotation.z = s * 0.21
    box(binding, '#16242f', [0.56, 0.291, 0.066], [0, 0, 0], 0.03)
    box(binding, '#223341', [0.094, 0.319, 0.37], [0.235, 0, 0.16], 0.04)
    for (const x of [-0.184, 0.085]) {
      line(binding, '#f4bb60', 0.043, [[x, -0.132, 0], [x, 0, 0.188], [x, 0.132, 0]])
      box(binding, gold, [0.107, 0.066, 0.064], [x, 0.085, 0.148], 0.012).rotation.x = -pi / 4
    }
  }
}
