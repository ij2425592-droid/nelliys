import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
import { DISHES } from '../content/menu.js'

/**
 * HeroKeyboard3D — Txemalon keyboard, Nelliy's edition: a procedural
 * keyboard whose eight keycaps are the signature dishes (real food
 * photos + names composited onto each cap). Pose is damped toward
 * scroll/mouse targets with a cinematic idle swing; hovering/tapping
 * a key presses it, glows it ember-orange, and the caption pill names
 * the dish with its price. Reduced-motion / no-WebGL visitors get a
 * static dish-photo grid. Pauses off-screen; fully disposed on unmount.
 */

const KEYS = [
  ...DISHES.map((d) => ({
    name: d.name,
    price: d.price,
    desc: d.desc,
    img: d.img,
    alt: d.alt,
  })),
  {
    name: 'Chef’s Platter',
    price: 'For the table',
    desc: 'A little of everything — wats, tibs and salads over fresh injera',
    img: '/images/hero-platter.jpg',
    alt: 'Shared injera platter topped with colourful wats, stews and salad',
  },
]

const KEY_ACCENTS = ['#e8562a', '#f5c218', '#e8562a', '#7fae4c', '#f08c1d', '#e63e12', '#f5c218', '#f08c1d']

const COLS = 4
const ROWS = 2
const KEY_SIZE = 0.64
const KEY_HEIGHT = 0.34
const COL_SPACING = 0.78
const ROW_SPACING = 0.74
const BASE_Y = KEY_HEIGHT / 2 + 0.17

function makeShadowTexture() {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 256
  const ctx = canvas.getContext('2d')
  const grad = ctx.createRadialGradient(128, 128, 10, 128, 128, 128)
  grad.addColorStop(0, 'rgba(0,0,0,0.5)')
  grad.addColorStop(0.55, 'rgba(0,0,0,0.22)')
  grad.addColorStop(1, 'rgba(0,0,0,0)')
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, 256, 256)
  return new THREE.CanvasTexture(canvas)
}

/* Composite one dish photo + its name/price into a 512² keycap texture. */
function makeKeyTexture(key) {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 512
  const ctx = canvas.getContext('2d')
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.anisotropy = 4

  const draw = (img) => {
    ctx.fillStyle = '#241109'
    ctx.fillRect(0, 0, 512, 512)
    if (img) {
      const scale = Math.max(512 / img.width, 512 / img.height)
      const w = img.width * scale
      const h = img.height * scale
      ctx.drawImage(img, (512 - w) / 2, (512 - h) / 2, w, h)
    }
    const shade = ctx.createLinearGradient(0, 300, 0, 512)
    shade.addColorStop(0, 'rgba(0,0,0,0)')
    shade.addColorStop(1, 'rgba(10,4,2,0.82)')
    ctx.fillStyle = shade
    ctx.fillRect(0, 0, 512, 512)
    ctx.textAlign = 'center'
    ctx.fillStyle = '#fdf4ec'
    ctx.font = '700 60px "DM Sans", Arial, sans-serif'
    ctx.fillText(key.name, 256, 424)
    ctx.fillStyle = '#f5c218'
    ctx.font = '600 38px "DM Sans", Arial, sans-serif'
    ctx.fillText(key.price, 256, 474)
    texture.needsUpdate = true
  }
  draw(null)

  const img = new Image()
  img.onload = () => draw(img)
  img.src = key.img
  return texture
}

