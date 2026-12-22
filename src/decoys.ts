import * as T from 'three'
import { ball, box, cylinder, group, line, lit } from './model'
import type { Decoy } from './hidingPlaces'

const cream = '#fff5dd'
const white = lit(cream)
const ink = '#251729'
const biscuit = '#c86b31'
const fur = '#99512d'
const red = '#ca1930'

export function decoyHead(parent: T.Group, kind: Exclude<Decoy, 'impostor'>) {
  const colour = { gingerbread: biscuit, snowman: '#e1f5ff', reindeer: fur, santa: '#ffbf8c' }[kind]
  // Keep the face separate from the ears when the head is batched.
  const base = new T.MeshStandardMaterial({ color: colour, roughness: 0.79 })
  const complexion = ball(parent, base, 0.195, [0, 0, 0], [1, 1, 0.9])
  for (const side of [-1, 1]) {
    ball(parent, ink, 0.029, [side * 0.073, 0, 0.165])
    ball(parent, white, 0.009, [side * 0.073 - 0.008, 0.012, 0.19])
    if (kind === 'reindeer') {
      ball(parent, fur, 0.06, [side * 0.21, 0.035, 0], [1.55, 0.8, 1]).rotation.z = side * 0.52
      line(parent, '#582e1e', 0.022, [
        [side * 0.13, 0.08, -0.08], [side * 0.28, 0.23, -0.08], [side * 0.32, 0.36, -0.08],
      ])
      line(parent, '#582e1e', 0.018, [[side * 0.28, 0.23, -0.08], [side * 0.38, 0.29, -0.08]])
    }
    if (kind === 'santa') {
      ball(parent, cream, 0.091, [side * 0.11, -0.099, 0.09])
      ball(parent, cream, 0.064, [side * 0.061, -0.067, 0.173], [1.3, 0.62, 0.62])
    }
    if (kind === 'gingerbread') ball(parent, lit('#ff5360'), 0.03, [side * 0.119, -0.044, 0.133])
  }
  if (kind === 'santa') {
    ball(parent, cream, 0.134, [0, -0.147, 0.1])
    ball(parent, '#ff845d', 0.043, [0, -0.035, 0.19])
  } else if (kind === 'reindeer') {
    ball(parent, '#ffd396', 0.105, [0, -0.08, 0.134], [1.16, 0.82, 0.8])
    ball(parent, lit('#ff263a'), 0.062, [0, -0.048, 0.202])
  } else if (kind === 'snowman') {
    cylinder(parent, '#ff7815', 0.005, 0.04, 0.17, [0.055, -0.038, 0.22]).rotation.z = -1.55
    for (let i = -2; i <= 2; i++) ball(parent, ink, 0.012, [i * 0.036, -0.095 + i * i * 0.007, 0.154])
  } else {
    line(parent, white, 0.013, [[-0.071, -0.065, 0.151], [0, -0.102, 0.154], [0.071, -0.065, 0.151]])
    line(parent, white, 0.013, [[-0.12, 0.095, 0.11], [0, 0.067, 0.17], [0.12, 0.095, 0.11]])
  }
  return { complexion, base, cheeks: undefined }
}

export function ordinaryCostume(parent: T.Group, kind: Exclude<Decoy, 'impostor'>, coat: T.Material) {
  if (kind === 'snowman') {
    cylinder(parent, coat, 0.21, 0.21, 0.036, [0, 0.138, 0])
    cylinder(parent, coat, 0.136, 0.128, 0.195, [0, 0.23, 0])
    cylinder(parent, cream, 0.135, 0.135, 0.048, [0, 0.185, 0])
    ball(parent, coat, 0.224, [0, -0.335, 0])
    cylinder(parent, red, 0.171, 0.18, 0.073, [0, -0.159, 0])
    for (const y of [-0.28, -0.38]) ball(parent, ink, 0.027, [0, y, 0.217])
    return
  }
  ball(parent, coat, 0.153, [0, -0.284, 0], [1, 1.24, 0.9])
  for (const side of [-1, 1]) {
    const arm = group(parent, [side * 0.161, -0.23, 0])
    arm.rotation.z = side * 0.94
    ball(arm, coat, 0.059, [0, 0, 0], [1, 2.17, 1])
    ball(parent, coat, 0.071, [side * 0.089, -0.45, 0], [1, 1.72, 1])
    if (kind === 'gingerbread') cylinder(arm, white, 0.059, 0.059, 0.023, [0, -0.048, 0])
  }
  if (kind === 'santa') {
    cylinder(parent, coat, 0.012, 0.183, 0.262, [0, 0.237, 0])
    ball(parent, cream, 0.196, [0, 0.109, 0], [1, 0.21, 1])
    ball(parent, cream, 0.055, [0, 0.364, 0])
    cylinder(parent, ink, 0.158, 0.152, 0.053, [0, -0.341, 0])
    box(parent, white, [0.069, 0.059, 0.019], [0, -0.341, 0.151])
  } else if (kind === 'gingerbread') {
    for (const y of [-0.256, -0.347]) ball(parent, red, 0.033, [0, y, 0.13])
  } else {
    cylinder(parent, red, 0.139, 0.163, 0.062, [0, -0.183, 0])
  }
}
