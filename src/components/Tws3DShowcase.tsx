import { useEffect, useMemo, useRef, useState } from 'react'
import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import type { AnatomyHotspot, ColorwayOption } from '../data/kovaData'
import { UizzeIcon } from './UizzeIcon'

type CameraPreset = 'duo' | 'earbud' | 'side'

interface Tws3DShowcaseProps {
  mode: 'hero' | 'exploded'
  colorway: ColorwayOption
  caseOpen?: boolean
  engravingText?: string
  explodeAmount?: number
  hotspots?: AnatomyHotspot[]
  activeHotspotId?: string
  onSelectHotspot?: (id: string) => void
  onToggleCase?: () => void
  className?: string
}

interface ExplodedPartRef {
  key: AnatomyHotspot['partKey']
  group: THREE.Group
  basePos: THREE.Vector3
  offsetDir: THREE.Vector3
  anchorLocal: THREE.Vector3
}

function createEngravingTexture(text: string, darkPlate: boolean): THREE.CanvasTexture {
  const canvas = document.createElement('canvas')
  canvas.width = 512
  canvas.height = 160
  const ctx = canvas.getContext('2d')
  if (ctx) {
    ctx.clearRect(0, 0, canvas.width, canvas.height)
    ctx.fillStyle = darkPlate ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.04)'
    ctx.fillRect(0, 0, canvas.width, canvas.height)
    const display = (text.trim() || 'KOVA // E-01').toUpperCase()
    ctx.font = '600 34px "Trispace", "Courier New", monospace'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillStyle = darkPlate ? 'rgba(238, 255, 0, 0.92)' : 'rgba(24, 24, 27, 0.85)'
    ctx.fillText(display, canvas.width / 2, canvas.height / 2)
  }
  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.needsUpdate = true
  return tex
}

function createEarTipGeometry(): THREE.LatheGeometry {
  const points = [
    new THREE.Vector2(0.17, -0.18),
    new THREE.Vector2(0.24, -0.17),
    new THREE.Vector2(0.37, -0.09),
    new THREE.Vector2(0.41, 0.04),
    new THREE.Vector2(0.36, 0.19),
    new THREE.Vector2(0.25, 0.30),
    new THREE.Vector2(0.14, 0.33),
    new THREE.Vector2(0.11, 0.25),
    new THREE.Vector2(0.12, 0.0),
  ]
  return new THREE.LatheGeometry(points, 40)
}

