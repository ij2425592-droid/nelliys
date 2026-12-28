import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { useReducedMotion } from '../hooks/useReducedMotion.js'
import { DISHES } from '../content/menu.js'
import HeroKeyboard3D from './HeroKeyboard3D.jsx'

/**
 * Scroll-driven 3D cinematic walk-in (inspired by the L'Écrin demo):
 * a real Three.js camera dollies from the street, through the glowing
 * entrance, between dining-room tables to a plated dish, and settles
 * as Tonight's Menu fades in over the table. Scroll progress drives
 * the camera along a Catmull-Rom path with damped easing, so the
 * move reverses when scrolling back up. The facade/interior walls
 * use generated cinematic location imagery; furniture, lights and
 * the hero dish table are geometry. Reduced-motion (or no-WebGL)
 * visitors get a static exterior + menu panel instead.
 */

const clamp01 = (x) => Math.min(1, Math.max(0, x))
const seg = (p, a, b) => clamp01((p - a) / (b - a))

/**
 * Pure overlay timing from scroll progress 0..1 (captions, doorway
 * flash, menu finale). Exported for tests; camera position itself
 * is sampled from the 3D curve in the render loop.
 */
export function journeyFrame(p) {
  const cap = (a, b, c, d) => seg(p, a, b) * (1 - seg(p, c, d))
  const menuOpacity = seg(p, 0.86, 0.95)
  const kbOpacity = seg(p, 0.82, 0.9)
  return {
    doorwayFlash: seg(p, 0.26, 0.295) * (1 - seg(p, 0.305, 0.345)),
    doorOpen: seg(p, 0.19, 0.3),
    captions: [
      1 - seg(p, 0.03, 0.12),
      cap(0.4, 0.47, 0.54, 0.61),
      cap(0.64, 0.7, 0.74, 0.8),
      cap(0.76, 0.8, 0.84, 0.88),
    ],
    hint: 1 - seg(p, 0.01, 0.05),
    menuOpacity,
    menuLift: (1 - menuOpacity) * 36,
    kbOpacity,
    kbLift: (1 - kbOpacity) * 44,
  }
}

const CAPTIONS = [
  {
    eyebrow: 'Bole Road · Kirkos · Addis Ababa',
    title: "Nelliy's",
    captionClass: 'journey__caption journey__caption--center',
  },
  {
    eyebrow: 'Step inside',
    title: 'The Dining Room',
    captionClass: 'journey__caption',
  },
  {
    eyebrow: 'From our kitchen',
    title: 'Slow-Simmered, Made Fresh',
    captionClass: 'journey__caption',
  },
  {
    eyebrow: 'Your table awaits',
    title: 'Take Your Seat',
    captionClass: 'journey__caption',
  },
]

function jumpTo(href) {
  document.querySelector(href)?.scrollIntoView?.({ behavior: 'instant' })
}

/** The "menu waiting on the table" panel — finale overlay + static mode. */
function JourneyMenuPanel() {
  return (
    <div className="journey__menu">
      <p className="journey__eyebrow">At your table</p>
      <h2 className="journey__menu-title">
        Tonight&apos;s <em>Menu</em>
      </h2>
      <ul className="journey__dishes">
        {DISHES.map((d) => (
          <li key={d.id}>
            <span>{d.name}</span>
            <span className="journey__dots" aria-hidden="true" />
            <span className="journey__price">{d.price}</span>
          </li>
        ))}
      </ul>
      <p className="journey__menu-note">
        Fasting options, the coffee ceremony and the full spread await
        inside.
      </p>
      <div className="journey__menu-actions">
        <button
          type="button"
          className="btn btn--primary"
          onClick={() => jumpTo('#menu')}
        >
          Explore the full menu
        </button>
        <button
          type="button"
          className="btn btn--ghost"
          onClick={() => jumpTo('#reserve')}
        >
          Reserve a table
        </button>
        <button
          type="button"
          className="journey__enter"
          onClick={() => jumpTo('#home')}
        >
          Enter Nelliy&apos;s →
        </button>
      </div>
    </div>
  )
}

/* ── 3D scene construction (runs once, disposed on unmount) ── */

