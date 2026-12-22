import * as T from 'three'
import {
  ball, batch, box, cylinder, glow, gold, group, line, lit, mesh, pi, randomSource, relief, shadow,
  texture, type Finish, type Point,
} from './model'
import type { Toy } from './toys'

const icing = new T.MeshStandardMaterial({ color: '#fff6df', emissive: '#6c5943', roughness: 0.6 })
const cherry = new T.MeshStandardMaterial({ color: '#ee1429', emissive: '#610311', roughness: 0.23 })
const mint = new T.MeshStandardMaterial({ color: '#078557', emissive: '#00331c', roughness: 0.28 })
const chocolate = '#632712'
const windowX = 0.216
const windowGlow = 0.26

function bakedBiscuit() {
  const map = texture(256, 256, (c) => {
    const random = randomSource(2512)
    c.fillStyle = '#ca6b2e'
    c.fillRect(0, 0, 256, 256)
    for (let i = 0; i < 7600; i++) {
      const size = 0.5 + random() ** 3 * 4
      c.fillStyle = random() < 0.5 ? '#7027085c' : '#ffbb645e'
      c.fillRect(random() * 256, random() * 256, size, size)
    }
  })
  map.wrapS = map.wrapT = T.RepeatWrapping
  return new T.MeshStandardMaterial({ map, emissiveMap: map, emissive: '#632e0b', roughness: 0.94 })
}

function peppermint(house: T.Group) {
  const swirl = texture(128, 128, (c) => {
    c.fillStyle = '#fff4df'
    c.fillRect(0, 0, 128, 128)
    c.translate(64, 64)
    c.fillStyle = '#dc1026'
    for (let i = 0; i < 7; i++) {
      c.rotate(2 * pi / 7)
      c.beginPath()
      c.moveTo(0, 0)
      c.quadraticCurveTo(37, -22, 68, 0)
      c.lineTo(63, 31)
      c.quadraticCurveTo(45, -5, 0, 0)
      c.fill()
    }
  })
  const sweet = new T.MeshStandardMaterial({ map: swirl, emissiveMap: swirl, emissive: '#92776a', roughness: 0.26 })
  ball(house, icing, 0.093, [0, 0.46, 0.211], [1, 1, 0.36])
  mesh(house, new T.CircleGeometry(0.075, 32), sweet, [0, 0.46, 0.246])
  mesh(house, new T.TorusGeometry(0.076, 0.006, 6, 32), icing, [0, 0.46, 0.246])
}

function arch(parent: T.Group, finish: Finish, width: number, height: number, z: number) {
  const shape = new T.Shape()
  const r = width / 2
  shape.moveTo(-r, 0)
  shape.lineTo(r, 0)
  shape.lineTo(r, height - r)
  shape.absarc(0, height - r, r, 0, pi, false)
  shape.closePath()
  relief(parent, finish, shape, 0.012, [0, 0, z], 0.005)
}

function sugarWindow(parent: T.Group) {
  arch(parent, chocolate, 0.158, 0.191, 0)
  arch(parent, lit('#ffdf84'), 0.13, 0.18, 0.01)
  box(parent, chocolate, [0.014, 0.18, 0.014], [0, 0.09, 0.03])
  box(parent, chocolate, [0.144, 0.014, 0.014], [0, 0.088, 0.03])
  box(parent, icing, [0.188, 0.026, 0.057], [0, 0, 0.017], 0.012)
  line(parent, icing, 0.012, [
    [-0.083, 0.118, 0.02], [-0.052, 0.178, 0.02], [0, 0.197, 0.02],
    [0.052, 0.178, 0.02], [0.083, 0.118, 0.02],
  ])
}

function frontDoor(house: T.Group) {
  const door = group(house, [0, 0.046, 0.208])
  arch(door, icing, 0.183, 0.264, 0)
  arch(door, cherry, 0.143, 0.244, 0.016)
  mesh(door, new T.TorusGeometry(0.037, 0.015, 7, 20), mint, [0, 0.169, 0.038])
  for (const side of [-1, 1]) {
    ball(door, cherry, 0.014, [side * 0.015, 0.207, 0.052], [1.3, 0.86, 0.7])
  }
  ball(door, gold, 0.015, [0.046, 0.084, 0.04])
  box(door, chocolate, [0.198, 0.03, 0.076], [0, 0.012, 0.046], 0.01)
}

