import * as T from 'three'

// Keep the projection from the start of the round so the paint stays fixed as the camera moves.
export function createCamouflage(root: T.Group, pattern: T.Texture) {
  const patchSize = 256
  const background = new T.FramebufferTexture(patchSize, patchSize)
  background.magFilter = background.minFilter = T.LinearFilter
  const origin = new T.Vector2()
  const centre = new T.Vector2()
  const size = new T.Vector2()
  const capturedSize = new T.Vector2()
  const projection = new T.Matrix4()
  const eyes = new T.Vector3()
  const unit = { value: 1 }
  const material = new T.ShaderMaterial({
    uniforms: {
      background: { value: background }, pattern: { value: pattern },
      origin: { value: origin }, centre: { value: centre }, unit,
      capturedSize: { value: capturedSize }, paintProjection: { value: projection },
    },
    vertexShader: `
      uniform mat4 paintProjection;
      uniform vec2 capturedSize;
      varying vec2 pixel;
      varying vec3 facing;
      void main() {
        vec4 projected = paintProjection * modelMatrix * vec4(position, 1.0);
        pixel = (projected.xy / projected.w + 1.0) * 0.5 * capturedSize;
        facing = (normalMatrix * normal) * mat3(viewMatrix);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform sampler2D background, pattern;
      uniform vec2 origin, centre;
      uniform float unit;
      varying vec2 pixel;
      varying vec3 facing;
      void main() {
        vec2 local = (pixel - centre) / unit;
        vec2 brush = vec2(local.x, local.y - 0.35 * local.x);
        float broad = texture2D(pattern, fract(brush * vec2(1.1, 2.0) + 0.25)).r;
        float fine = texture2D(pattern, fract(brush * vec2(2.1, 5.5) + broad * 0.08)).r;
        float tone = mix(broad, fine, 0.35) - 0.6;
        vec2 shift = tone * unit * vec2(0.065, 0.035);
        vec2 size = vec2(textureSize(background, 0));
        vec2 uv = (pixel - origin + shift) / size;
        vec2 d = unit * 0.025 / size;
        vec3 cloth = (texture2D(background, uv).rgb * 2.0
                    + texture2D(background, uv + d).rgb + texture2D(background, uv - d).rgb
                    + texture2D(background, uv + vec2(d.x, -d.y)).rgb
                    + texture2D(background, uv + vec2(-d.x, d.y)).rgb) / 6.0;
        // Rim lighting would give away the outline on dark backgrounds.
        float light = dot(normalize(facing), vec3(-0.4, 0.8, 0.2));
        vec3 colour = cloth * (0.91 + 0.48 * tone + 0.31 * light);
        gl_FragColor = vec4(colour + 0.03 * (light + tone), 1.0);
      }
    `,
  })

  material.onBeforeRender = (renderer, _scene, camera) => {
    renderer.getDrawingBufferSize(size)
    if (size.equals(capturedSize)) return
    capturedSize.copy(size)
    projection.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse)
    eyes.copy(root.position).project(camera)
    centre.set(eyes.x + 1, eyes.y + 1).multiply(size).multiplyScalar(0.5)
    eyes.copy(root.position)
    eyes.y += root.scale.y
    unit.value = (eyes.project(camera).y + 1) * size.y / 2 - centre.y
    origin.copy(centre).subScalar(patchSize / 2).round()
    origin.x = T.MathUtils.clamp(origin.x, 0, Math.max(0, size.x - patchSize))
    origin.y = T.MathUtils.clamp(origin.y, 0, Math.max(0, size.y - patchSize))
    renderer.copyFramebufferToTexture(background, origin)
  }

  const originals = new Map<T.Mesh, { material: T.Material; renderOrder: number }>()
  return {
    apply() {
      if (originals.size) return
      capturedSize.set(0, 0)
      root.traverse(part => {
        if (!(part instanceof T.Mesh)) return
        originals.set(part, { material: part.material, renderOrder: part.renderOrder })
        part.material = material
        part.renderOrder = 1
      })
    },
    reveal() {
      for (const [part, original] of originals) Object.assign(part, original)
      originals.clear()
    },
  }
}