function buildSculptedEarbud(
  colorway: ColorwayOption,
  isRight: boolean,
  isLightStage: boolean,
): { root: THREE.Group; parts: ExplodedPartRef[]; materialsToDispose: THREE.Material[] } {
  const root = new THREE.Group()
  const materialsToDispose: THREE.Material[] = []
  const mirror = isRight ? 1 : -1

  const shellMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(colorway.shellHex),
    metalness: 0.05,
    roughness: isLightStage ? 0.14 : 0.1,
    transmission: colorway.transmission,
    transparent: true,
    opacity: colorway.id === 'glacier' ? 0.68 : 0.78,
    thickness: 0.6,
    ior: 1.52,
    clearcoat: 1.0,
    clearcoatRoughness: 0.08,
  })

  const metalMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(colorway.metalHex),
    metalness: 0.88,
    roughness: 0.22,
  })

  const copperMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#D9822B'),
    metalness: 0.92,
    roughness: 0.2,
  })

  const voltMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#EEFF00'),
    emissive: new THREE.Color('#EEFF00'),
    emissiveIntensity: isLightStage ? 0.35 : 0.85,
    metalness: 0.2,
    roughness: 0.25,
  })

  const pcbMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#141418'),
    metalness: 0.35,
    roughness: 0.55,
  })

  const goldMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#F0C85A'),
    metalness: 0.95,
    roughness: 0.16,
  })

  const siliconeMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(colorway.id === 'glacier' ? '#EAECEF' : '#1E1E22'),
    metalness: 0.02,
    roughness: 0.72,
  })

  materialsToDispose.push(shellMat, metalMat, copperMat, voltMat, pcbMat, goldMat, siliconeMat)

  // 1. Ear tip + acoustic nozzle
  const eartipGroup = new THREE.Group()
  const tipGeo = createEarTipGeometry()
  const tipMesh = new THREE.Mesh(tipGeo, siliconeMat)
  tipMesh.rotation.z = Math.PI / 2
  tipMesh.position.set(-0.62 * mirror, 0.08, 0.12)
  eartipGroup.add(tipMesh)

  const nozzleMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.18, 0.32, 28), metalMat)
  nozzleMesh.rotation.z = Math.PI / 2
  nozzleMesh.position.set(-0.34 * mirror, 0.08, 0.12)
  eartipGroup.add(nozzleMesh)

  const meshGrille = new THREE.Mesh(new THREE.CylinderGeometry(0.135, 0.135, 0.02, 24), goldMat)
  meshGrille.rotation.z = Math.PI / 2
  meshGrille.position.set(-0.49 * mirror, 0.08, 0.12)
  eartipGroup.add(meshGrille)
  root.add(eartipGroup)

  // 2. 11mm Planar-Dynamic Driver
  const driverGroup = new THREE.Group()
  const driverCoil = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.045, 20, 48), copperMat)
  driverCoil.rotation.y = Math.PI / 2
  driverCoil.position.set(-0.08 * mirror, 0.08, 0.04)
  driverGroup.add(driverCoil)

  const diaphragm = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.04, 36), metalMat)
  diaphragm.rotation.z = Math.PI / 2
  diaphragm.position.set(-0.08 * mirror, 0.08, 0.04)
  driverGroup.add(diaphragm)

  const magnetCore = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.14, 24), goldMat)
  magnetCore.rotation.z = Math.PI / 2
  magnetCore.position.set(-0.02 * mirror, 0.08, 0.04)
  driverGroup.add(magnetCore)
  root.add(driverGroup)

  // 3. Acoustic DSP PCB & 3-Mic Array
  const dspGroup = new THREE.Group()
  const pcbBoard = new THREE.Mesh(new RoundedBoxGeometry(0.24, 0.88, 0.12, 4, 0.03), pcbMat)
  pcbBoard.position.set(0.16 * mirror, -0.22, -0.02)
  pcbBoard.rotation.z = -0.14 * mirror
  dspGroup.add(pcbBoard)

  const dspChip = new THREE.Mesh(new RoundedBoxGeometry(0.16, 0.2, 0.06, 2, 0.015), goldMat)
  dspChip.position.set(0.18 * mirror, -0.06, 0.05)
  dspChip.rotation.z = -0.14 * mirror
  dspGroup.add(dspChip)

  const micRing = new THREE.Mesh(new THREE.TorusGeometry(0.065, 0.016, 12, 24), voltMat)
  micRing.position.set(0.15 * mirror, -0.52, 0.05)
  dspGroup.add(micRing)
  root.add(dspGroup)

  // 4. Cylindrical Graphene Battery Cell
  const batteryGroup = new THREE.Group()
  const cellBody = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.72, 24), metalMat)
  cellBody.position.set(0.28 * mirror, -0.28, -0.12)
  cellBody.rotation.z = -0.14 * mirror
  batteryGroup.add(cellBody)

  const cellBand = new THREE.Mesh(new THREE.CylinderGeometry(0.114, 0.114, 0.14, 24), voltMat)
  cellBand.position.set(0.28 * mirror, -0.28, -0.12)
  cellBand.rotation.z = -0.14 * mirror
  batteryGroup.add(cellBand)

  const pogoPin = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.05, 0.08, 16), goldMat)
  pogoPin.position.set(0.23 * mirror, -0.68, -0.12)
  pogoPin.rotation.z = -0.14 * mirror
  batteryGroup.add(pogoPin)
  root.add(batteryGroup)

  // 5. Transparent Outer Polycarbonate Shell + Sculpted Chamber
  const shellGroup = new THREE.Group()
  const domeGeo = new THREE.SphereGeometry(0.42, 36, 36)
  domeGeo.scale(0.95, 1.08, 0.88)
  const domeMesh = new THREE.Mesh(domeGeo, shellMat)
  domeMesh.position.set(0.04 * mirror, 0.08, 0.0)
  shellGroup.add(domeMesh)

  const stemGeo = new RoundedBoxGeometry(0.28, 0.96, 0.25, 6, 0.11)
  const stemMesh = new THREE.Mesh(stemGeo, shellMat)
  stemMesh.position.set(0.21 * mirror, -0.34, -0.04)
  stemMesh.rotation.z = -0.14 * mirror
  shellGroup.add(stemMesh)

  const accentDot = new THREE.Mesh(new THREE.SphereGeometry(0.042, 16, 16), voltMat)
  accentDot.position.set(0.23 * mirror, 0.11, 0.34)
  shellGroup.add(accentDot)

  const trimRing = new THREE.Mesh(new THREE.TorusGeometry(0.29, 0.018, 16, 48), metalMat)
  trimRing.position.set(0.04 * mirror, 0.08, 0.31)
  shellGroup.add(trimRing)
  root.add(shellGroup)

  const parts: ExplodedPartRef[] = [
    {
      key: 'eartip',
      group: eartipGroup,
      basePos: new THREE.Vector3(0, 0, 0),
      offsetDir: new THREE.Vector3(-1.35 * mirror, 0.28, 0.25),
      anchorLocal: new THREE.Vector3(-0.55 * mirror, 0.08, 0.12),
    },
    {
      key: 'driver',
      group: driverGroup,
      basePos: new THREE.Vector3(0, 0, 0),
      offsetDir: new THREE.Vector3(-0.55 * mirror, 0.12, 0.08),
      anchorLocal: new THREE.Vector3(-0.08 * mirror, 0.08, 0.04),
    },
    {
      key: 'dsp',
      group: dspGroup,
      basePos: new THREE.Vector3(0, 0, 0),
      offsetDir: new THREE.Vector3(0.18 * mirror, -0.08, 0.3),
      anchorLocal: new THREE.Vector3(0.16 * mirror, -0.2, 0.05),
    },
    {
      key: 'battery',
      group: batteryGroup,
      basePos: new THREE.Vector3(0, 0, 0),
      offsetDir: new THREE.Vector3(0.75 * mirror, -0.25, -0.25),
      anchorLocal: new THREE.Vector3(0.28 * mirror, -0.28, -0.12),
    },
    {
      key: 'shell',
      group: shellGroup,
      basePos: new THREE.Vector3(0, 0, 0),
      offsetDir: new THREE.Vector3(1.32 * mirror, 0.32, 0.2),
      anchorLocal: new THREE.Vector3(0.16 * mirror, 0.12, 0.28),
    },
  ]

  return { root, parts, materialsToDispose }
}

