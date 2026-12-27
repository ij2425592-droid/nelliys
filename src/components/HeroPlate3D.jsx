import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'

const clamp01 = (v) => Math.min(1, Math.max(0, v))

/**
 * HeroPlate3D — the first dish as a real WebGL object, choreographed the
 * way Txemalon/3d-portfolio choreographs its keyboard:
 *
 *  1. A plain disc (cylinder) whose top cap carries the actual hero food
 *     photo as its texture — the platter in the photo is round, so the
 *     cap's circular UVs crop it into a plate. A brass torus rim and a
 *     pedestal foot sell the object.
 *  2. Scroll-state targets: as the hero scrolls away (progress p 0→1) the
 *     plate slides right/down, shrinks, pitches up and spins faster —
 *     the same "per-section pose" idea as SECTION_STATES there, mapped
 *     onto continuous scroll progress instead of section switches.
 *  3. Frame-rate-independent damping (THREE.MathUtils.damp) toward those
 *     targets, plus Txema-style layered idle motion: a wide cinematic
 *     yaw swing (sin, 10s period) on an inner "swivel" group, a gentle
 *     float, and the plate's own lazy-susan spin on a third group.
 *  4. Interaction: drag horizontally to spin the platter (inertia decay),
 *     fine-pointer mouse parallax tilts the stage.
 *
 * Graceful fallbacks: reduced-motion users, no-WebGL browsers and slow
 * texture loads all keep the plain <img> platter underneath. The canvas
 * is paused whenever the hero is off-screen.
 */