function icedRoof(house: T.Group, biscuit: T.Material) {
  for (const side of [-1, 1]) {
    const roof = group(house, [0.207 * side, 0.535, 0])
    roof.rotation.z = -side * 0.7
    box(roof, biscuit, [0.556, 0.058, 0.504], [0, 0, 0], 0.014)
    for (let row = 0; row < 4; row++) {
      const scallops: Point[] = []
      for (let i = 0; i <= 8; i++) {
        const x = -0.208 + 0.12 * row + (i % 2 ? 0.057 : 0)
        scallops.push([side * x, 0.03, (i - 4) * 0.06])
      }
      line(roof, icing, 0.012, scallops)
    }
    box(roof, icing, [0.565, 0.041, 0.06], [0, 0.034, 0.237], 0.018)
    const edge: Point[] = []
    for (let i = 0; i <= 10; i++) {
      const x = side * (i - 5) * 0.053
      edge.push([x, i % 2 ? 0.004 : 0.036, 0.254])
      if (i % 2) {
        ball(roof, i % 4 === 1 ? mint : cherry, 0.03, [x, 0.043, 0.26], [1, 1, 0.82])
      }
    }
    line(roof, icing, 0.021, edge)
    for (let i = 0; i < 5; i++) {
      const z = (i - 2) * 0.098
      ball(roof, icing, 0.052, [side * 0.25, 0.021, z], [0.72, i % 2 ? 1.25 : 0.84, 1.06])
    }
  }
  line(house, icing, 0.036, [[0, 0.73, -0.232], [0, 0.73, 0], [0, 0.73, 0.255]])
  ball(house, cherry, 0.036, [0, 0.74, 0.263])
  const chimney = group(house, [0.219, 0.613, -0.064])
  box(chimney, biscuit, [0.119, 0.229, 0.127], [0, 0, 0], 0.012)
  box(chimney, chocolate, [0.149, 0.04, 0.15], [0, 0.096, 0], 0.009)
  box(chimney, icing, [0.159, 0.044, 0.165], [0, 0.125, 0], 0.021)
  for (const x of [-0.048, 0.022]) {
    ball(chimney, icing, 0.019, [x, 0.104, 0.071], [1, x < 0 ? 1.2 : 1.9, 0.65])
  }
}

function cottage(house: T.Group) {
  const biscuit = bakedBiscuit()
  const gable = new T.Shape()
  gable.moveTo(-0.35, 0)
  gable.lineTo(0.35, 0)
  gable.lineTo(0.35, 0.38)
  gable.lineTo(0, 0.68)
  gable.lineTo(-0.35, 0.38)
  gable.closePath()
  relief(house, biscuit, gable, 0.388, [0, 0.01, -0.194], 0.012)
  box(house, icing, [0.81, 0.05, 0.55], [0, 0.025, 0], 0.025)
  const stripes = texture(64, 128, (c) => {
    c.fillStyle = '#fff6e1'
    c.fillRect(0, 0, 64, 128)
    c.fillStyle = '#e11b2b'
    c.transform(1, -0.5, 0, 1, 0, 0)
    for (let i = 0; i < 5; i++) c.fillRect(0, i * 32, 64, 15)
  })
  const cane = new T.MeshStandardMaterial({ map: stripes, emissiveMap: stripes, emissive: '#816757', roughness: 0.3 })
  for (const side of [-1, 1]) {
    cylinder(house, cane, 0.027, 0.027, 0.345, [side * 0.345, 0.215, 0.203], 16)
    sugarWindow(group(house, [windowX * side, 0.123, 0.207]))
    const sideWindow = group(house, [side * 0.363, 0.123, 0])
    sideWindow.rotation.y = side * pi / 2
    sugarWindow(sideWindow)
    for (let i = 0; i < 3; i++) {
      const x = side * (0.146 + i * 0.068)
      ball(house, i === 1 ? cherry : mint, 0.034, [x, 0.064, 0.245], [1, i === 1 ? 1.28 : 1, 1])
    }
  }
  icedRoof(house, biscuit)
  peppermint(house)
  frontDoor(house)
}

export function gingerbread(root: T.Group): Toy {
  const base = group(root, [3.46, 1.38, -1.01])
  base.rotation.y = 0.07
  shadow(base, [0, 0.005, 0], 1.15, 0.69)
  const house = group(base)
  cottage(house)
  batch(house)
  const windows = [-windowX, windowX].map(x => glow(house, [x, 0.214, 0.264], 0.59, '#ffac36', windowGlow))
  return {
    base, label: 'Rock the gingerbread house', width: 0.95, height: 0.78, duration: 2.1,
    pose(t) {
      const angle = 0.2 * Math.sin(5 * pi * t) * (1 - t)
      house.rotation.z = angle
      house.position.y = 0.405 * Math.abs(Math.sin(angle))
      for (const pane of windows) pane.material.opacity = windowGlow + 4 * Math.abs(angle)
    },
  }
}
