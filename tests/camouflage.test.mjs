import assert from 'node:assert/strict'
import test from 'node:test'
import * as T from 'three'
import { createCamouflage } from '../src/camouflage.ts'

test('camouflage covers every part and restores the current costume after each reveal', () => {
  const elf = new T.Group()
  const hat = new T.Group()
  const face = new T.Mesh()
  const bell = new T.Mesh()
  hat.add(bell)
  elf.add(face, hat)
  const gold = bell.material
  const otherBell = new T.Mesh(bell.geometry, gold)
  const camouflage = createCamouflage(elf, new T.Texture())

  for (const colour of ['red', 'green']) {
    const skin = new T.MeshBasicMaterial({ color: colour })
    face.material = skin
    camouflage.apply()
    assert.notEqual(face.material, skin)
    assert.equal(bell.material, face.material)
    assert.equal(otherBell.material, gold)
    camouflage.reveal()
    camouflage.reveal()
    assert.equal(face.material, skin)
    assert.equal(bell.material, gold)
    assert.equal(bell.renderOrder, 0)
  }
})

test('paint stays fixed when the camera moves and refreshes on resize or a new round', () => {
  const elf = new T.Group()
  elf.position.set(-4, 2, 0)
  const face = new T.Mesh()
  const hat = new T.Mesh()
  elf.add(face, hat)
  const camouflage = createCamouflage(elf, new T.Texture())
  camouflage.apply()
  const camera = new T.PerspectiveCamera(50, 2, 0.1, 100)
  camera.position.z = 5
  camera.updateMatrixWorld()
  const copies = []
  const size = new T.Vector2(800, 400)
  const renderer = {
    getDrawingBufferSize: target => target.copy(size),
    copyFramebufferToTexture(texture, origin) {
      assert.ok(origin.x >= 0 && origin.x + texture.image.width <= size.x)
      assert.ok(origin.y >= 0 && origin.y + texture.image.height <= size.y)
      copies.push(origin.clone())
    },
  }
  function draw() {
    camera.updateMatrixWorld()
    for (const part of [face, hat]) part.material.onBeforeRender(renderer, null, camera)
  }
  draw()
  camera.position.x = 0.2
  draw()
  assert.equal(copies.length, 1)

  size.set(640, 320)
  draw()
  assert.equal(copies.length, 2)

  camouflage.reveal()
  elf.position.x = 4
  camouflage.apply()
  draw()
  assert.equal(copies.length, 3)
  assert.ok(copies[1].x < copies[2].x)
})
