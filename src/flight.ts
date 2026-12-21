import * as T from 'three'
import type { flightPose } from './flightPose'
import { group, lit, mesh, pi, place, randomSource, texture } from './model'

function starfield() {
  return texture(768, 768, (c) => {
    const random = randomSource(712)
    const haze = c.createLinearGradient(0, 0, 620, 768)
    haze.addColorStop(0, '#070b29')
    haze.addColorStop(0.36, '#132766')
    haze.addColorStop(0.5, '#533880')
    haze.addColorStop(0.65, '#142553')
    haze.addColorStop(1, '#060921')
    c.fillStyle = haze
    c.fillRect(0, 0, 768, 768)
    for (let i = 0; i < 900; i++) {
      const x = random() * 768, y = random() * 768
      const r = 0.45 + random() ** 6 * 2
      c.fillStyle = i % 3 ? '#cff4ff' : '#ffe3ad'
      c.beginPath()
      c.arc(x, y, r, 0, 2 * pi)
      c.fill()
      if (r > 2.3) {
        c.fillRect(x - 7, y - 0.6, 14, 1.2)
        c.fillRect(x - 0.6, y - 8, 1.2, 16)
      }
    }
  })
}

function passingPlanet(parent: T.Group) {
  const planet = group(parent, [-0.68, 0, -0.5])
  const map = texture(256, 128, (c) => {
    const bands = c.createLinearGradient(0, 0, 0, 128)
    for (const [offset, colour] of [
      [0, '#fffaca'], [0.2, '#f9b85f'], [0.36, '#ea7553'], [0.39, '#ffce83'],
      [0.49, '#ffdc94'], [0.51, '#e87552'], [0.67, '#cb4761'], [0.7, '#ffba7c'], [1, '#7f3157'],
    ] as const) bands.addColorStop(offset, colour)
    c.fillStyle = bands
    c.fillRect(0, 0, 256, 128)
  })
  mesh(planet, new T.SphereGeometry(0.43, 40, 28), new T.MeshBasicMaterial({ map }), [0, 0, 0])
  for (const [radius, width, colour] of [[0.66, 0.038, '#ffeda9'], [0.76, 0.009, '#ffbd85']] as const) {
    const orbit = new T.TorusGeometry(radius, width, 10, 64)
    mesh(planet, orbit, lit(colour), [0, 0, 0]).rotation.x = 1.25
  }
  planet.rotation.set(0, -0.32, 0.42, 'YXZ')
  return planet
}

export function flightEffects(scene: T.Scene, lamp: T.PointLight) {
  const outside = group(scene, [4.35, 3.24, -1.62])
  // Match the top of the winter sky when the cottage drops below the sill.
  mesh(outside, new T.PlaneGeometry(16, 12), lit('#050e38'), [0, 0, -4])
  const planet = passingPlanet(outside)
  const night = new T.MeshBasicMaterial({ map: starfield(), transparent: true, depthWrite: false })
  const sky = mesh(outside, new T.PlaneGeometry(6, 6), night, [0, 0, -1.12])
  sky.renderOrder = 1

  const random = randomSource(1225)
  const stars = Array.from({ length: 230 }, () => ({
    x: random() * 4.4 - 2.2,
    y: random() * 6,
    depth: 0.3 + random() * 0.7,
  }))
  const trails = new T.BufferGeometry()
  const positions = new T.BufferAttribute(new Float32Array(stars.length * 6), 3)
  const colours = new T.BufferAttribute(new Float32Array(stars.length * 6), 3)
  stars.forEach((star, i) => {
    const colour = new T.Color(['#b5f6ff', '#ffdf98', '#a3a8ff', '#ffffff'][i % 4])
    colour.multiplyScalar(star.depth).toArray(colours.array, i * 6)
    colour.multiplyScalar(0.04).toArray(colours.array, i * 6 + 3)
  })
  trails.setAttribute('position', positions)
  trails.setAttribute('color', colours)
  const streaks = new T.LineBasicMaterial({
    vertexColors: true, transparent: true, depthWrite: false, blending: T.AdditiveBlending,
  })
  const lines = place(outside, new T.LineSegments(trails, streaks), [0, 0, 0.1])
  lines.frustumCulled = false
  lines.renderOrder = 2
  const normal = lamp.color.clone()
  const intensity = lamp.intensity
  const ignition = new T.Color('#ff9c3f')
  const cruise = new T.Color('#70cbff')
  const windowView = new T.Vector3(2.28, 3.42, 5.35)
  const aim = new T.Vector3()
  const centre = new T.Vector3(3.72, 3.12, -1.27)

  function update(pose: ReturnType<typeof flightPose>, camera: T.Camera) {
    outside.visible = true
    night.opacity = pose.skyOpacity
    planet.position.y = pose.planetY
    planet.visible = Math.abs(planet.position.y) < 3
    lines.scale.y = pose.direction
    streaks.opacity = Math.sqrt(pose.speed)
    stars.forEach(({ x, y, depth }, i) => {
      const height = 3 - ((y + pose.distance * depth) % 6)
      positions.setXYZ(i * 2, x, height, 0)
      positions.setXYZ(i * 2 + 1, x, height + (0.025 + pose.speed * depth * 0.76), 0)
    })
    positions.needsUpdate = true
    lamp.color.copy(normal).lerp(ignition, pose.ignition).lerp(cruise, pose.speed)
    lamp.intensity = intensity + pose.ignition * 58 + pose.speed * 28
    camera.position.lerp(windowView, pose.approach)
    camera.position.y += pose.shake
    aim.set(0, 2.05, 0).lerp(centre, pose.approach)
    aim.y += pose.shake
    camera.lookAt(aim)
    camera.rotateZ(pose.roll)
  }

  function reset() {
    outside.visible = false
    lamp.color.copy(normal)
    lamp.intensity = intensity
  }
  reset()
  return { update, reset }
}