function buildScene(mount) {
  const renderer = new THREE.WebGLRenderer({
    antialias: true,
    preserveDrawingBuffer: true,
  })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
  renderer.setSize(mount.clientWidth || 1, mount.clientHeight || 1)
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.12
  mount.appendChild(renderer.domElement)

  const scene = new THREE.Scene()
  scene.background = new THREE.Color(0x14100c)
  scene.fog = new THREE.Fog(0x171008, 10, 36)

  const camera = new THREE.PerspectiveCamera(
    58,
    (mount.clientWidth || 1) / (mount.clientHeight || 1),
    0.1,
    120,
  )

  const loader = new THREE.TextureLoader()
  const loadTex = (url) => {
    const tex = loader.load(url)
    tex.colorSpace = THREE.SRGBColorSpace
    tex.anisotropy = 4
    return tex
  }
  const extTex = loadTex('/images/gen-exterior.jpg')
  const intTex = loadTex('/images/gen-interior.jpg')
  const dishTex = loadTex('/images/doro-wat.jpg')

  const std = (color, opts = {}) =>
    new THREE.MeshStandardMaterial({ color, roughness: 0.85, metalness: 0, ...opts })
  const flames = []

  const add = (mesh, x = 0, y = 0, z = 0, parent = scene) => {
    mesh.position.set(x, y, z)
    parent.add(mesh)
    return mesh
  }

  // Lights
  scene.add(new THREE.HemisphereLight(0xffe2bb, 0x2a1c12, 0.85))
  const dusk = new THREE.DirectionalLight(0x9db8e8, 0.5)
  dusk.position.set(-6, 12, -14)
  scene.add(dusk)
  const hallLight = new THREE.PointLight(0xffb46b, 38, 24, 2)
  hallLight.position.set(0, 3.8, 3)
  scene.add(hallLight)
  const heroLight = new THREE.PointLight(0xffc07a, 15, 12, 2)
  heroLight.position.set(0.9, 2.9, 9.6)
  scene.add(heroLight)

  // Street + facade (the camera passes through the doorway at z=-6)
  const street = add(
    new THREE.Mesh(new THREE.PlaneGeometry(48, 20), std(0x22262b, { roughness: 0.9 })),
    0, 0, -16,
  )
  street.rotation.x = -Math.PI / 2
  add(new THREE.Mesh(new THREE.BoxGeometry(22, 0.18, 2.8), std(0x33373c)), 0, 0.09, -7.4)
  // Facade with a real doorway opening cut at the painted entrance, so
  // the camera dollies through an actual hole into the 3D hall. Shape UVs
  // are in shape coordinates, so the texture transform maps them to 0..1.
  const facadeShape = new THREE.Shape()
  facadeShape.moveTo(-11.5, -5.625)
  facadeShape.lineTo(11.5, -5.625)
  facadeShape.lineTo(11.5, 5.625)
  facadeShape.lineTo(-11.5, 5.625)
  facadeShape.closePath()
  const doorHole = new THREE.Path()
  doorHole.moveTo(-1.32, -3.31)
  doorHole.lineTo(1.72, -3.31)
  doorHole.lineTo(1.72, -0.15)
  doorHole.lineTo(-1.32, -0.15)
  doorHole.closePath()
  facadeShape.holes.push(doorHole)
  extTex.repeat.set(1 / 23, 1 / 11.25)
  extTex.offset.set(0.5, 0.5)
  const facade = add(
    new THREE.Mesh(
      new THREE.ShapeGeometry(facadeShape),
      new THREE.MeshBasicMaterial({ map: extTex, side: THREE.DoubleSide }),
    ),
    0, 4.4, -6,
  )
  facade.rotation.y = Math.PI

  // Entrance doors: hinged bronze-frame glass panels in the opening that
  // swing inward as the camera approaches (scroll p 0.19-0.30).
  const doorFrameMat = std(0x1f1a16, { roughness: 0.4, metalness: 0.5 })
  const handleMat = std(0xc9a24d, { roughness: 0.3, metalness: 0.85 })
  const doorGlassMat = new THREE.MeshBasicMaterial({
    color: 0xffbe78, transparent: true, opacity: 0.16, side: THREE.DoubleSide, depthWrite: false,
  })
  const DOOR_W = 3.04
  const DOOR_H = 3.16
  const DOOR_BOT = 1.09
  const jambGeoV = new THREE.BoxGeometry(0.14, DOOR_H + 0.14, 0.22)
  add(new THREE.Mesh(jambGeoV, doorFrameMat), -0.2 - DOOR_W / 2 - 0.02, DOOR_BOT + DOOR_H / 2, -6.06)
  add(new THREE.Mesh(jambGeoV, doorFrameMat), -0.2 + DOOR_W / 2 + 0.02, DOOR_BOT + DOOR_H / 2, -6.06)
  add(new THREE.Mesh(new THREE.BoxGeometry(DOOR_W + 0.32, 0.16, 0.22), doorFrameMat), -0.2, DOOR_BOT + DOOR_H + 0.05, -6.06)
  add(new THREE.PointLight(0xffb46b, 14, 11, 2), -0.2, 3.4, -3.5)
  function makeDoor(hingeX, dir) {
    const g = new THREE.Group()
    g.position.set(hingeX, DOOR_BOT, -6.12)
    scene.add(g)
    const W = 1.52
    const railGeo = new THREE.BoxGeometry(W, 0.09, 0.06)
    const stileGeo = new THREE.BoxGeometry(0.09, DOOR_H, 0.06)
    add(new THREE.Mesh(stileGeo, doorFrameMat), dir * 0.045, DOOR_H / 2, 0, g)
    add(new THREE.Mesh(stileGeo, doorFrameMat), dir * (W - 0.045), DOOR_H / 2, 0, g)
    add(new THREE.Mesh(railGeo, doorFrameMat), dir * W / 2, 0.045, 0, g)
    add(new THREE.Mesh(railGeo, doorFrameMat), dir * W / 2, DOOR_H - 0.045, 0, g)
    add(new THREE.Mesh(new THREE.BoxGeometry(W - 0.18, 0.07, 0.06), doorFrameMat), dir * W / 2, DOOR_H * 0.66, 0, g)
    const glass = add(
      new THREE.Mesh(new THREE.PlaneGeometry(W - 0.18, DOOR_H - 0.18), doorGlassMat),
      dir * W / 2, DOOR_H / 2, 0, g,
    )
    glass.rotation.y = Math.PI
    add(new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.85, 10), handleMat), dir * (W - 0.16), DOOR_H * 0.46, -0.09, g)
    return g
  }
  const doorA = makeDoor(-0.2 - DOOR_W / 2, 1)
  const doorB = makeDoor(-0.2 + DOOR_W / 2, -1)

  // Foreground street props for parallax
  const lampPoleGeo = new THREE.CylinderGeometry(0.05, 0.07, 4.2, 10)
  const bulbGeo = new THREE.SphereGeometry(0.09, 12, 10)
  const bulbMat = new THREE.MeshBasicMaterial({ color: 0xffd9a3 })
  for (const x of [-6.4, 6.4]) {
    add(new THREE.Mesh(lampPoleGeo, std(0x1c1e20, { metalness: 0.6, roughness: 0.4 })), x, 2.1, -11.5)
    add(new THREE.Mesh(bulbGeo, bulbMat), x, 4.25, -11.5)
  }

  // Interior shell: floor, ceiling, walls, back wall artwork
  const floor = add(
    new THREE.Mesh(new THREE.PlaneGeometry(10, 22), std(0x453019, { roughness: 0.6, metalness: 0.08, side: THREE.DoubleSide })),
    0, 0.01, 5,
  )
  floor.rotation.x = -Math.PI / 2
  const ceil = add(
    new THREE.Mesh(new THREE.PlaneGeometry(10, 22), std(0x1d150f, { side: THREE.DoubleSide })),
    0, 5.2, 5,
  )
  ceil.rotation.x = Math.PI / 2
  for (const side of [-1, 1]) {
    const wall = add(
      new THREE.Mesh(new THREE.PlaneGeometry(22, 5.2), std(0x4a3524, { side: THREE.DoubleSide })),
      side * 4.9, 2.6, 5,
    )
    wall.rotation.y = side > 0 ? -Math.PI / 2 : Math.PI / 2
  }
  const backArt = add(
    new THREE.Mesh(
      new THREE.PlaneGeometry(9.7, 5.2),
      new THREE.MeshBasicMaterial({ map: intTex }),
    ),
    0, 2.6, 15.9,
  )
  backArt.rotation.y = Math.PI
  add(new THREE.Mesh(new THREE.PlaneGeometry(10, 5.2), std(0x241a12, { side: THREE.DoubleSide })), 0, 2.6, 16)

  // Marble columns + wall sconces running down both sides
  const colGeo = new THREE.CylinderGeometry(0.34, 0.38, 5.2, 18)
  const colMat = std(0x9a8f82, { roughness: 0.35 })
  for (const x of [-3.9, 3.9]) {
    for (const z of [2.5, 9.5]) add(new THREE.Mesh(colGeo, colMat), x, 2.6, z)
  }
  // Framed prints cropped from the interior artwork dress both walls,
  // with a chair rail and a runner carpet anchoring the hall.
  const frameMat = std(0x2a1c11, { roughness: 0.5, metalness: 0.25 })
  const cropTex = (ox, oy) => {
    const x = intTex.clone()
    x.repeat.set(0.42, 0.6)
    x.offset.set(ox, oy)
    x.needsUpdate = true
    return x
  }
  const artTexA = cropTex(0.03, 0.3)
  const artTexB = cropTex(0.55, 0.28)
  const artFrameGeo = new THREE.BoxGeometry(0.07, 1.3, 1.85)
  const artPlaneGeo = new THREE.PlaneGeometry(1.68, 1.13)
  for (const side of [-1, 1]) {
    add(new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.14, 22), frameMat), side * 4.86, 1.15, 5)
    for (const [z, tex] of [[-0.5, artTexA], [6.5, artTexB]]) {
      add(new THREE.Mesh(artFrameGeo, frameMat), side * 4.88, 2.75, z)
      const art = add(
        new THREE.Mesh(artPlaneGeo, new THREE.MeshBasicMaterial({ map: tex })),
        side * 4.84, 2.75, z,
      )
      art.rotation.y = side > 0 ? -Math.PI / 2 : Math.PI / 2
    }
  }
  const carpet = add(
    new THREE.Mesh(new THREE.PlaneGeometry(3, 21), std(0x4a2418, { roughness: 1 })),
    0, 0.015, 5,
  )
  carpet.rotation.x = -Math.PI / 2
  const carpetEdgeGeo = new THREE.BoxGeometry(0.07, 0.012, 21)
  const carpetEdgeMat = std(0x8a6a35, { roughness: 0.7 })
  for (const x of [-1.53, 1.53]) add(new THREE.Mesh(carpetEdgeGeo, carpetEdgeMat), x, 0.018, 5)

  // Tables with chairs + a lit candle each
  const topGeo = new THREE.CylinderGeometry(0.62, 0.62, 0.06, 24)
  const legGeo = new THREE.CylinderGeometry(0.08, 0.15, 0.75, 12)
  const seatGeo = new THREE.BoxGeometry(0.46, 0.07, 0.44)
  const backGeo = new THREE.BoxGeometry(0.44, 0.55, 0.06)
  const woodMat = std(0x6b4423, { roughness: 0.6 })
  const darkMat = std(0x33241a)
  const chairMat = std(0x47684c, { roughness: 0.95 })
  const candleGeo = new THREE.SphereGeometry(0.032, 8, 8)
  const candleMat = new THREE.MeshBasicMaterial({ color: 0xffca7a })

  function makeTableSet(x, z) {
    const g = new THREE.Group()
    g.position.set(x, 0, z)
    scene.add(g)
    add(new THREE.Mesh(topGeo, woodMat), 0, 0.78, 0, g)
    add(new THREE.Mesh(legGeo, darkMat), 0, 0.39, 0, g)
    add(new THREE.Mesh(candleGeo, candleMat), 0.18, 0.88, 0.1, g)
    for (const a of [0.5, 2.6, 4.7]) {
      const chair = new THREE.Group()
      chair.position.set(Math.sin(a) * 1.0, 0, Math.cos(a) * 1.0)
      chair.rotation.y = Math.atan2(Math.sin(a), Math.cos(a)) + Math.PI
      g.add(chair)
      add(new THREE.Mesh(seatGeo, chairMat), 0, 0.46, 0, chair)
      add(new THREE.Mesh(backGeo, chairMat), 0, 0.78, -0.22, chair)
    }
  }
  for (const [x, z] of [
    [-3.4, 0.5], [3.5, 1.2], [-3.6, 4.4], [3.6, 5.0],
    [-3.4, 8.4], [3.5, 9.0], [-3.2, 12.2], [3.3, 12.6],
  ]) {
    makeTableSet(x, z)
  }

  // Pendant lamps
  const cordGeo = new THREE.CylinderGeometry(0.015, 0.015, 1.6, 6)
  const shadeGeo = new THREE.ConeGeometry(0.34, 0.32, 20, 1, true)
  const shadeMat = std(0x6b4423, { emissive: 0xff9d45, emissiveIntensity: 0.18, side: THREE.DoubleSide })
  const pendantBulbGeo = new THREE.SphereGeometry(0.075, 10, 8)
  const pendantBulbMat = new THREE.MeshBasicMaterial({ color: 0xffd9a3 })
  for (const [x, z] of [[-3.0, 2], [3.0, 3.2], [-3.0, 6.5], [3.0, 7.5], [0.9, 10.4]]) {
    add(new THREE.Mesh(cordGeo, darkMat), x, 4.4, z)
    add(new THREE.Mesh(shadeGeo, shadeMat), x, 3.55, z)
    add(new THREE.Mesh(pendantBulbGeo, pendantBulbMat), x, 3.42, z)
  }

  // Hero table with the dish at the end of the dolly
  const hero = new THREE.Group()
  hero.position.set(0.9, 0, 10.4)
  scene.add(hero)
  add(new THREE.Mesh(new THREE.CylinderGeometry(0.88, 0.88, 0.07, 28), woodMat), 0, 0.8, 0, hero)
  add(new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.2, 0.78, 12), darkMat), 0, 0.4, 0, hero)
  add(
    new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.36, 0.05, 28), std(0xe8e2d4, { roughness: 0.35 })),
    0, 0.86, 0, hero,
  )
  const food = add(
    new THREE.Mesh(
      new THREE.CircleGeometry(0.41, 28),
      new THREE.MeshStandardMaterial({ map: dishTex, roughness: 0.55 }),
    ),
    0, 0.895, 0, hero,
  )
  food.rotation.x = -Math.PI / 2
  const flameGeo = new THREE.SphereGeometry(0.014, 8, 8)
  const flameMat = new THREE.MeshBasicMaterial({ color: 0xffa63d })
  for (const [cx, cz] of [[-0.52, 0.48], [0.55, 0.42]]) {
    add(new THREE.Mesh(new THREE.CylinderGeometry(0.017, 0.021, 0.11, 8), std(0xd9c9a8)), cx, 0.89, cz, hero)
    const flame = add(new THREE.Mesh(flameGeo, flameMat), cx, 0.96, cz, hero)
    flames.push(flame)
  }
  // Two woven stools by the hero table
  for (const a of [2.4, 5.1]) {
    const stool = new THREE.Group()
    stool.position.set(Math.sin(a) * 1.35, 0, Math.cos(a) * 1.35)
    hero.add(stool)
    add(new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.36, 0.5, 14), chairMat), 0, 0.25, 0, stool)
  }

  // Drifting dust motes in the warm light
  const dustCount = 160
  const dustPos = new Float32Array(dustCount * 3)
  for (let i = 0; i < dustCount; i += 1) {
    dustPos[i * 3] = (Math.random() - 0.5) * 9
    dustPos[i * 3 + 1] = 0.4 + Math.random() * 4.2
    dustPos[i * 3 + 2] = -3 + Math.random() * 17
  }
  const dustGeo = new THREE.BufferGeometry()
  dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3))
  const makeSoftTexture = () => {
    const c = document.createElement('canvas')
    c.width = 64
    c.height = 64
    const ctx = c.getContext('2d')
    const grad = ctx.createRadialGradient(32, 32, 0, 32, 32, 32)
    grad.addColorStop(0, 'rgba(255,255,255,1)')
    grad.addColorStop(0.4, 'rgba(255,255,255,0.45)')
    grad.addColorStop(1, 'rgba(255,255,255,0)')
    ctx.fillStyle = grad
    ctx.fillRect(0, 0, 64, 64)
    return new THREE.CanvasTexture(c)
  }
  const softTex = makeSoftTexture()
  const dustMat = new THREE.PointsMaterial({
    color: 0xffd9a3, size: 0.05, map: softTex, transparent: true, opacity: 0.3, depthWrite: false,
  })
  const dust = new THREE.Points(dustGeo, dustMat)
  scene.add(dust)

  // Steam wisp over the hero dish
  const steamCount = 14
  const steamPos = new Float32Array(steamCount * 3)
  const steamGeo = new THREE.BufferGeometry()
  steamGeo.setAttribute('position', new THREE.BufferAttribute(steamPos, 3))
  const steamMat = new THREE.PointsMaterial({
    color: 0xfff2dd, size: 0.09, map: softTex, transparent: true, opacity: 0.26, depthWrite: false,
  })
  const steam = new THREE.Points(steamGeo, steamMat)
  steam.position.set(0.9, 0.95, 10.4)
  scene.add(steam)

  // Camera path: street → doorway → hall → hero table.
  const posCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(2.2, 2.0, -17.5),
    new THREE.Vector3(1.2, 1.85, -10.5),
    new THREE.Vector3(-0.2, 1.8, -4.6),
    new THREE.Vector3(-2.2, 2.0, 1.5),
    new THREE.Vector3(1.8, 1.75, 6.0),
    new THREE.Vector3(1.2, 1.55, 8.8),
    new THREE.Vector3(0.92, 1.48, 9.2),
  ])
  const lookCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 2.6, -6),
    new THREE.Vector3(0, 1.8, -6),
    new THREE.Vector3(0.3, 1.7, 4),
    new THREE.Vector3(0.7, 1.45, 8),
    new THREE.Vector3(0.9, 1.0, 10.4),
    new THREE.Vector3(0.9, 0.95, 10.4),
    new THREE.Vector3(0.9, 0.92, 10.4),
  ])

  return { renderer, scene, camera, flames, steamPos, steamGeo, dustMat, posCurve, lookCurve, doorA, doorB }
}

