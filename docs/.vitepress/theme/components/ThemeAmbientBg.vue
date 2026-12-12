<script setup lang="ts">
import { onMounted, onUnmounted, ref, watch } from 'vue'
import { useBookTheme } from '../useBookTheme'

const { currentTheme, currentMeshPreset } = useBookTheme()

const acidCanvasRef = ref<HTMLCanvasElement | null>(null)
const meshCanvasRef = ref<HTMLCanvasElement | null>(null)

const MESH_PRESETS = [
  { bg: '#0F0C29', colors: ['#6D28D9', '#FF4D8D', '#38BDF8', '#4F46E5'] },
  { bg: '#160B1E', colors: ['#FF4D8D', '#F59E0B', '#9333EA', '#FB7185'] },
  { bg: '#071324', colors: ['#0284C7', '#2DD4BF', '#6366F1', '#38BDF8'] }
]

interface VectorNode {
  x: number
  y: number
  angle: number
  glow: number
}

let rafId = 0
let vectorNodes: VectorNode[] = []
let meshTime = 0
const pointer = { x: -999, y: -999 }
const meshMouse = { x: 400, y: 300 }

function rebuildAcidNodes() {
  const canvas = acidCanvasRef.value
  if (!canvas || typeof window === 'undefined') return
  canvas.width = window.innerWidth
  canvas.height = window.innerHeight
  vectorNodes = []
  const spacing = window.innerWidth < 640 ? 52 : 58
  for (let y = spacing / 2; y < canvas.height; y += spacing) {
    for (let x = spacing / 2; x < canvas.width; x += spacing) {
      vectorNodes.push({ x, y, angle: 0, glow: 0 })
    }
  }
}

function resizeMeshCanvas() {
  const canvas = meshCanvasRef.value
  if (!canvas || typeof window === 'undefined') return
  canvas.width = window.innerWidth
  canvas.height = window.innerHeight
}

function drawAcidFrame() {
  const canvas = acidCanvasRef.value
  if (!canvas) return
  const ctx = canvas.getContext('2d')
  if (!ctx) return

  ctx.clearRect(0, 0, canvas.width, canvas.height)
  const radiusSq = 200 * 200

  for (let i = 0; i < vectorNodes.length; i++) {
    const n = vectorNodes[i]
    const dx = pointer.x - n.x
    const dy = pointer.y - n.y
    const distSq = dx * dx + dy * dy

    if (distSq < radiusSq) {
      const targetAngle = Math.atan2(dy, dx)
      let diff = targetAngle - n.angle
      while (diff > Math.PI) diff -= Math.PI * 2
      while (diff < -Math.PI) diff += Math.PI * 2
      n.angle += diff * 0.36
      const intensity = 1 - Math.sqrt(distSq) / 200
      n.glow += (intensity - n.glow) * 0.32
    } else {
      n.angle += (0 - n.angle) * 0.14
      n.glow += (0 - n.glow) * 0.14
    }

    ctx.save()
    ctx.translate(n.x, n.y)
    ctx.rotate(n.angle)
    if (n.glow > 0.04) {
      ctx.strokeStyle = `rgba(212, 255, 0, ${0.14 + n.glow * 0.55})`
      ctx.lineWidth = 1 + n.glow * 0.9
      const len = 5 + n.glow * 6
      ctx.beginPath()
      ctx.moveTo(-len, 0)
      ctx.lineTo(len, 0)
      ctx.moveTo(0, -3.5)
      ctx.lineTo(0, 3.5)
      ctx.stroke()
    } else {
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.05)'
      ctx.lineWidth = 1
      ctx.beginPath()
      ctx.moveTo(-3.5, 0)
      ctx.lineTo(3.5, 0)
      ctx.moveTo(0, -3.5)
      ctx.lineTo(0, 3.5)
      ctx.stroke()
    }
    ctx.restore()
  }
}

