import * as T from 'three'
import type { Point } from './model'

const rug = ['horse', 'book', 'train'] as const
const parcels = ['redGift', 'creamGift'] as const
const stockings = ['greenSock', 'redSock'] as const
const baubles = ['ruby', 'gold'] as const

// Move the train to the clear side of the rug whenever the horse and book trade places.
export const layouts = [
  rug, [...rug, 'guard'], [...rug, 'teddy'], [...rug, ...parcels], [...rug, ...stockings],
  [...parcels, 'teddy'], [...stockings, 'guard'], [...baubles, 'guard', 'teddy'],
  [...parcels, ...stockings], [...baubles, ...parcels, 'guard'],
  [...rug, ...parcels, 'guard'], [...rug, ...stockings, 'teddy'],
  [...rug, ...baubles, 'guard', 'teddy'], [...rug, ...parcels, ...stockings],
  [...parcels, ...stockings, ...baubles], [...parcels, ...stockings, ...baubles, 'guard', 'teddy'],
  [...rug, ...parcels, ...baubles, 'teddy'], [...rug, ...stockings, ...baubles, 'guard'],
] as const

export type Piece = (typeof layouts)[number][number]
type Layout = readonly Piece[]

export function nextLayouts(previous: Layout, mode: 'extreme' | 'legendary') {
  const min = mode === 'extreme' ? 3 : 6
  return layouts.filter(layout => {
    const shared = layout.filter(piece => previous.includes(piece)).length
    const moved = layout.length + previous.length - 2 * shared
    return moved >= min && moved <= min + 2
  })
}

export function roomShuffle(redrawShadows: () => void) {
  const pieces = new Map<Piece, { move: (away: boolean) => void; home: T.Matrix4; root: T.Group }>()
  let current: Layout = []

  function add(name: Piece, root: T.Group, offset: Point, turn = 0) {
    const position = root.position.clone()
    const angle = root.rotation.y
    const destination = position.clone().add(new T.Vector3(...offset))
    root.updateWorldMatrix(true, false)
    const home = root.matrixWorld.clone().invert()
    function move(away: boolean) {
      root.position.copy(away ? destination : position)
      root.rotation.y = away ? angle + turn : angle
    }
    pieces.set(name, { move, home, root })
  }

  function swap(a: Piece, first: T.Group, b: Piece, second: T.Group) {
    const delta = second.position.clone().sub(first.position)
    add(a, first, delta.toArray())
    add(b, second, delta.negate().toArray())
  }

  function apply(layout: Layout) {
    if (!current.length && !layout.length) return
    for (const [name, piece] of pieces) piece.move(layout.includes(name))
    current = layout
    redrawShadows()
  }

  // Hiding places are authored in the original room. Follow the same point on the moved model.
  function eyes(name: Piece, point: Point): Point {
    if (!current.includes(name)) return point
    const { root, home } = pieces.get(name)!
    return root.localToWorld(new T.Vector3(...point).applyMatrix4(home)).toArray()
  }

  function next(mode: 'extreme' | 'legendary') {
    const choices = nextLayouts(current, mode)
    apply(choices[Math.floor(Math.random() * choices.length)])
  }

  return { add, swap, next, eyes, apply }
}

export type RoomShuffle = ReturnType<typeof roomShuffle>
