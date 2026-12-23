import * as T from 'three'
import { fairyLights } from './festive'
import { readingLamp } from './furniture'
import { lampSwitch } from './lampSwitch'
import { place } from './model'
import { decorationButton } from './toys'

export function roomLighting(scene: T.Scene, camera: T.Camera, motion: MediaQueryList, redraw: () => void) {
  const warm = new T.Color(0xffddb9)
  const cool = new T.Color(0x849dff)
  const ambient = new T.HemisphereLight(warm, 0xc36252)
  scene.add(ambient)
  const key = place(scene, new T.DirectionalLight(0xffcd91), [-4, 7, 5])
  key.castShadow = true
  key.shadow.mapSize.set(2048, 2048)
  Object.assign(key.shadow.camera, { left: -9, right: 9, top: 8, bottom: -8, near: 0.1, far: 24 })
  key.shadow.camera.updateProjectionMatrix()
  key.shadow.normalBias = 0.019
  key.shadow.bias = -0.00025
  key.shadow.radius = 4
  const fairy = fairyLights()

  function floorLamp(root: T.Group) {
    const lamp = readingLamp(root)
    const menu = document.querySelector<HTMLElement>('#menu-overlay')!
    const elfStart = document.querySelector<HTMLButtonElement>('#elf-start')!
    const { button, project } = decorationButton(menu, lamp)
    const dimmer = lampSwitch()
    button.setAttribute('aria-pressed', 'true')
    button.onclick = () => {
      button.setAttribute('aria-pressed', String(dimmer.toggle(performance.now() / 1000)))
      if (motion.matches) redraw()
    }

    let previous: number | undefined
    return (seconds: number) => {
      const hidden = menu.inert || elfStart.hidden
      if (button.hidden !== hidden) button.hidden = hidden
      if (!hidden) project(camera)
      // Keep the original lighting for every hiding place, including the lampshade.
      const brightness = dimmer.brightness(seconds, motion.matches || hidden)
      const level = elfStart.hidden ? 1 : brightness ** 2
      if (previous === level) return
      previous = level
      lamp.setBrightness(level)
      fairy.setBrightness(level)
      scene.environmentIntensity = T.MathUtils.lerp(0.018, 0.115, level)
      ambient.color.lerpColors(cool, warm, level)
      ambient.intensity = T.MathUtils.lerp(0.07, 0.36, level)
      key.intensity = 0.55 * level
    }
  }

  return { addFairyLight: fairy.add, floorLamp }
}