function drawMeshFrame() {
  const canvas = meshCanvasRef.value
  if (!canvas) return
  const ctx = canvas.getContext('2d')
  if (!ctx) return

  const w = canvas.width
  const h = canvas.height
  const preset = MESH_PRESETS[currentMeshPreset.value] || MESH_PRESETS[0]
  meshTime += 0.007

  ctx.globalCompositeOperation = 'source-over'
  ctx.fillStyle = preset.bg
  ctx.fillRect(0, 0, w, h)

  ctx.globalCompositeOperation = 'screen'
  const orbs = [
    { x: w * (0.25 + 0.18 * Math.sin(meshTime)), y: h * (0.28 + 0.15 * Math.cos(meshTime * 0.8)), r: Math.max(w, h) * 0.42, c: preset.colors[0] },
    { x: w * (0.76 + 0.15 * Math.cos(meshTime * 0.9)), y: h * (0.28 + 0.17 * Math.sin(meshTime * 1.1)), r: Math.max(w, h) * 0.38, c: preset.colors[1] },
    { x: w * (0.55 + 0.18 * Math.sin(meshTime * 0.7 + 2)), y: h * (0.75 + 0.13 * Math.cos(meshTime)), r: Math.max(w, h) * 0.44, c: preset.colors[2] },
    { x: w * (0.2 + 0.14 * Math.cos(meshTime * 1.2)), y: h * (0.78 + 0.11 * Math.sin(meshTime * 0.9)), r: Math.max(w, h) * 0.35, c: preset.colors[3] }
  ]

  for (const o of orbs) {
    const g = ctx.createRadialGradient(o.x, o.y, 0, o.x, o.y, o.r)
    g.addColorStop(0, `${o.c}66`)
    g.addColorStop(0.5, `${o.c}1F`)
    g.addColorStop(1, 'rgba(0,0,0,0)')
    ctx.fillStyle = g
    ctx.beginPath()
    ctx.arc(o.x, o.y, o.r, 0, Math.PI * 2)
    ctx.fill()
  }

  if (pointer.x > 0) {
    meshMouse.x += (pointer.x - meshMouse.x) * 0.1
    meshMouse.y += (pointer.y - meshMouse.y) * 0.1
    const mg = ctx.createRadialGradient(meshMouse.x, meshMouse.y, 0, meshMouse.x, meshMouse.y, 240)
    mg.addColorStop(0, `${preset.colors[2]}44`)
    mg.addColorStop(0.55, `${preset.colors[1]}1A`)
    mg.addColorStop(1, 'rgba(0,0,0,0)')
    ctx.fillStyle = mg
    ctx.beginPath()
    ctx.arc(meshMouse.x, meshMouse.y, 240, 0, Math.PI * 2)
    ctx.fill()
  }
}

function loop() {
  if (currentTheme.value === 'acid') {
    drawAcidFrame()
  } else if (currentTheme.value === 'mesh') {
    drawMeshFrame()
  }
  rafId = window.requestAnimationFrame(loop)
}

function onPointerMove(e: MouseEvent) {
  pointer.x = e.clientX
  pointer.y = e.clientY
}

function onResize() {
  rebuildAcidNodes()
  resizeMeshCanvas()
}

watch(currentTheme, (val) => {
  if (val === 'acid') rebuildAcidNodes()
  if (val === 'mesh') resizeMeshCanvas()
})

onMounted(() => {
  meshMouse.x = window.innerWidth / 2
  meshMouse.y = window.innerHeight / 2
  rebuildAcidNodes()
  resizeMeshCanvas()
  window.addEventListener('mousemove', onPointerMove, { passive: true })
  window.addEventListener('resize', onResize, { passive: true })
  rafId = window.requestAnimationFrame(loop)
})

onUnmounted(() => {
  if (rafId) window.cancelAnimationFrame(rafId)
  window.removeEventListener('mousemove', onPointerMove)
  window.removeEventListener('resize', onResize)
})
</script>

<template>
  <div class="ambient-layer" aria-hidden="true">
    <canvas
      v-show="currentTheme === 'acid'"
      ref="acidCanvasRef"
      class="ambient-canvas"
    />
    <canvas
      v-show="currentTheme === 'mesh'"
      ref="meshCanvasRef"
      class="ambient-canvas"
    />
    <div
      v-show="currentTheme === 'wabi'"
      class="wabi-paper-grain"
    />
  </div>
</template>

<style scoped>
.ambient-layer {
  position: fixed;
  inset: 0;
  pointer-events: none;
  z-index: 0;
}

.ambient-canvas {
  display: block;
  width: 100%;
  height: 100%;
}

.wabi-paper-grain {
  position: fixed;
  inset: 0;
  opacity: 0.9;
  background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.8' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.06'/%3E%3C/svg%3E");
}
</style>
