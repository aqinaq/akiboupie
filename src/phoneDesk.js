import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'

// The Motion room. It continues the lobby's wooden Motion door: you arrive in
// the open doorway of a dark room with one table under a pendant lamp, and a
// phone buzzing on it.
//   1st click (phone or desk) → walk to the desk, phone in front of you
//   2nd click (phone)         → camera dives into the screen, onOpen() shows the feed
// Units are metres.
const PHONE = { w: .074, h: .156, screenW: .068, screenH: .146 }
const DESK = { x: 0, z: -.5, y: .76 }
const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2

function canvasTexture(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h
  draw(c.getContext('2d'), w, h)
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4
  return t
}
function seeded(seed) { return () => (seed = (seed * 16807) % 2147483647) / 2147483647 }

function plankTexture(rand) {
  return canvasTexture(1024, 1024, (g, w, h) => {
    const rows = 8
    for (let r = 0; r < rows; r++) {
      let x = -rand() * 400
      while (x < w) {
        const len = 380 + rand() * 260, tone = 120 + rand() * 30
        g.fillStyle = `rgb(${tone},${tone * .66},${tone * .42})`; g.fillRect(x, r * h / rows, len, h / rows)
        for (let i = 0; i < 18; i++) { g.strokeStyle = `rgba(60,32,16,${.05 + rand() * .08})`; g.lineWidth = 1 + rand() * 2; const y = r * h / rows + rand() * h / rows; g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x + len * .3, y + 4, x + len * .6, y - 4, x + len, y); g.stroke() }
        g.fillStyle = '#2a170c55'; g.fillRect(x, r * h / rows, 2, h / rows)
        x += len
      }
      g.fillStyle = '#2a170c88'; g.fillRect(0, r * h / rows, w, 2)
    }
  })
}
function haloTexture() {
  return canvasTexture(128, 128, (g, w) => {
    const r = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2)
    r.addColorStop(0, 'rgba(255,160,220,.9)'); r.addColorStop(.45, 'rgba(190,120,255,.35)'); r.addColorStop(1, 'rgba(120,80,255,0)')
    g.fillStyle = r; g.fillRect(0, 0, w, w)
  })
}

// Lock screen: wallpaper, clock and a notification that asks to be tapped.
function drawLockScreen(g, w, h, labels) {
  const bg = g.createLinearGradient(0, 0, w * .4, h)
  bg.addColorStop(0, '#2b0f5e'); bg.addColorStop(.5, '#a0287a'); bg.addColorStop(1, '#ff8a4c')
  g.fillStyle = bg; g.fillRect(0, 0, w, h)
  g.save(); g.globalAlpha = .16; g.fillStyle = '#fff'; g.font = '900 190px Arial Black, Arial, sans-serif'; g.textAlign = 'center'
  ;['MO', 'TI', 'ON'].forEach((s, i) => g.fillText(s, w / 2, 640 + i * 170)); g.restore()
  const now = new Date()
  g.fillStyle = '#fff'; g.textAlign = 'center'
  g.font = '500 30px -apple-system, Segoe UI, Arial'; g.fillText(now.toLocaleDateString(labels.locale, { weekday: 'long', day: 'numeric', month: 'long' }), w / 2, 150)
  g.font = '700 150px -apple-system, Segoe UI, Arial'; g.fillText(now.toLocaleTimeString(labels.locale, { hour: '2-digit', minute: '2-digit', hour12: false }), w / 2, 300)
  // Notification card
  const x = 30, y = 380, cw = w - 60, ch = 170
  g.fillStyle = 'rgba(255,255,255,.85)'; g.beginPath(); g.roundRect(x, y, cw, ch, 32); g.fill()
  const icon = g.createLinearGradient(x + 24, y + 24, x + 94, y + 94); icon.addColorStop(0, '#ff3b5c'); icon.addColorStop(1, '#7b2ff7')
  g.fillStyle = icon; g.beginPath(); g.roundRect(x + 24, y + 26, 72, 72, 18); g.fill()
  g.fillStyle = '#fff'; g.beginPath(); g.moveTo(x + 52, y + 46); g.lineTo(x + 52, y + 78); g.lineTo(x + 78, y + 62); g.closePath(); g.fill()
  g.textAlign = 'left'; g.fillStyle = '#555'; g.font = '600 24px -apple-system, Segoe UI, Arial'; g.fillText(labels.app.toUpperCase(), x + 116, y + 50)
  g.textAlign = 'right'; g.fillText(labels.now, x + cw - 26, y + 50)
  g.textAlign = 'left'; g.fillStyle = '#111'; g.font = '700 31px -apple-system, Segoe UI, Arial'; g.fillText(labels.title, x + 116, y + 92)
  g.fillStyle = '#333'; g.font = '400 27px -apple-system, Segoe UI, Arial'; g.fillText(labels.body, x + 116, y + 130)
  // Call to action
  g.textAlign = 'center'
  g.beginPath(); g.roundRect(w / 2 - 200, h - 250, 400, 92, 46); g.fillStyle = 'rgba(255,255,255,.22)'; g.fill()
  g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 3; g.stroke()
  g.fillStyle = '#fff'; g.font = '800 40px -apple-system, Segoe UI, Arial'; g.fillText(`▶  ${labels.cta}`, w / 2, h - 190)
  g.font = '500 26px -apple-system, Segoe UI, Arial'; g.globalAlpha = .8; g.fillText(labels.hint, w / 2, h - 110); g.globalAlpha = 1
  g.fillStyle = 'rgba(255,255,255,.9)'; g.beginPath(); g.roundRect(w / 2 - 90, h - 40, 180, 9, 5); g.fill()
}