export default function HeroPlate3D() {
  const mountRef = useRef(null)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    const mount = mountRef.current
    if (!mount) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    let renderer
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      })
    } catch {
      return // no WebGL → the <img> fallback stays visible
    }

    const isMobile = window.matchMedia('(max-width: 767px)').matches
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2))
    renderer.domElement.setAttribute('aria-hidden', 'true')
    mount.appendChild(renderer.domElement)

    const scene = new THREE.Scene()

    // Local environment map (no HDR fetch) so the brass rim reflects nicely.
    const pmrem = new THREE.PMREMGenerator(renderer)
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture
    scene.environmentIntensity = 0.5
    pmrem.dispose()

    const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 100)
    camera.position.set(0, 2.6, 6.4)
    camera.lookAt(0, -0.1, 0)

    // Lighting: warm key from upper-left (Txema's Naresh-style recipe),
    // orange rim from behind-right, soft hemisphere fill.
    scene.add(new THREE.HemisphereLight(0xffe6bf, 0x20100a, 0.35))
    const key = new THREE.DirectionalLight(0xffd9a3, 2.4)
    key.position.set(-5, 7, 4)
    scene.add(key)
    const rim = new THREE.DirectionalLight(0xff7a33, 1.1)
    rim.position.set(6, 2, -3)
    scene.add(rim)

    // ── The plate ──────────────────────────────────────────────────────
    const stage = new THREE.Group() // scroll-state pose + mouse parallax
    stage.rotation.order = 'YXZ'
    const swivel = new THREE.Group() // idle cinematic swing
    const spinner = new THREE.Group() // lazy-susan spin + drag inertia
    stage.add(swivel)
    swivel.add(spinner)
    scene.add(stage)

    const topMat = new THREE.MeshStandardMaterial({
      color: 0x2a140b, // shows until the photo texture arrives
      roughness: 0.62,
      metalness: 0,
      envMapIntensity: 0.45,
    })
    const sideMat = new THREE.MeshStandardMaterial({
      color: 0x33190e,
      roughness: 0.38,
      metalness: 0.15,
    })
    const baseMat = new THREE.MeshStandardMaterial({
      color: 0x1c0e08,
      roughness: 0.5,
      metalness: 0.1,
    })
    const disc = new THREE.Mesh(
      new THREE.CylinderGeometry(1.6, 1.42, 0.18, 72),
      [sideMat, topMat, baseMat], // cylinder groups: side, top cap, bottom cap
    )
    spinner.add(disc)

    const brass = new THREE.MeshStandardMaterial({
      color: 0xd9913a,
      metalness: 1,
      roughness: 0.32,
      envMapIntensity: 1.2,
    })
    const rimRing = new THREE.Mesh(new THREE.TorusGeometry(1.58, 0.05, 20, 96), brass)
    rimRing.rotation.x = Math.PI / 2
    rimRing.position.y = 0.09
    spinner.add(rimRing)

    const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 1.05, 0.09, 48), baseMat)
    foot.position.y = -0.135
    spinner.add(foot)

    // Soft contact shadow on an invisible ground plane (radial gradient).
    const shadowCanvas = document.createElement('canvas')
    shadowCanvas.width = shadowCanvas.height = 256
    const sctx = shadowCanvas.getContext('2d')
    const grad = sctx.createRadialGradient(128, 128, 10, 128, 128, 128)
    grad.addColorStop(0, 'rgba(0,0,0,0.85)')
    grad.addColorStop(0.55, 'rgba(0,0,0,0.4)')
    grad.addColorStop(1, 'rgba(0,0,0,0)')
    sctx.fillStyle = grad
    sctx.fillRect(0, 0, 256, 256)
    const shadowMat = new THREE.MeshBasicMaterial({
      map: new THREE.CanvasTexture(shadowCanvas),
      transparent: true,
      depthWrite: false,
      opacity: 0.5,
    })
    const shadow = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 4.4), shadowMat)
    shadow.rotation.x = -Math.PI / 2
    shadow.position.y = -0.55
    scene.add(shadow)

    // ── Interactions + scroll state (refs only — no React re-renders) ──
    const scroll = { p: 0 }
    const mouse = { tx: 0, ty: 0, x: 0, y: 0 }
    const drag = { on: false, lastX: 0, lastT: 0, vel: 0 }
    let spin = 0.6
    let visible = true
    let disposed = false

    const heroEl = mount.closest('.hero')
    const updateScroll = () => {
      const r = (heroEl ?? mount).getBoundingClientRect()
      scroll.p = clamp01(-r.top / Math.max(1, r.height))
    }
    updateScroll()

    const onPointerDown = (e) => {
      drag.on = true
      drag.lastX = e.clientX
      drag.lastT = e.timeStamp
      drag.vel = 0
      try {
        mount.setPointerCapture(e.pointerId)
      } catch {
        /* capture is best-effort */
      }
    }
    const onPointerMove = (e) => {
      const r = mount.getBoundingClientRect()
      if (drag.on) {
        const dx = e.clientX - drag.lastX
        const dt = Math.max(1, e.timeStamp - drag.lastT) / 1000
        const inc = dx * 0.01
        spin += inc
        drag.vel = drag.vel * 0.65 + (inc / dt) * 0.35
        drag.lastX = e.clientX
        drag.lastT = e.timeStamp
      } else if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
        mouse.tx = (e.clientX - r.left) / r.width - 0.5
        mouse.ty = (e.clientY - r.top) / r.height - 0.5
      }
    }
    const endDrag = () => {
      drag.on = false
    }
    const onPointerLeave = () => {
      if (!drag.on) {
        mouse.tx = 0
        mouse.ty = 0
      }
    }

    mount.addEventListener('pointerdown', onPointerDown)
    mount.addEventListener('pointermove', onPointerMove)
    mount.addEventListener('pointerup', endDrag)
    mount.addEventListener('pointercancel', endDrag)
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

    // Food photo onto the plate's top cap.
    new THREE.TextureLoader().load(
      '/images/hero-platter.jpg',
      (tex) => {
        if (disposed) return
        tex.colorSpace = THREE.SRGBColorSpace
        tex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy())
        topMat.map = tex
        topMat.color.set(0xffffff)
        topMat.needsUpdate = true
        setReady(true)
      },
      undefined,
      () => {
        /* texture failed → keep the <img> fallback */
      },
    )

    const onContextLost = (e) => {
      e.preventDefault()
      setReady(false)
    }
    renderer.domElement.addEventListener('webglcontextlost', onContextLost)

    // ── Animation loop: Txema-style damped choreography ────────────────
    const cur = { pitch: 0.38, roll: 0, x: 0, y: 0, z: 0, s: 1 }
    const clock = new THREE.Clock()
    let raf = 0

    const animate = () => {
      raf = requestAnimationFrame(animate)
      const delta = Math.min(clock.getDelta(), 0.05)
      if (!visible || document.hidden) return
      const t = clock.elapsedTime
      const p = scroll.p
      const damp = THREE.MathUtils.damp

      // Per-scroll "section states" (hero pose → exit pose).
      cur.x = damp(cur.x, 0.75 * p, 5.5, delta)
      cur.y = damp(cur.y, -1.5 * p, 5.5, delta)
      cur.z = damp(cur.z, -0.4 * p, 5.5, delta)
      cur.s = damp(cur.s, 1 - 0.18 * p, 5.5, delta)
      cur.pitch = damp(cur.pitch, 0.38 + 0.3 * p, 5.5, delta)
      cur.roll = damp(cur.roll, -0.12 * p, 5.5, delta)
      mouse.x = damp(mouse.x, mouse.tx, 7, delta)
      mouse.y = damp(mouse.y, mouse.ty, 7, delta)

      // Spin: base lazy-susan + scroll whoosh + drag inertia.
      if (!drag.on) {
        spin += drag.vel * delta
        drag.vel *= Math.exp(-2.2 * delta)
        if (Math.abs(drag.vel) < 0.001) drag.vel = 0
      }
      spin += (0.35 + p * 2.4) * delta

      // Layered idle motion (cinematic swing + float), Txema-style.
      const w = (Math.PI * 2) / 10 // 10s full swing
      swivel.rotation.y = Math.sin(t * w) * 0.42
      stage.position.set(cur.x, cur.y + Math.sin(t * 0.8) * 0.05, cur.z)
      stage.rotation.set(
        cur.pitch + mouse.y * -0.22 + Math.sin(t * w * 0.6) * 0.045,
        mouse.x * 0.4,
        cur.roll + Math.sin(t * w * 0.8) * 0.03,
      )
      stage.scale.setScalar(cur.s)
      spinner.rotation.y = spin

      shadow.position.x = cur.x * 0.9
      shadow.position.z = cur.z * 0.9 - 0.2
      shadow.scale.setScalar(cur.s * (1 + p * 0.15))
      shadowMat.opacity = 0.5 - p * 0.18
      renderer.domElement.style.opacity = String(1 - p * 0.3)

      renderer.render(scene, camera)
    }
    animate()

    return () => {
      disposed = true
      cancelAnimationFrame(raf)
      io.disconnect()
      ro.disconnect()
      mount.removeEventListener('pointerdown', onPointerDown)
      mount.removeEventListener('pointermove', onPointerMove)
      mount.removeEventListener('pointerup', endDrag)
      mount.removeEventListener('pointercancel', endDrag)
      mount.removeEventListener('pointerleave', onPointerLeave)
      window.removeEventListener('scroll', updateScroll)
      window.removeEventListener('resize', updateScroll)
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost)
      scene.traverse((obj) => {
        if (obj.geometry) obj.geometry.dispose()
        const mats = Array.isArray(obj.material) ? obj.material : obj.material ? [obj.material] : []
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

  return (
    <div
      className={`plate3d${ready ? ' is-ready' : ''}`}
      role="img"
      aria-label="A shared Ethiopian injera platter topped with colourful wats, stews and salad — it slowly rotates; drag it to spin"
    >
      <img
        className="plate3d__fallback"
        src="/images/hero-platter.jpg"
        alt=""
        width="900"
        height="700"
      />
      <div className="plate3d__canvas" ref={mountRef} aria-hidden="true" />
    </div>
  )
}
