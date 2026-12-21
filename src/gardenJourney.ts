import * as T from 'three'

const { smoothstep, lerp } = T.MathUtils
const windowPane = new T.Vector3(5.13, 4.13, -1.27)
const windowView = new T.Vector3(5.13, 4.13, -0.89)
const aim = new T.Vector3()

// Both directions follow the same path. Blend while the window fills the screen.
export function gardenPose(progress: number) {
  return {
    look: smoothstep(progress, 0, 0.62),
    approach: smoothstep(progress, 0.02, 0.82),
    outside: smoothstep(progress, 0.33, 0.55),
    settle: smoothstep(progress, 0.48, 1),
  }
}

export function approachWindow(camera: T.PerspectiveCamera, progress: number) {
  const { look, approach } = gardenPose(progress)
  camera.position.lerp(windowView, approach)
  camera.lookAt(aim.set(0, 2.05, 0).lerp(windowPane, look))
  // The room uses a wider vertical field of view on phones.
  const height = Math.tan(T.MathUtils.degToRad(camera.fov / 2))
  camera.zoom = lerp(1, Math.max(1, height * Math.max(1, camera.aspect) / 0.82), approach)
  camera.updateProjectionMatrix()
}

export function gardenWindow(scene: T.Scene, renderer: T.WebGLRenderer) {
  const layer = new T.WebGLRenderTarget(1, 1, { colorSpace: T.SRGBColorSpace })
  // Sample the garden in screen coordinates. The window frame and curtains
  // occlude it until the camera reaches the open pane.
  const glass = new T.Mesh(new T.PlaneGeometry(3.52, 3.8), new T.ShaderMaterial({
    uniforms: {
      garden: { value: layer.texture },
      resolution: { value: new T.Vector2() },
      opacity: { value: 0 },
    },
    transparent: true,
    vertexShader: `
      void main() {
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
      }
    `,
    fragmentShader: `
      uniform sampler2D garden;
      uniform vec2 resolution;
      uniform float opacity;
      void main() {
        gl_FragColor = vec4(texture2D(garden, gl_FragCoord.xy / resolution).rgb, opacity);
        #include <colorspace_fragment>
      }
    `,
  }))
  glass.position.set(4.35, 3.24, -1.4)
  glass.visible = false
  scene.add(glass)

  function draw(opacity: number, garden: () => void) {
    glass.visible = opacity > 0
    if (!glass.visible) return
    const { width, height } = renderer.domElement
    layer.setSize(width, height)
    renderer.setRenderTarget(layer)
    garden()
    renderer.setRenderTarget(null)
    glass.material.uniforms.resolution.value.set(width, height)
    glass.material.uniforms.opacity.value = opacity
  }

  function reset() {
    glass.visible = false
    layer.dispose()
  }

  return { draw, reset }
}
