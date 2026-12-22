import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

export type Point = [number, number, number]
export type Finish = string | T.Material
export type Update = (seconds: number) => void
export const pi = Math.PI
export function randomSource(seed: number) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 4294967296
  }
}
export function place<O extends T.Object3D>(parent: T.Object3D, obj: O, at: Point) {
  obj.position.set(...at)
  parent.add(obj)
  return obj
}
export const group = (parent: T.Object3D, at: Point = [0, 0, 0]) => place(parent, new T.Group(), at)
const finishes = new Map<string, T.Material>()
export function paint(colour: string) {
  if (!finishes.has(colour))
    finishes.set(colour, new T.MeshStandardMaterial({ color: colour, roughness: 0.79 }))
  return finishes.get(colour)!
}
const luminous = new Map<string, T.MeshBasicMaterial>()
export function lit(color: string) {
  if (!luminous.has(color)) luminous.set(color, new T.MeshBasicMaterial({ color }))
  return luminous.get(color)!
}
export const brass = new T.MeshStandardMaterial({ color: '#ffc067', roughness: 0.29, metalness: 0.66 })
export const gold = new T.MeshStandardMaterial({
  color: '#ffc35c',
  roughness: 0.22,
  metalness: 0.42,
  emissive: '#552400',
})
export const ruby = new T.MeshStandardMaterial({ color: '#c82030', roughness: 0.24, metalness: 0.23 })
export function mesh(parent: T.Object3D, geometry: T.BufferGeometry, finish: Finish, at: Point) {
  const mat = typeof finish === 'string' ? paint(finish) : finish
  const m = place(parent, new T.Mesh(geometry, mat), at)
  m.castShadow = m.receiveShadow = mat instanceof T.MeshStandardMaterial && !mat.transparent
  return m
}
export function box(p: T.Object3D, mat: Finish, size: Point, at: Point, r = 0) {
  return mesh(p, r ? new RoundedBoxGeometry(...size, 2, r) : new T.BoxGeometry(...size), mat, at)
}
const sphere = new T.SphereGeometry(1, 16, 12)
export function ball(p: T.Object3D, mat: Finish, r: number, at: Point, scale: Point = [1, 1, 1]) {
  const m = mesh(p, sphere, mat, at)
  m.scale.set(...scale).multiplyScalar(r)
  return m
}
export function cylinder(
  p: T.Object3D,
  mat: Finish,
  top: number,
  base: number,
  h: number,
  at: Point,
  n = 24,
) {
  return mesh(p, new T.CylinderGeometry(top, base, h, n), mat, at)
}
export function line(p: T.Object3D, mat: Finish, r: number, points: Point[], closed = false) {
  const curve = new T.CatmullRomCurve3(
    points.map((a) => new T.Vector3(...a)),
    closed,
  )
  return mesh(p, new T.TubeGeometry(curve, Math.max(8, points.length * 3), r, 7, closed), mat, [0, 0, 0])
}
export function relief(
  p: T.Object3D,
  mat: Finish,
  path: T.Shape,
  depth: number,
  at: Point,
  bevel = 0.01,
) {
  return mesh(
    p,
    new T.ExtrudeGeometry(path, {
      depth,
      bevelThickness: bevel,
      bevelSize: bevel,
      bevelSegments: 3,
      curveSegments: 12,
    }),
    mat,
    at,
  )
}
export function texture(w: number, h: number, draw: (c: CanvasRenderingContext2D) => void) {
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  draw(canvas.getContext('2d')!)
  const tex = new T.CanvasTexture(canvas)
  tex.colorSpace = T.SRGBColorSpace
  tex.anisotropy = 4
  return tex
}
function spot(falloff: number) {
  return texture(128, 128, (c) => {
    const g = c.createRadialGradient(64, 64, 0, 64, 64, 64)
    for (let i = 0; i <= 32; i++)
      g.addColorStop(i / 32, 'rgba(255,255,255,' + Math.pow(1 - i / 32, falloff) + ')')
    c.fillStyle = g
    c.fillRect(0, 0, 128, 128)
  })
}
const haze = spot(3),
  shade = spot(1.5)
export function glow(p: T.Object3D, at: Point, size: number, color = '#ff9326', opacity = 0.6) {
  const mat = new T.SpriteMaterial({
    map: haze,
    color,
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    opacity,
  })
  const sprite = place(p, new T.Sprite(mat), at)
  sprite.scale.setScalar(size)
  return sprite
}
export function shadow(p: T.Object3D, at: Point, w: number, d: number, opacity = 0.82, color = '#180a0a') {
  const mat = new T.MeshBasicMaterial({
    transparent: true,
    map: shade,
    color,
    depthWrite: false,
    opacity,
  })
  const m = place(p, new T.Mesh(new T.PlaneGeometry(w, d), mat), at)
  m.rotation.x = -pi / 2
  return m
}

// The footprint ends at radius 40. Keep the centre dark and feather the outer 24 pixels.
function footprint(round: boolean) {
  return texture(128, 128, c => {
    c.fillStyle = '#fff'
    for (let r = 63; r >= 32; r--) {
      c.globalAlpha = 0.16 * ((64 - r) / 32) ** 2
      c.beginPath()
      c.roundRect(64 - r, 64 - r, 2 * r, 2 * r, round ? r : r - 29)
      c.fill()
    }
  })
}
const rounded = footprint(true)
const rectangular = footprint(false)

export function contactShadow(p: T.Group, at: Point, w: number, d: number, shape: 'round' | 'box', opacity = 0.85) {
  const patch = shadow(p, at, w * 1.6, d * 1.6, opacity)
  patch.material.map = shape === 'round' ? rounded : rectangular
  return patch
}

// Combine fixed decorations that share a material. Keep lights and animated objects separate.
export function batch(root: T.Group) {
  root.updateWorldMatrix(true, true)
  const inverse = root.matrixWorld.clone().invert()
  const buckets = new Map<T.Material, T.Mesh[]>()
  root.traverse((m) => {
    if (
      !(m instanceof T.Mesh) ||
      m.matrixWorld.determinant() < 0 ||
      !m.geometry.getAttribute('uv') ||
      m.material.transparent ||
      Array.isArray(m.material)
    )
      return
    if (!buckets.has(m.material)) buckets.set(m.material, [])
    buckets.get(m.material)!.push(m)
  })
  for (const [mat, items] of buckets) {
    if (items.length < 2) continue
    const parts = items.map((m) => {
      const geo = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone()
      geo.applyMatrix4(new T.Matrix4().multiplyMatrices(inverse, m.matrixWorld))
      m.removeFromParent()
      return geo
    })
    mesh(root, mergeGeometries(parts), mat, [0, 0, 0])
  }
}