export function createPhoneDesk(host, { labels, onOpen = () => {}, onScreenRect = () => {}, onStage = () => {}, onHover = () => {}, onReady = () => {}, onError = () => {} }) {
  let renderer
  try { renderer = new THREE.WebGLRenderer({ antialias: true }) } catch { onError(); return { enter() {}, approach() {}, open() {}, back() {}, close() {}, jumpOpen() {}, dispose() {} } }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
  renderer.outputColorSpace = THREE.SRGBColorSpace
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.05
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = THREE.PCFSoftShadowMap
  const canvas = renderer.domElement
  canvas.setAttribute('aria-hidden', 'true')
  host.appendChild(canvas)

  const rand = seeded(42)
  const scene = new THREE.Scene()
  scene.background = new THREE.Color('#0d0c10')
  const camera = new THREE.PerspectiveCamera(50, 1, .02, 40)
  const disposables = []
  const keep = o => (disposables.push(o), o)
  const mat = (color, extra = {}) => keep(new THREE.MeshStandardMaterial({ color, roughness: .7, ...extra }))
  const add = (geo, m, x, y, z, parent = scene, shadow = true) => { const o = new THREE.Mesh(keep(geo), m); o.position.set(x, y, z); o.castShadow = shadow; o.receiveShadow = true; parent.add(o); return o }
  const box = (w, h, d, x, y, z, m, parent) => add(new THREE.BoxGeometry(w, h, d), m, x, y, z, parent)
  const clickable = []

  // ---------- Dark room (6 × 6 × 2.9 m): one pendant lamp over a table ----------
  const W = 6, D = 6, H = 2.9
  const plaster = mat('#4a4248', { roughness: .95 }), trim = mat('#5a5156', { roughness: .6 })
  const planks = keep(plankTexture(rand)); planks.wrapS = planks.wrapT = THREE.RepeatWrapping; planks.repeat.set(2, 2.4)
  const floor = add(new THREE.PlaneGeometry(W, D + 3), mat('#a08672', { map: planks, roughness: .6 }), 0, 0, 1.5, scene, false); floor.rotation.x = -Math.PI / 2
  const ceiling = add(new THREE.PlaneGeometry(W, D), mat('#2e2a2e', { roughness: 1 }), 0, H, 0, scene, false); ceiling.rotation.x = Math.PI / 2
  box(.1, H, D, -W / 2, H / 2, 0, plaster); box(.1, H, D, W / 2, H / 2, 0, plaster); box(W, H, .1, 0, H / 2, -D / 2, plaster)

  // Front wall with the wooden door we came through from the lobby (already open)
  const door = { w: 1.0, h: 2.15 }
  box(W / 2 - door.w / 2, H, .14, -(W / 2 + door.w / 2) / 2, H / 2, D / 2, plaster)
  box(W / 2 - door.w / 2, H, .14, (W / 2 + door.w / 2) / 2, H / 2, D / 2, plaster)
  box(door.w, H - door.h, .14, 0, (H + door.h) / 2, D / 2, plaster)
  for (const s of [-1, 1]) box(.08, door.h + .08, .2, s * (door.w / 2 + .04), door.h / 2, D / 2, trim)
  box(door.w + .24, .08, .2, 0, door.h + .04, D / 2, trim)
  const hinge = new THREE.Group(); hinge.position.set(-door.w / 2, 0, D / 2 - .02); hinge.rotation.y = 1.75; scene.add(hinge)
  const leaf = box(door.w - .02, door.h - .02, .05, door.w / 2, door.h / 2, 0, mat('#c49665', { roughness: .5 }), hinge)
  for (const [y, h] of [[1.55, .7], [.55, .8]]) for (const z of [.03, -.03]) box(.7, h, .012, 0, y - leaf.position.y, z, mat('#89603c', { roughness: .5 }), leaf)

  // Table in the centre
  const wood = mat('#7a5236', { roughness: .68 }), dark = mat('#1a1416', { roughness: .5, metalness: .3 })
  const deskTop = add(new THREE.CylinderGeometry(.58, .58, .04, 64), wood, DESK.x, DESK.y - .02, DESK.z)
  add(new THREE.CylinderGeometry(.045, .06, DESK.y - .04, 20), dark, DESK.x, (DESK.y - .04) / 2, DESK.z)
  add(new THREE.CylinderGeometry(.3, .32, .03, 40), dark, DESK.x, .015, DESK.z)
  clickable.push(deskTop)

  // Pendant lamp: the only real light in the room
  const lampY = 1.75
  add(new THREE.CylinderGeometry(.004, .004, H - lampY - .1, 6), dark, DESK.x, (H + lampY + .1) / 2, DESK.z, scene, false)
  add(new THREE.ConeGeometry(.2, .2, 40, 1, true), mat('#141214', { metalness: .5, roughness: .45, side: THREE.DoubleSide }), DESK.x, lampY, DESK.z, scene, false)
  add(new THREE.SphereGeometry(.04, 16, 10), keep(new THREE.MeshBasicMaterial({ color: '#ffe6c2' })), DESK.x, lampY - .07, DESK.z, scene, false)
  const lamp = new THREE.SpotLight('#ffd6a0', 13, 6, .95, .65, 1.4)
  lamp.position.set(DESK.x, lampY - .08, DESK.z); lamp.target.position.set(DESK.x, 0, DESK.z)
  lamp.castShadow = true; lamp.shadow.mapSize.set(1024, 1024); lamp.shadow.bias = -.0005; lamp.shadow.radius = 5; lamp.shadow.camera.near = .05
  scene.add(lamp, lamp.target)
  scene.add(new THREE.HemisphereLight('#b8b0c8', '#3a2a1e', 1.6))
  // Soft fill from the doorway side so the table's shape and the room read.
  const fill = new THREE.PointLight('#ffe2c4', 4, 10, 1.2); fill.position.set(.8, 2.4, 1.6); scene.add(fill)
  // A little light from the doorway behind you
  const hall = new THREE.PointLight('#ffd8a8', 1.2, 4, 2); hall.position.set(0, 2.1, D / 2 + .6); scene.add(hall)

  // ---------- Phone ----------
  const phone = new THREE.Group()
  const phoneRest = new THREE.Vector3(DESK.x + .04, DESK.y + .0045, DESK.z + .08)
  phone.position.copy(phoneRest); phone.rotation.set(-Math.PI / 2, 0, -.18)
  scene.add(phone)
  add(new RoundedBoxGeometry(PHONE.w, PHONE.h, .008, 5, .009), mat('#1b1b20', { roughness: .3, metalness: .6 }), 0, 0, 0, phone)
  add(new RoundedBoxGeometry(PHONE.w + .0012, PHONE.h + .0012, .0065, 5, .009), mat('#b9a5c8', { roughness: .25, metalness: .9 }), 0, 0, 0, phone)
  const screenCanvas = document.createElement('canvas'); screenCanvas.width = 540; screenCanvas.height = 1160
  const screenTex = keep(new THREE.CanvasTexture(screenCanvas)); screenTex.colorSpace = THREE.SRGBColorSpace; screenTex.anisotropy = 8
  const paintScreen = () => { drawLockScreen(screenCanvas.getContext('2d'), 540, 1160, labels); screenTex.needsUpdate = true }
  paintScreen()
  const clock = setInterval(paintScreen, 30000)
  const screen = add(new THREE.PlaneGeometry(PHONE.screenW, PHONE.screenH), keep(new THREE.MeshBasicMaterial({ map: screenTex, toneMapped: false })), 0, 0, .0042, phone, false)
  add(new RoundedBoxGeometry(.02, .006, .0005, 3, .003), keep(new THREE.MeshBasicMaterial({ color: '#050505' })), 0, PHONE.screenH / 2 - .007, .0046, phone, false)
  // Pulsing glow on the desk to draw the eye
  const halo = new THREE.Mesh(keep(new THREE.PlaneGeometry(.42, .52)), keep(new THREE.MeshBasicMaterial({ map: keep(haloTexture()), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false })))
  halo.rotation.set(-Math.PI / 2, 0, -.18); halo.position.set(phoneRest.x, DESK.y + .001, phoneRest.z); scene.add(halo)
  const glow = new THREE.PointLight('#d38bff', .4, .9, 2); glow.position.set(phoneRest.x, DESK.y + .12, phoneRest.z); scene.add(glow)
  clickable.push(phone)

  // ---------- Camera poses ----------
  const UP = new THREE.Vector3(0, 1, 0)
  const tmp = new THREE.PerspectiveCamera()
  const look = (pos, target, up = UP) => { tmp.position.copy(pos); tmp.up.copy(up); tmp.lookAt(target); return { pos: pos.clone(), quat: tmp.quaternion.clone() } }
  const poses = {}
  function computePoses() {
    const portrait = camera.aspect < .8
    poses.outside = look(new THREE.Vector3(0, 1.62, D / 2 - .05), new THREE.Vector3(DESK.x, 1.0, DESK.z))
    poses.far = look(new THREE.Vector3(0, portrait ? 1.75 : 1.58, portrait ? 2.1 : 1.55), new THREE.Vector3(DESK.x, .82, DESK.z))
    // Standing at the desk, looking down at the phone.
    const nearDist = portrait ? .36 : .3
    poses.near = look(phoneRest.clone().add(new THREE.Vector3(-.05, .82, .58).normalize().multiplyScalar(nearDist)), phoneRest)
  }
  function screenPose() {
    phone.updateMatrixWorld(true)
    const center = screen.getWorldPosition(new THREE.Vector3())
    const normal = new THREE.Vector3(0, 0, 1).transformDirection(screen.matrixWorld)
    const up = new THREE.Vector3(0, 1, 0).transformDirection(screen.matrixWorld)
    // Stop above the phone so the screen fills most of the view but the
    // phone body and the table stay visible around it.
    const half = THREE.MathUtils.degToRad(camera.fov / 2)
    const dist = Math.max((PHONE.screenH / 2) / (Math.tan(half) * .84), (PHONE.screenW / 2) / (Math.tan(half) * camera.aspect * .9))
    return look(center.clone().add(normal.multiplyScalar(dist)), center, up)
  }
  // Where the phone screen lands on the page (CSS px) for a given camera pose,
  // so the DOM feed can sit exactly on top of it.
  const probe = new THREE.PerspectiveCamera()
  function screenRect(pose) {
    probe.fov = camera.fov; probe.aspect = camera.aspect; probe.near = camera.near; probe.far = camera.far; probe.updateProjectionMatrix()
    probe.position.copy(pose.pos); probe.quaternion.copy(pose.quat); probe.updateMatrixWorld(true)
    const w = host.clientWidth, h = host.clientHeight, xs = [], ys = []
    for (const [x, y] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
      const v = new THREE.Vector3(x * PHONE.screenW / 2, y * PHONE.screenH / 2, 0).applyMatrix4(screen.matrixWorld).project(probe)
      xs.push((v.x + 1) / 2 * w); ys.push((1 - v.y) / 2 * h)
    }
    const left = Math.min(...xs), top = Math.min(...ys)
    return { left, top, width: Math.max(...xs) - left, height: Math.max(...ys) - top }
  }

  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
  let stage = 'outside', anim = null, hovered = false, lift = 0, frame, previous = performance.now()
  const timers = []
  const later = (fn, ms) => timers.push(setTimeout(fn, ms))
  const setStage = s => { stage = s; onStage(s) }
  const pointer = new THREE.Vector2(), parallax = new THREE.Vector2(), ray = new THREE.Raycaster()

  function resize() {
    const w = host.clientWidth, h = host.clientHeight
    renderer.setSize(w, h); camera.aspect = w / h
    camera.fov = camera.aspect < .8 ? 62 : 50; camera.updateProjectionMatrix()
    computePoses()
    const p = stage === 'open' ? screenPose() : poses[stage]
    if (p && !anim) { camera.position.copy(p.pos); camera.quaternion.copy(p.quat) }
    if (stage === 'open') onScreenRect(screenRect(p))
  }
  const observer = new ResizeObserver(resize); observer.observe(host); resize()

  function fly(to, duration, done) {
    anim = { fromPos: camera.position.clone(), fromQuat: camera.quaternion.clone(), to, start: performance.now(), duration: reduced ? 1 : duration, done, steps: stage === 'entering' || stage === 'approaching' || stage === 'leaving' }
  }
  function settle(pose, s) { anim = null; camera.position.copy(pose.pos); camera.quaternion.copy(pose.quat); setStage(s) }
  // Arriving from the lobby door: you're on the threshold, then walk in.
  function enter() {
    if (stage !== 'outside') return
    if (reduced) { settle(poses.far, 'far'); return }
    later(() => { if (stage === 'outside') { setStage('entering'); fly(poses.far, 2200, () => setStage('far')) } }, 250)
  }
  function approach() {
    if (stage !== 'far') return
    setStage('approaching'); fly(poses.near, 1400, () => setStage('near'))
  }
  function back() {
    if (stage !== 'near') return
    setStage('leaving'); fly(poses.far, 1100, () => setStage('far'))
  }
  function open() {
    if (stage === 'far') { approach(); return }
    if (stage !== 'near') return
    setStage('opening'); setHover(false)
    const target = screenPose()
    onScreenRect(screenRect(target))
    fly(target, 1000, () => setStage('open'))
    later(() => { if (stage === 'opening') onOpen() }, reduced ? 0 : 700)
  }
  function close() {
    if (stage !== 'open' && stage !== 'opening') { if (stage !== 'near') settle(poses.near, 'near'); return }
    anim = null
    setStage('closing'); fly(poses.near, 900, () => setStage('near'))
  }
  // Deep links open the feed straight away: put the camera on the screen.
  function jumpOpen() { const p = screenPose(); settle(p, 'open'); onScreenRect(screenRect(p)) }

  function setHover(h) { if (h !== hovered) { hovered = h; canvas.style.cursor = h ? 'pointer' : ''; onHover(h) } }
  const pick = e => {
    const r = canvas.getBoundingClientRect()
    pointer.set((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1)
    ray.setFromCamera(pointer, camera)
    const hit = ray.intersectObjects(clickable, true)[0]
    if (!hit) return null
    let o = hit.object; while (o && o !== phone && o !== deskTop) o = o.parent
    return o === phone ? 'phone' : 'desk'
  }
  const move = e => {
    const r = canvas.getBoundingClientRect()
    parallax.set((e.clientX - r.left) / r.width - .5, (e.clientY - r.top) / r.height - .5)
    if (stage !== 'far' && stage !== 'near') { setHover(false); return }
    const p = pick(e)
    setHover(stage === 'far' ? !!p : p === 'phone')
  }
  const click = e => {
    const p = pick(e)
    if (stage === 'far' && p) approach()
    else if (stage === 'near' && p === 'phone') open()
  }
  canvas.addEventListener('pointermove', move)
  canvas.addEventListener('click', click)

  let readySent = false
  const parallaxPos = new THREE.Vector3(), offset = new THREE.Vector3(), q = new THREE.Quaternion(), e3 = new THREE.Euler()
  function tick(now) {
    frame = requestAnimationFrame(tick)
    const dt = Math.min((now - previous) / 1000, .05); previous = now
    if (anim) {
      const t = Math.min((now - anim.start) / anim.duration, 1), k = ease(t)
      camera.position.lerpVectors(anim.fromPos, anim.to.pos, k)
      camera.quaternion.slerpQuaternions(anim.fromQuat, anim.to.quat, k)
      if (anim.steps) camera.position.y += Math.abs(Math.sin(k * Math.PI * 4)) * .015 * Math.sin(k * Math.PI) // footsteps
      if (t >= 1) { const done = anim.done; anim = null; done() }
    } else if ((stage === 'far' || stage === 'near') && !reduced) {
      // Gentle head movement following the pointer.
      const base = poses[stage], amt = stage === 'far' ? 1 : .2
      parallaxPos.copy(base.pos).add(offset.set(parallax.x * .18 * amt, -parallax.y * .08 * amt, 0))
      camera.position.lerp(parallaxPos, 1 - Math.pow(.03, dt))
      e3.set(-parallax.y * .05 * amt, -parallax.x * .08 * amt, 0); q.setFromEuler(e3).premultiply(base.quat)
      camera.quaternion.slerp(q, 1 - Math.pow(.03, dt))
    }
    // The phone buzzes every few seconds until it's picked up.
    const t = now / 1000
    const buzzing = !reduced && ['far', 'near', 'entering', 'approaching'].includes(stage) && t % 4.5 < .5
    phone.position.x = phoneRest.x + (buzzing ? Math.sin(t * 90) * .0016 : 0)
    phone.rotation.z = -.18 + (buzzing ? Math.sin(t * 70) * .015 : 0)
    lift += ((hovered ? 1 : 0) - lift) * (1 - Math.pow(.001, dt))
    phone.position.y = phoneRest.y + lift * .006
    const pulse = reduced ? .7 : .55 + Math.sin(t * 3) * .25 + (buzzing ? .3 : 0)
    // Strong glow from across the room, subtle once you're standing over it.
    const far = stage === 'far' || stage === 'entering' || stage === 'outside'
    halo.material.opacity = Math.min(1, pulse + lift * .4) * (far ? 1 : .22)
    glow.intensity = (.25 + pulse * .5 + lift * .6) * (far ? 1 : .35)
    // Blank the 3D screen under the DOM feed so its corners don't show.
    screen.material.color.setScalar(stage === 'open' ? 0 : 1)
    renderer.render(scene, camera)
    if (!readySent) { readySent = true; onReady() }
  }
  frame = requestAnimationFrame(tick)

  return {
    enter, approach, open, back, close, jumpOpen,
    dispose() {
      cancelAnimationFrame(frame); clearInterval(clock); timers.forEach(clearTimeout); observer.disconnect()
      canvas.removeEventListener('pointermove', move); canvas.removeEventListener('click', click)
      scene.traverse(o => { if (o.isLight && o.shadow) o.shadow.map?.dispose() })
      disposables.forEach(d => d.dispose()); renderer.dispose(); canvas.remove()
    },
  }
}
