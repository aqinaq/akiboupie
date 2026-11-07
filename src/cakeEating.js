import * as THREE from 'three'

// Synthesized, crunchy game-style bites; no downloaded sound assets required.
export function createCakeEating(camera, { reduced = false } = {}) {
  const held = new THREE.Group()
  held.name = 'held-cake-piece'
  held.visible = false
  camera.add(held)
  let audio, active = null, disposed = false
  function crunch() {
    try {
      const Audio = globalThis.AudioContext || globalThis.webkitAudioContext
      if (!Audio || disposed) return
      audio ||= new Audio()
      if (audio.state === 'suspended') void audio.resume().catch(() => {})
      const buffer = audio.createBuffer(1, Math.ceil(audio.sampleRate * .16), audio.sampleRate)
      const samples = buffer.getChannelData(0)
      let grain = 0
      for (let i = 0; i < samples.length; i++) {
        if (i % 5 === 0) grain = Math.random() * 2 - 1
        samples[i] = grain * Math.exp(-i / (audio.sampleRate * .035))
      }
      const source = audio.createBufferSource(), filter = audio.createBiquadFilter(), gain = audio.createGain()
      source.buffer = buffer
      source.playbackRate.value = .8 + Math.random() * .35
      filter.type = 'bandpass'; filter.frequency.value = 1450; filter.Q.value = .65
      gain.gain.value = .32
      source.connect(filter); filter.connect(gain); gain.connect(audio.destination)
      source.onended = () => { source.disconnect(); filter.disconnect(); gain.disconnect() }
      source.start()
    } catch { /* Eating still works when audio is unavailable. */ }
  }
  function clearHeld() {
    for (const child of [...held.children]) {
      child.traverse(o => { if (o.material) o.material.dispose() })
      held.remove(child)
    }
    held.visible = false
  }
  return {
    attach(food) {
      food.userData.action = 'eat-cake'
      food.userData.activate = () => {
        if (active || !food.visible || disposed) return
        const piece = food.clone(true)
        piece.position.set(0, 0, 0)
        piece.traverse(o => {
          o.userData = {}
          o.raycast = () => {}
          if (o.material) {
            o.material = o.material.clone()
            o.material.depthTest = false; o.material.depthWrite = false
            o.material.fog = false
            o.renderOrder = 1000
            o.castShadow = false; o.receiveShadow = false
          }
        })
        held.add(piece)
        food.visible = false
        // Hidden meshes otherwise remain raycastable in Three.js.
        food.traverse(o => { o.raycast = () => {} })
        held.visible = true
        active = { time: 0, bite: 0 }
        crunch()
      }
    },
    update(dt) {
      if (!active) return
      active.time += dt
      const bite = Math.floor(active.time / .32)
      if (bite >= 4) { clearHeld(); active = null; return }
      if (bite > active.bite) { active.bite = bite; crunch() }
      const pulse = reduced ? 0 : Math.sin((active.time % .32) / .32 * Math.PI)
      // Camera-local coordinates keep the slice within arm's reach, including while walking.
      const side = Math.min(.25, .72 * camera.aspect * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)))
      held.position.set(side - pulse * .045, -.18 + pulse * .045, -.75 + pulse * .07)
      held.rotation.set(.16 + pulse * .1, -.65, -.12 + pulse * .08)
      held.scale.setScalar(.48 * (1 - bite * .19))
    },
    dispose() {
      disposed = true; active = null; clearHeld(); camera.remove(held)
      if (audio) void audio.close().catch(() => {})
    },
  }
}