export default function CinematicJourney() {
  const reduced = useReducedMotion()
  const [failed, setFailed] = useState(false)
  const sectionRef = useRef(null)
  const mountRef = useRef(null)
  const flashRef = useRef(null)
  const hintRef = useRef(null)
  const captionRefs = useRef([])
  const menuLayerRef = useRef(null)
  const keyboardLayerRef = useRef(null)

  useEffect(() => {
    if (reduced) return undefined
    const mount = mountRef.current
    const section = sectionRef.current
    if (!mount || !section) return undefined

    let built
    try {
      built = buildScene(mount)
    } catch {
      setFailed(true)
      return undefined
    }
    const { renderer, scene, camera, flames, steamPos, steamGeo, dustMat, posCurve, lookCurve, doorA, doorB } = built

    const onResize = () => {
      const w = mount.clientWidth || 1
      const h = mount.clientHeight || 1
      camera.aspect = w / h
      camera.updateProjectionMatrix()
      renderer.setSize(w, h)
    }
    window.addEventListener('resize', onResize)

    const tmpPos = new THREE.Vector3()
    const tmpLook = new THREE.Vector3()
    let raf = 0
    let current = 0

    let lastNow = performance.now()
    const tick = (now) => {
      raf = window.requestAnimationFrame(tick)
      if (document.hidden) return
      const dt = Math.min((now - lastNow) / 1000, 0.05)
      lastNow = now
      const r = section.getBoundingClientRect()
      if (r.bottom < 0 || r.top > window.innerHeight) return
      const total = r.height - window.innerHeight
      const target = total > 0 ? clamp01(-r.top / total) : 0
      current += (target - current) * (1 - Math.exp(-dt * 5.5))
      if (Math.abs(target - current) < 0.0001) current = target

      posCurve.getPoint(current, tmpPos)
      lookCurve.getPoint(current, tmpLook)
      camera.position.copy(tmpPos)
      camera.lookAt(tmpLook)

      const frame = journeyFrame(current)
      const doorE = frame.doorOpen * frame.doorOpen * (3 - 2 * frame.doorOpen)
      doorA.rotation.y = -doorE * 1.9
      doorB.rotation.y = doorE * 1.9
      if (flashRef.current) flashRef.current.style.opacity = frame.doorwayFlash.toFixed(3)
      frame.captions.forEach((o, i) => {
        const el = captionRefs.current[i]
        if (el) el.style.opacity = String(o)
      })
      if (hintRef.current) hintRef.current.style.opacity = String(frame.hint)
      const kb = keyboardLayerRef.current
      if (kb) {
        // On narrow screens the menu panel covers the table at the
        // finale, so fade the keyboard out behind it instead of
        // ghosting through the panel's blur.
        const kbEff = frame.kbOpacity * (window.innerWidth <= 720 ? 1 - seg(current, 0.85, 0.91) : 1)
        kb.style.opacity = String(kbEff)
        kb.style.visibility = kbEff <= 0.02 ? 'hidden' : 'visible'
        kb.style.display = kbEff <= 0.02 ? 'none' : ''
        kb.style.pointerEvents = kbEff > 0.9 ? 'auto' : 'none'
        kb.style.transform = `translateY(${frame.kbLift.toFixed(1)}px)`
      }
      const menu = menuLayerRef.current
      if (menu) {
        menu.style.opacity = String(frame.menuOpacity)
        menu.style.visibility = frame.menuOpacity <= 0.01 ? 'hidden' : 'visible'
        menu.style.pointerEvents = frame.menuOpacity > 0.9 ? 'auto' : 'none'
        menu.style.transform = `translateY(${frame.menuLift.toFixed(1)}px)`
      }

      flames.forEach((f, i) => {
        const s = 1 + Math.sin(now * 0.012 + i * 1.7) * 0.18
        f.scale.set(s, s * 1.35, s)
      })
      dustMat.opacity = 0.38 + Math.sin(now * 0.0006) * 0.1
      for (let i = 0; i < steamPos.length / 3; i += 1) {
        steamPos[i * 3] = Math.sin(now * 0.001 + i * 2.1) * 0.08
        steamPos[i * 3 + 1] = ((now * 0.00025 + i * 0.09) % 0.55)
        steamPos[i * 3 + 2] = Math.cos(now * 0.0008 + i * 1.3) * 0.08
      }
      steamGeo.attributes.position.needsUpdate = true

      renderer.render(scene, camera)
    }
    raf = window.requestAnimationFrame(tick)

    return () => {
      window.cancelAnimationFrame(raf)
      window.removeEventListener('resize', onResize)
      scene.traverse((obj) => {
        if (obj.geometry) obj.geometry.dispose()
        const mats = Array.isArray(obj.material) ? obj.material : [obj.material]
        mats.forEach((m) => {
          if (!m) return
          if (m.map) m.map.dispose()
          m.dispose()
        })
      })
      renderer.dispose()
      if (renderer.domElement.parentElement === mount) {
        mount.removeChild(renderer.domElement)
      }
    }
  }, [reduced])

  if (reduced || failed) {
    return (
      <section className="journey journey--static" aria-label="Welcome to Nelliy's">
        <div className="journey__static-hero">
          <img src="/images/gen-exterior.jpg" alt="" />
          <div className="journey__caption journey__caption--center journey__caption--static">
            <p className="journey__eyebrow">Bole Road · Kirkos · Addis Ababa</p>
            <p className="journey__title journey__title--hero">Nelliy&apos;s</p>
          </div>
        </div>
        <div className="journey__static-panel">
          <JourneyMenuPanel />
          <div className="journey__static-keyboard">
            <HeroKeyboard3D />
          </div>
        </div>
      </section>
    )
  }

  return (
    <section className="journey" ref={sectionRef} aria-label="Walk in to Nelliy's">
      <p className="sr-only">
        Scroll to walk from the street through the entrance to your
        table, where tonight&apos;s menu is waiting.
      </p>
      <div className="journey__sticky">
        <div className="journey__canvas" ref={mountRef} aria-hidden="true" />

        <div className="journey__flash" ref={flashRef} aria-hidden="true" />

        <div className="journey__keyboard-layer" ref={keyboardLayerRef}>
          <HeroKeyboard3D />
        </div>

        <div className="journey__captions" aria-hidden="true">
          {CAPTIONS.map((c, i) => (
            <div
              key={c.title}
              className={c.captionClass}
              ref={(el) => {
                captionRefs.current[i] = el
              }}
            >
              <p className="journey__eyebrow">{c.eyebrow}</p>
              <p
                className={
                  i === 0 ? 'journey__title journey__title--hero' : 'journey__title'
                }
              >
                {c.title}
              </p>
            </div>
          ))}
        </div>

        <div className="journey__menu-layer" ref={menuLayerRef}>
          <div className="journey__menu-wrap">
            <JourneyMenuPanel />
          </div>
        </div>

        <div className="journey__hint" ref={hintRef} aria-hidden="true">
          <span>Scroll to step inside</span>
          <span className="journey__hint-arrow">↓</span>
        </div>
      </div>
    </section>
  )
}
