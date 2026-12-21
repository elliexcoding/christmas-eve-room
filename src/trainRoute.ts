import * as T from 'three'

// The first and last sections run straight along the rug under the parked train.
export function trainRoute(base: T.Group, space: boolean) {
  const point = (x: number, y: number, z: number) => base.worldToLocal(new T.Vector3(x, y, z))
  return new T.CatmullRomCurve3([
    new T.Vector3(0.26, 0, 0),
    new T.Vector3(0.53, 0, 0),
    point(-0.63, 0.31, 2.08),
    point(-0.85, 0.98, 1.77),
    point(-1.82, space ? 2.54 : 1.52, 1.32),
    point(-2.56, space ? 3.55 : 2.31, 0.32),
    point(-3.04, space ? 3.89 : 2.97, -0.55),
    point(-3.98, space ? 4.07 : 3.2, -0.94),
    point(-5.04, space ? 4.16 : 3.35, -0.38),
    point(-5.43, space ? 4.04 : 3.21, 0.58),
    point(-5.12, space ? 3.73 : 2.68, 1.48),
    point(-4.2, space ? 3.15 : 2.07, 2.09),
    point(-3.14, space ? 2.39 : 1.57, 2.57),
    point(-2.64, space ? 1.48 : 1.08, 2.92),
    point(-2.38, 0.5, 2.8),
    new T.Vector3(-0.78, 0.09, 0.27),
    new T.Vector3(-0.62, 0, 0),
    new T.Vector3(-0.54, 0, 0),
    new T.Vector3(0.04, 0, 0),
  ], true)
}