export default function HeroKeyboard3D() {
  const mountRef = useRef(null)
  const [hovered, setHovered] = useState(null)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    const mount = mountRef.current
    if (!mount) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setFailed(true)
      return
    }

    let renderer
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      })
    } catch {
      setFailed(true)
      return
    }
    const isMobile = window.matchMedia('(max-width: 767px)').matches
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2))
    renderer.domElement.setAttribute('aria-hidden', 'true')
    mount.appendChild(renderer.domElement)

    const scene = new THREE.Scene()
    const pmrem = new THREE.PMREMGenerator(renderer)
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture
    scene.environmentIntensity = 0.45
    pmrem.dispose()

    const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 100)
    camera.position.set(0, 2.4, 5.45)
    camera.lookAt(0, 0, 0)

    scene.add(new THREE.HemisphereLight(0xffffff, 0x3a1c0d, 0.35))
    const keyLight = new THREE.DirectionalLight(0xfff2e0, 2.2)
    keyLight.position.set(-5, 8, 4)
    scene.add(keyLight)
    const rimLight = new THREE.DirectionalLight(0xe8562a, 0.9)
    rimLight.position.set(6, 3, -4)
    scene.add(rimLight)

    const stage = new THREE.Group()
    stage.rotation.order = 'YXZ'
    const swivel = new THREE.Group()
    stage.add(swivel)
    scene.add(stage)

    const baseMat = new THREE.MeshStandardMaterial({
      color: '#231910',
      roughness: 0.5,
      metalness: 0.08,
      envMapIntensity: 0.7,
    })
    const base = new THREE.Mesh(new RoundedBoxGeometry(3.3, 0.3, 1.85, 4, 0.09), baseMat)
    swivel.add(base)

    const keys = []
    const hitMeshes = []
    KEYS.slice(0, COLS * ROWS).forEach((key, i) => {
      const col = i % COLS
      const row = Math.floor(i / COLS)
      const group = new THREE.Group()
      group.position.set(
        (col - (COLS - 1) / 2) * COL_SPACING,
        BASE_Y,
        (row - (ROWS - 1) / 2) * ROW_SPACING,
      )

      const mat = new THREE.MeshPhysicalMaterial({
        color: '#f3e7d3',
        roughness: 0.35,
        metalness: 0,
        clearcoat: 0.5,
        envMapIntensity: 0.6,
        emissive: new THREE.Color(KEY_ACCENTS[i] ?? '#e8562a'),
        emissiveIntensity: 0,
      })
      const mesh = new THREE.Mesh(new RoundedBoxGeometry(KEY_SIZE, KEY_HEIGHT, KEY_SIZE, 4, 0.08), mat)
      mesh.userData.keyIndex = i
      group.add(mesh)
      hitMeshes.push(mesh)

      const top = new THREE.Mesh(
        new THREE.PlaneGeometry(0.54, 0.54),
        new THREE.MeshBasicMaterial({ map: makeKeyTexture(key), toneMapped: false }),
      )
      top.rotation.x = -Math.PI / 2
      top.position.y = KEY_HEIGHT / 2 + 0.002
      top.raycast = () => {}
      group.add(top)

      swivel.add(group)
      keys.push({ group, mat, press: 0, s: 1 })
    })

    const shadowMat = new THREE.MeshBasicMaterial({
      map: makeShadowTexture(),
      transparent: true,
      depthWrite: false,
      opacity: 0.55,
    })
    const shadow = new THREE.Mesh(new THREE.PlaneGeometry(5.2, 5.2), shadowMat)
    shadow.rotation.x = -Math.PI / 2
    shadow.position.y = -0.55
    scene.add(shadow)

    const scroll = { p: 0 }
    const pointer = { x: 0, y: 0, inside: false }
    const mouse = { tx: 0, ty: 0, x: 0, y: 0 }
    let hoveredIdx = null
    let visible = true
    let disposed = false

    const section = mount.closest('section')
    const updateScroll = () => {
      const r = (section ?? mount).getBoundingClientRect()
      scroll.p = Math.min(1, Math.max(0, -r.top / Math.max(1, r.height)))
    }
    updateScroll()

    const setNdc = (e) => {
      const r = mount.getBoundingClientRect()
      pointer.x = ((e.clientX - r.left) / r.width) * 2 - 1
      pointer.y = -(((e.clientY - r.top) / r.height) * 2 - 1)
    }
    const onPointerMove = (e) => {
      setNdc(e)
      pointer.inside = true
      if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
        const r = mount.getBoundingClientRect()
        mouse.tx = (e.clientX - r.left) / r.width - 0.5
        mouse.ty = (e.clientY - r.top) / r.height - 0.5
      }
    }
    const onPointerDown = (e) => {
      setNdc(e)
      pointer.inside = true
    }
    const onPointerLeave = () => {
      pointer.inside = false
      mouse.tx = 0
      mouse.ty = 0
    }
    mount.addEventListener('pointermove', onPointerMove)
    mount.addEventListener('pointerdown', onPointerDown)
    mount.addEventListener('pointerleave', onPointerLeave)
    window.addEventListener('scroll', updateScroll, { passive: true })
    window.addEventListener('resize', updateScroll)

    const io = new IntersectionObserver(
      (entries) => {
        visible = entries[0]?.isIntersecting ?? true
      },
      { threshold: 0 },
    )
    io.observe(mount)

    const resize = () => {
      const w = mount.clientWidth
      const h = mount.clientHeight
      if (!w || !h) return
      renderer.setSize(w, h, false)
      camera.aspect = w / h
      camera.updateProjectionMatrix()
    }
    const ro = new ResizeObserver(resize)
    ro.observe(mount)
    resize()

    const raycaster = new THREE.Raycaster()
    const ndc = new THREE.Vector2()
    const cur = { pitch: 1.05, roll: 0, x: 0, y: 0, s: 1.3 }
    const clock = new THREE.Clock()
    let raf = 0

    const animate = () => {
      raf = requestAnimationFrame(animate)
      const delta = Math.min(clock.getDelta(), 0.05)
      // Paused off-screen, when the tab is hidden, and while the page
      // sheet is inert behind the open menu (saves the main thread).
      if (!visible || document.hidden || section?.closest('[inert]')) return
      const t = clock.elapsedTime
      const p = scroll.p
      const damp = THREE.MathUtils.damp

      if (pointer.inside) {
        ndc.set(pointer.x, pointer.y)
        raycaster.setFromCamera(ndc, camera)
        const hit = raycaster.intersectObjects(hitMeshes, false)[0]
        const idx = hit ? hit.object.userData.keyIndex : null
        if (idx !== hoveredIdx) {
          hoveredIdx = idx
          if (!disposed) setHovered(idx)
          renderer.domElement.style.cursor = idx !== null ? 'pointer' : 'default'
        }
      } else if (hoveredIdx !== null) {
        hoveredIdx = null
        if (!disposed) setHovered(null)
      }

      // Inclined at 60 degrees (1.05 rad) so the dish keycaps face the
      // visitor. The whole keyboard (menus included) sits at 1.3x and
      // grows slightly more on scroll toward the menu section — it
      // never shrinks away, so at 100% scroll the dishes stay big.
      cur.x = damp(cur.x, 0.35 * p, 5.5, delta)
      cur.y = damp(cur.y, -0.55 * p, 5.5, delta)
      cur.s = damp(cur.s, 1.3 + 0.07 * p, 5.5, delta)
      cur.pitch = damp(cur.pitch, 1.05 + 0.1 * p, 5.5, delta)
      cur.roll = damp(cur.roll, -0.06 * p, 5.5, delta)
      mouse.x = damp(mouse.x, mouse.tx, 7, delta)
      mouse.y = damp(mouse.y, mouse.ty, 7, delta)

      const w = (Math.PI * 2) / 10
      // Gentle turn only (±10° idle, +20° over the full scroll) so the
      // dish keycaps stay facing the visitor and clearly readable.
      swivel.rotation.y = Math.sin(t * w) * 0.18 + p * 0.35
      stage.position.set(cur.x, cur.y + Math.sin(t * 0.8) * 0.045, 0)
      stage.rotation.set(
        cur.pitch - mouse.y * 0.22 + Math.sin(t * w * 0.6) * 0.045,
        mouse.x * 0.35,
        cur.roll + Math.sin(t * w * 0.8) * 0.03,
      )
      stage.scale.setScalar(cur.s)

      keys.forEach((key, i) => {
        const activeKey = i === hoveredIdx
        key.press = damp(key.press, activeKey ? -0.08 : 0, 14, delta)
        key.group.position.y = BASE_Y + key.press
        // Hovered dish pops to 1.2x (still fits its slot: 0.64*1.2 < 0.78 spacing).
        key.s = damp(key.s, activeKey ? 1.2 : 1, 12, delta)
        key.group.scale.setScalar(key.s)
        key.mat.emissiveIntensity = damp(key.mat.emissiveIntensity, activeKey ? 0.5 : 0, 10, delta)
      })

      shadow.position.x = cur.x * 0.9
      shadowMat.opacity = 0.55 - p * 0.15
      renderer.render(scene, camera)
    }
    animate()

    return () => {
      disposed = true
      cancelAnimationFrame(raf)
      io.disconnect()
      ro.disconnect()
      mount.removeEventListener('pointermove', onPointerMove)
      mount.removeEventListener('pointerdown', onPointerDown)
      mount.removeEventListener('pointerleave', onPointerLeave)
      window.removeEventListener('scroll', updateScroll)
      window.removeEventListener('resize', updateScroll)
      scene.traverse((obj) => {
        const mesh = obj
        if (mesh.geometry) mesh.geometry.dispose()
        const mats = Array.isArray(mesh.material)
          ? mesh.material
          : mesh.material
            ? [mesh.material]
            : []
        mats.forEach((m) => {
          if (m.map) m.map.dispose()
          m.dispose()
        })
      })
      scene.environment?.dispose()
      renderer.dispose()
      renderer.domElement.remove()
    }
  }, [])

  if (failed) {
    return (
      <div className="hero-keyboard__fallback" role="img" aria-label="Signature dishes: Doro Wat ETB 480, Kitfo ETB 420, Beef Tibs ETB 390, Beyaynetu ETB 280, Shiro Wot ETB 240, Injera Firfir ETB 180, Ethiopian Coffee ETB 120, and the Chef's Platter">
        <ul>
          {KEYS.map((key) => (
            <li key={key.name}>
              <img src={key.img} alt={key.alt} loading="lazy" />
              <span>
                <b>{key.name}</b>
                <small>{key.price}</small>
              </span>
            </li>
          ))}
        </ul>
      </div>
    )
  }

  const activeKey = hovered !== null ? KEYS[hovered] : null

  return (
    <div
      className="hero-keyboard"
      role="img"
      aria-label="3D keyboard where every keycap is a signature dish: Doro Wat, Kitfo, Beef Tibs, Beyaynetu, Shiro Wot, Injera Firfir, Ethiopian Coffee and the Chef's Platter"
    >
      <div ref={mountRef} className="hero-keyboard__mount" aria-hidden="true" />
      <p className="hero-keyboard__caption" aria-live="polite">
        {activeKey ? (
          <>
            <b>{activeKey.name}</b>
            {' — '}
            {activeKey.desc}
            {' · '}
            <span className="hero-keyboard__price">{activeKey.price}</span>
          </>
        ) : (
          'Tap a key — every key is a signature dish'
        )}
      </p>
    </div>
  )
}
