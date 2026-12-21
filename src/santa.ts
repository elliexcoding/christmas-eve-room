import * as T from 'three'
import { ball, batch, box, cylinder, group, line, lit, mesh, pi } from './model'
import { decoyHead, ordinaryCostume } from './decoys'
import { warningSign } from './showdown'

// As with the elf, the origin is between the eyes.
export function createSanta() {
  const santa = new T.Group()
  const fur = '#fff9e8'
  const red = new T.MeshStandardMaterial({ color: '#df102b', emissive: '#630012' })
  const skin = '#ffb484'
  const ink = '#351527'
  const brass = lit('#ffd067')
  ball(santa, red, 0.257, [0, -0.292, -0.21], [1.08, 0.88, 0.78])
  ball(santa, skin, 0.213, [0, 0.003, -0.175], [1, 0.86, 0.83])

  ball(santa, red, 0.22, [0, 0.18, -0.165], [1, 0.75, 0.82])
  ball(santa, red, 0.117, [-0.133, 0.246, -0.15], [0.96, 0.71, 0.86]).rotation.z = 0.43
  ball(santa, fur, 0.073, [-0.21, 0.205, 0.01])
  ball(santa, fur, 0.239, [0, 0.128, -0.13], [1, 0.235, 0.89])

  ball(santa, fur, 0.21, [0, -0.136, -0.103], [1, 0.79, 0.76])
  for (let i = -4; i <= 4; i++) {
    const angle = i * 0.37
    ball(santa, fur, 0.066, [0.169 * Math.sin(angle), -0.07 - 0.173 * Math.cos(angle), -0.049])
  }
  ball(santa, ink, 0.04, [0, -0.146, 0.058], [1, 0.77, 0.35])
  box(santa, brass, [0.038, 0.009, 0.01], [0, -0.007, 0.057])
  for (const side of [-1, 1]) {
    ball(santa, skin, 0.042, [side * 0.207, -0.012, -0.13])
    ball(santa, fur, 0.037, [side * 0.181, 0.041, -0.087], [0.97, 1.78, 1])
    ball(santa, '#ff7567', 0.042, [side * 0.14, -0.047, -0.023], [1, 0.71, 0.61])
    ball(santa, ink, 0.021, [side * 0.078, 0.005, 0.001], [1, 1.24, 1])
    ball(santa, lit('#ffffff'), 0.007, [side * 0.078 - 0.006, 0.013, 0.023])
    ball(santa, fur, 0.047, [side * 0.084, 0.066, 0.004], [1, 0.34, 0.5]).rotation.z = -side * 0.19
    mesh(santa, new T.TorusGeometry(0.061, 0.006, 8, 24), brass, [side * 0.078, -0.007, 0.057])
    ball(santa, fur, 0.081, [side * 0.067, -0.101, 0.058], [1, 0.49, 0.61]).rotation.z = -side * 0.3
    ball(santa, red, 0.084, [side * 0.229, -0.215, -0.123], [1, 1.3, 1])
  }
  ball(santa, '#ff8663', 0.051, [0, -0.052, 0.077], [1.14, 0.86, 0.8])

  const board = noEntrySign(santa)
  ball(board, fur, 0.058, [-0.07, -0.24, -0.043])
  ball(board, red, 0.065, [-0.014, -0.212, 0])
  batch(santa)
  return santa
}

function noEntrySign(parent: T.Group) {
  const board = group(parent, [warningSign.x, warningSign.y, 0])
  cylinder(board, '#834327', 0.016, 0.016, 0.28, [0, -0.133, -0.04])
  cylinder(board, lit('#ffd067'), warningSign.radius, warningSign.radius, 0.02, [0, 0, 0]).rotation.x = pi / 2
  cylinder(board, lit('#d51129'), 0.095, 0.095, 0.02, [0, 0, 0.012]).rotation.x = pi / 2
  box(board, lit('#fffbe9'), [0.138, 0.038, 0.01], [0, 0, 0.025], 0.005)
  return board
}

export function createReindeer() {
  const reindeer = new T.Group()
  const figure = group(reindeer, [0, 0, -0.164])
  decoyHead(figure, 'reindeer')
  ordinaryCostume(figure, 'reindeer')
  line(reindeer, '#99512d', 0.05, [[0.17, -0.24, -0.16], [0.235, -0.225, -0.09], [0.3, -0.17, -0.02]])
  const board = noEntrySign(reindeer)
  ball(board, '#582e1e', 0.053, [-0.025, -0.215, 0])
  batch(reindeer)
  return reindeer
}