export function Tws3DShowcase({
  mode,
  colorway,
  caseOpen = true,
  engravingText = '',
  explodeAmount = 0.88,
  hotspots = [],
  activeHotspotId,
  onSelectHotspot,
  onToggleCase,
  className = '',
}: Tws3DShowcaseProps) {
  const mountRef = useRef<HTMLDivElement | null>(null)
  const hotspotLayerRef = useRef<HTMLDivElement | null>(null)
  const [webglUnavailable, setWebglUnavailable] = useState(false)
  const [cameraPreset, setCameraPreset] = useState<CameraPreset>('duo')
  const [isDragging, setIsDragging] = useState(false)

  const stateRef = useRef({
    caseOpen,
    explodeAmount,
    activeHotspotId,
    cameraPreset,
    engravingText,
  })
  stateRef.current = {
    caseOpen,
    explodeAmount,
    activeHotspotId,
    cameraPreset,
    engravingText,
  }

  const engravingTexRef = useRef<THREE.CanvasTexture | null>(null)
  const engravingMatRef = useRef<THREE.MeshBasicMaterial | null>(null)

  const partPartKeyMap = useMemo(() => {
    const map = new Map<string, AnatomyHotspot>()
    for (const h of hotspots) {
      map.set(h.partKey, h)
    }
    return map
  }, [hotspots])

  useEffect(() => {
    const container = mountRef.current
    if (!container) return

    let renderer: THREE.WebGLRenderer
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      })
    } catch {
      setWebglUnavailable(true)
      return
    }

    const width = container.clientWidth || 640
    const height = container.clientHeight || 480
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
    renderer.setSize(width, height)
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = mode === 'exploded' ? 1.1 : 1.24
    container.innerHTML = ''
    container.appendChild(renderer.domElement)

    const scene = new THREE.Scene()
    const pmrem = new THREE.PMREMGenerator(renderer)
    const envScene = new RoomEnvironment()
    const envTarget = pmrem.fromScene(envScene, 0.04)
    scene.environment = envTarget.texture

    const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 100)
    if (mode === 'hero') {
      camera.position.set(0.2, 0.8, 5.4)
    } else {
      camera.position.set(0.05, 0.25, 5.5)
    }

    // Studio Lighting
    const ambient = new THREE.AmbientLight(0xffffff, mode === 'exploded' ? 0.95 : 0.45)
    scene.add(ambient)

    const keyLight = new THREE.DirectionalLight(0xffffff, mode === 'exploded' ? 1.8 : 2.5)
    keyLight.position.set(4, 6, 5)
    scene.add(keyLight)

    const rimLight = new THREE.DirectionalLight(
      mode === 'exploded' ? 0xffffff : 0xeeff00,
      mode === 'exploded' ? 1.1 : 1.45,
    )
    rimLight.position.set(-5, 3, -4)
    scene.add(rimLight)

    const fillLight = new THREE.PointLight(0xffffff, mode === 'exploded' ? 0.9 : 1.1, 14)
    fillLight.position.set(-3, -2, 4)
    scene.add(fillLight)

    const disposableMaterials: THREE.Material[] = []
    const stageGroup = new THREE.Group()
    scene.add(stageGroup)

    // Hero Scene Objects: Charging Case + Pair of Earbuds
    let lidPivot: THREE.Group | null = null
    let leftBud: THREE.Group | null = null
    let rightBud: THREE.Group | null = null
    let explodedParts: ExplodedPartRef[] = []

    if (mode === 'hero') {
      const caseGroup = new THREE.Group()
      caseGroup.position.set(-0.92, -0.36, -0.18)
      caseGroup.rotation.set(0.14, 0.42, -0.04)

      const chassisMat = new THREE.MeshStandardMaterial({
        color: new THREE.Color(colorway.id === 'glacier' ? '#DFE4EA' : '#151519'),
        metalness: 0.72,
        roughness: 0.28,
      })
      const cradleMat = new THREE.MeshStandardMaterial({
        color: new THREE.Color(colorway.id === 'glacier' ? '#B9C0CA' : '#0A0A0C'),
        metalness: 0.25,
        roughness: 0.65,
      })
      const lidMat = new THREE.MeshPhysicalMaterial({
        color: new THREE.Color(colorway.shellHex),
        metalness: 0.05,
        roughness: 0.08,
        transmission: colorway.transmission,
        transparent: true,
        opacity: colorway.id === 'glacier' ? 0.65 : 0.76,
        clearcoat: 1,
        ior: 1.52,
      })
      const ledMat = new THREE.MeshStandardMaterial({
        color: new THREE.Color('#EEFF00'),
        emissive: new THREE.Color('#EEFF00'),
        emissiveIntensity: 1.4,
      })

      const engraveTex = createEngravingTexture(
        stateRef.current.engravingText,
        colorway.id !== 'glacier',
      )
      engravingTexRef.current = engraveTex
      const engraveMat = new THREE.MeshBasicMaterial({
        map: engraveTex,
        transparent: true,
      })
      engravingMatRef.current = engraveMat

      disposableMaterials.push(chassisMat, cradleMat, lidMat, ledMat, engraveMat)

      // Lower chassis
      const lowerBody = new THREE.Mesh(
        new RoundedBoxGeometry(2.15, 1.38, 0.96, 8, 0.32),
        chassisMat,
      )
      lowerBody.position.y = -0.16
      caseGroup.add(lowerBody)

      // Inner cradle tray
      const innerTray = new THREE.Mesh(
        new RoundedBoxGeometry(1.94, 0.28, 0.8, 6, 0.12),
        cradleMat,
      )
      innerTray.position.y = 0.44
      caseGroup.add(innerTray)

      // LED charge bar on front lip
      const ledBar = new THREE.Mesh(
        new RoundedBoxGeometry(0.46, 0.045, 0.04, 2, 0.02),
        ledMat,
      )
      ledBar.position.set(0, 0.22, 0.49)
      caseGroup.add(ledBar)

      // Custom engraving plate on front face
      const engravePlate = new THREE.Mesh(new THREE.PlaneGeometry(1.36, 0.42), engraveMat)
      engravePlate.position.set(0, -0.24, 0.486)
      caseGroup.add(engravePlate)

      // Hinged translucent polycarbonate lid
      lidPivot = new THREE.Group()
      lidPivot.position.set(0, 0.52, -0.44)
      const lidMesh = new THREE.Mesh(
        new RoundedBoxGeometry(2.14, 0.72, 0.95, 8, 0.3),
        lidMat,
      )
      lidMesh.position.set(0, 0.32, 0.44)
      lidPivot.add(lidMesh)

      const hingeBar = new THREE.Mesh(
        new RoundedBoxGeometry(1.08, 0.09, 0.1, 3, 0.04),
        chassisMat,
      )
      hingeBar.position.set(0, 0, -0.02)
      lidPivot.add(hingeBar)
      caseGroup.add(lidPivot)

      stageGroup.add(caseGroup)

      // Left & Right Floating Hero Earbuds
      const leftBuild = buildSculptedEarbud(colorway, false, false)
      const rightBuild = buildSculptedEarbud(colorway, true, false)
      disposableMaterials.push(...leftBuild.materialsToDispose, ...rightBuild.materialsToDispose)

      leftBud = leftBuild.root
      leftBud.scale.setScalar(1.08)
      leftBud.position.set(1.08, 0.36, 0.54)
      leftBud.rotation.set(0.18, -0.46, 0.08)
      stageGroup.add(leftBud)

      rightBud = rightBuild.root
      rightBud.scale.setScalar(1.04)
      rightBud.position.set(-0.08, 1.06, 0.26)
      rightBud.rotation.set(-0.1, 0.36, -0.14)
      stageGroup.add(rightBud)
    } else {
      // Exploded Anatomy Mode (single centered earbud on light stage)
      const single = buildSculptedEarbud(colorway, true, true)
      disposableMaterials.push(...single.materialsToDispose)
      explodedParts = single.parts
      single.root.scale.setScalar(1.16)
      single.root.rotation.set(0.16, -0.28, 0.05)
      single.root.position.set(0, 0.12, 0)
      stageGroup.add(single.root)
    }

    // Pointer Orbit Drag with smooth inertia (preserves vertical page scroll on wheel)
    let isPointerDown = false
    let isPointerHover = false
    let prevX = 0
    let prevY = 0
    let rotY = mode === 'hero' ? -0.12 : -0.08
    let rotX = mode === 'hero' ? 0.06 : 0.04
    let velY = 0
    let velX = 0

    const dom = renderer.domElement
    const onPointerEnter = () => {
      isPointerHover = true
    }
    const onPointerLeave = () => {
      isPointerHover = false
    }
    const onPointerDown = (e: PointerEvent) => {
      isPointerDown = true
      setIsDragging(true)
      prevX = e.clientX
      prevY = e.clientY
      dom.setPointerCapture?.(e.pointerId)
    }

    const onPointerMove = (e: PointerEvent) => {
      if (!isPointerDown) return
      const dx = e.clientX - prevX
      const dy = e.clientY - prevY
      prevX = e.clientX
      prevY = e.clientY
      velY = dx * 0.0085
      velX = dy * 0.0055
      rotY += velY
      rotX = Math.max(-0.55, Math.min(0.65, rotX + velX))
    }

    const onPointerUp = (e: PointerEvent) => {
      isPointerDown = false
      setIsDragging(false)
      dom.releasePointerCapture?.(e.pointerId)
    }

    dom.addEventListener('pointerenter', onPointerEnter)
    dom.addEventListener('pointerleave', onPointerLeave)
    dom.addEventListener('pointerdown', onPointerDown)
    window.addEventListener('pointermove', onPointerMove)
    window.addEventListener('pointerup', onPointerUp)

    const resizeObserver = new ResizeObserver((entries) => {
      const entry = entries[0]
      if (!entry) return
      const w = Math.max(240, entry.contentRect.width)
      const h = Math.max(240, entry.contentRect.height)
      camera.aspect = w / h
      camera.updateProjectionMatrix()
      renderer.setSize(w, h)
    })
    resizeObserver.observe(container)

    let currentLidAngle = stateRef.current.caseOpen ? -1.18 : 0
    let currentExplode = stateRef.current.explodeAmount
    const projVec = new THREE.Vector3()
    const targetCamPos = new THREE.Vector3()
    let rafId = 0
    const startTime = performance.now()

    const animate = () => {
      rafId = requestAnimationFrame(animate)
      const elapsed = (performance.now() - startTime) * 0.001

      if (!isPointerDown) {
        velY *= 0.92
        velX *= 0.92
        const idleSpin = mode === 'hero' && !isPointerHover ? 0.0018 : 0
        rotY += velY + idleSpin
        rotX = Math.max(-0.45, Math.min(0.55, rotX + velX))
      }

      stageGroup.rotation.y = rotY
      stageGroup.rotation.x = rotX

      if (mode === 'hero') {
        const targetAngle = stateRef.current.caseOpen ? -1.18 : 0
        currentLidAngle += (targetAngle - currentLidAngle) * 0.12
        if (lidPivot) lidPivot.rotation.x = currentLidAngle

        if (leftBud) {
          leftBud.position.y = 0.36 + Math.sin(elapsed * 1.8) * 0.05
        }
        if (rightBud) {
          const openLift = stateRef.current.caseOpen ? 1.06 : 0.25
          rightBud.position.y += (openLift + Math.cos(elapsed * 1.5) * 0.045 - rightBud.position.y) * 0.09
        }

        const preset = stateRef.current.cameraPreset
        if (preset === 'duo') targetCamPos.set(0.18, 0.72, 5.25)
        else if (preset === 'earbud') targetCamPos.set(1.25, 0.45, 3.6)
        else targetCamPos.set(-1.6, 0.55, 4.7)
        camera.position.lerp(targetCamPos, 0.08)
        camera.lookAt(preset === 'earbud' ? 0.85 : 0, 0.15, 0)
      } else {
        currentExplode += (stateRef.current.explodeAmount - currentExplode) * 0.12
        const selectedHotspot = hotspots.find((h) => h.id === stateRef.current.activeHotspotId)

        for (const p of explodedParts) {
          p.group.position.copy(p.basePos).addScaledVector(p.offsetDir, currentExplode)
          const isSelected = selectedHotspot?.partKey === p.key
          const targetScale = isSelected ? 1.12 : 1.0
          p.group.scale.lerp(new THREE.Vector3(targetScale, targetScale, targetScale), 0.12)
        }

        camera.lookAt(0, 0.05, 0)

        // Update 2D projected coordinates of 5 hotspot pins without React re-render overhead
        if (hotspotLayerRef.current) {
          const buttons = hotspotLayerRef.current.querySelectorAll<HTMLButtonElement>('[data-part-key]')
          const cw = container.clientWidth || 1
          const ch = container.clientHeight || 1
          buttons.forEach((btn) => {
            const key = btn.dataset.partKey as AnatomyHotspot['partKey']
            const part = explodedParts.find((item) => item.key === key)
            if (!part) return
            projVec.copy(part.anchorLocal)
            part.group.localToWorld(projVec)
            projVec.project(camera)
            const x = ((projVec.x + 1) / 2) * cw
            const y = ((-projVec.y + 1) / 2) * ch
            const clampedX = Math.max(28, Math.min(cw - 28, x))
            const clampedY = Math.max(28, Math.min(ch - 28, y))
            btn.style.transform = `translate(${clampedX}px, ${clampedY}px) translate(-50%, -50%)`
            btn.style.opacity = projVec.z < 1 ? '1' : '0'
          })
        }
      }

      renderer.render(scene, camera)
    }

    animate()

    return () => {
      cancelAnimationFrame(rafId)
      resizeObserver.disconnect()
      dom.removeEventListener('pointerenter', onPointerEnter)
      dom.removeEventListener('pointerleave', onPointerLeave)
      dom.removeEventListener('pointerdown', onPointerDown)
      window.removeEventListener('pointermove', onPointerMove)
      window.removeEventListener('pointerup', onPointerUp)
      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh) {
          obj.geometry.dispose()
        }
      })
      disposableMaterials.forEach((m) => m.dispose())
      engravingTexRef.current?.dispose()
      envTarget.dispose()
      pmrem.dispose()
      renderer.dispose()
    }
  }, [mode, colorway, hotspots])

  // Live update engraving CanvasTexture without rebuilding entire Three.js scene
  useEffect(() => {
    if (mode !== 'hero' || !engravingMatRef.current) return
    const nextTex = createEngravingTexture(engravingText, colorway.id !== 'glacier')
    const prev = engravingTexRef.current
    engravingMatRef.current.map = nextTex
    engravingMatRef.current.needsUpdate = true
    engravingTexRef.current = nextTex
    prev?.dispose()
  }, [engravingText, colorway.id, mode])

  if (webglUnavailable) {
    return (
      <div
        className={`relative flex flex-col items-center justify-center rounded-[14px] border p-8 text-center ${
          mode === 'exploded'
            ? 'border-black/10 bg-[#F4F4F4] text-black'
            : 'border-white/15 bg-[#0E0E10] text-white'
        } ${className}`}
      >
        <UizzeIcon name="headphones" size={40} className="mb-3 opacity-80" />
        <p className="font-display text-lg font-semibold">KOVA E-01 — {colorway.name}</p>
        <p className="mt-1 text-sm opacity-75">
          Pratinjau 3D memerlukan dukungan WebGL browser. Spesifikasi & simulasi tetap aktif.
        </p>
      </div>
    )
  }

  return (
    <div className={`relative select-none ${className}`}>
      <div
        ref={mountRef}
        aria-label={
          mode === 'hero'
            ? `Model 3D interaktif KOVA E-01 warna ${colorway.name}`
            : 'Diagram arsitektur 3D KOVA E-01 terurai'
        }
        className={`h-full w-full touch-pan-y ${isDragging ? 'cursor-grabbing' : 'cursor-grab'}`}
      />

      {mode === 'hero' && (
        <div className="pointer-events-none absolute inset-x-4 bottom-4 flex flex-wrap items-center justify-between gap-2">
          <div className="pointer-events-auto flex flex-wrap items-center gap-1.5 rounded-full border border-white/15 bg-black/75 p-1 backdrop-blur-md">
            {(
              [
                { id: 'duo', label: 'Duo + Casing' },
                { id: 'earbud', label: 'Close-Up Earbud' },
                { id: 'side', label: 'Sudut Studio' },
              ] as const
            ).map((preset) => (
              <button
                key={preset.id}
                type="button"
                onClick={() => setCameraPreset(preset.id)}
                className={`rounded-full px-3 py-1.5 font-tech text-[11px] font-medium transition ${
                  cameraPreset === preset.id
                    ? 'bg-[#EEFF00] text-black'
                    : 'text-zinc-300 hover:bg-white/10 hover:text-white'
                }`}
              >
                {preset.label}
              </button>
            ))}
          </div>

          <div className="pointer-events-auto flex items-center gap-2">
            {onToggleCase && (
              <button
                type="button"
                onClick={onToggleCase}
                className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-black/75 px-3.5 py-1.5 font-tech text-[11px] text-white backdrop-blur-md transition hover:border-[#EEFF00]/60 hover:text-[#EEFF00]"
              >
                <span
                  className={`size-2 rounded-full ${caseOpen ? 'bg-[#EEFF00]' : 'bg-zinc-500'}`}
                />
                {caseOpen ? 'Tutup Casing' : 'Buka Casing'}
              </button>
            )}
            <span className="hidden rounded-full border border-white/10 bg-black/60 px-3 py-1.5 font-tech text-[11px] text-zinc-400 sm:inline-block">
              Geser 360°
            </span>
          </div>
        </div>
      )}

      {mode === 'exploded' && hotspots.length > 0 && (
        <div
          ref={hotspotLayerRef}
          className="pointer-events-none absolute inset-0 overflow-hidden"
        >
          {hotspots.map((spot) => {
            const isActive = spot.id === activeHotspotId
            const fallbackItem = partPartKeyMap.get(spot.partKey)
            if (!fallbackItem) return null
            return (
              <button
                key={spot.id}
                type="button"
                data-part-key={spot.partKey}
                onClick={() => onSelectHotspot?.(spot.id)}
                aria-label={`Lihat detail ${spot.title}`}
                aria-pressed={isActive}
                style={{ left: 0, top: 0 }}
                className={`pointer-events-auto absolute flex items-center gap-1.5 rounded-full border px-2.5 py-1 font-tech text-[11px] font-semibold transition-colors ${
                  isActive
                    ? 'z-20 border-black bg-[#EEFF00] text-black shadow-sm'
                    : 'z-10 border-black/20 bg-white/95 text-black hover:border-black hover:bg-[#EEFF00]'
                }`}
              >
                <span className="relative flex size-2">
                  {isActive && (
                    <span className="animate-hotspot-ping absolute inline-flex h-full w-full rounded-full bg-black opacity-50" />
                  )}
                  <span className="relative inline-flex size-2 rounded-full bg-black" />
                </span>
                <span>0{spot.index}</span>
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}
