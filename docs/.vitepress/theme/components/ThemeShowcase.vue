<script setup lang="ts">
import { computed, nextTick, onMounted, ref, watch } from 'vue'
import { BOOK_THEMES, type BookThemeId, useBookTheme } from '../useBookTheme'

const { currentTheme, currentMeshPreset, setTheme, setMeshPreset } = useBookTheme()

const toastMsg = ref('')
let toastTimer: ReturnType<typeof setTimeout> | null = null

function notify(msg: string) {
  toastMsg.value = msg
  if (toastTimer) clearTimeout(toastTimer)
  toastTimer = setTimeout(() => {
    toastMsg.value = ''
  }, 2000)
}

async function copyText(text: string, msg: string) {
  if (typeof navigator !== 'undefined' && navigator.clipboard) {
    try {
      await navigator.clipboard.writeText(text)
      notify(msg)
      return
    } catch {
      // Fallback below
    }
  }
  if (typeof document !== 'undefined') {
    const ta = document.createElement('textarea')
    ta.value = text
    ta.style.position = 'fixed'
    ta.style.opacity = '0'
    document.body.appendChild(ta)
    ta.select()
    try {
      document.execCommand('copy')
      notify(msg)
    } catch {
      notify('复制失败，请手动复制')
    } finally {
      document.body.removeChild(ta)
    }
  }
}

const THEME_SPECS: Record<
  BookThemeId,
  {
    swatches: Array<{ label: string; hex: string }>
    hierarchy: string
    cssVars: string
  }
> = {
  acid: {
    swatches: [
      { label: '深炭黑底', hex: '#0A0A0A' },
      { label: '卡片暗面', hex: '#121212' },
      { label: '酸性荧光黄', hex: '#D4FF00' },
      { label: '液态银灰', hex: '#E5E5E5' },
      { label: '色散洋红', hex: '#FF2A5F' },
      { label: '重点文字', hex: '#FFFFFF' },
      { label: '普通文字', hex: '#A3A3A3' },
      { label: '极细描边', hex: '#262626' }
    ],
    hierarchy:
      'L1 焦点：#D4FF00 按钮与瞬态色散标题 · L2 主体：#121212 卡片配 #FFFFFF/#A3A3A3 · L3 弱化：#525252 索引与 HUD',
    cssVars: `:root {
  --bg: #0A0A0A;
  --surface: #121212;
  --border: #262626;
  --primary: #D4FF00;
  --secondary: #E5E5E5;
  --accent-rgb: #FF2A5F;
  --text-primary: #FFFFFF;
  --text-regular: #A3A3A3;
  --text-muted: #525252;
}`
  },
  mesh: {
    swatches: [
      { label: '深靛蓝底', hex: '#0F0C29' },
      { label: '弥散紫', hex: '#6D28D9' },
      { label: '霓虹珊瑚', hex: '#FF4D8D' },
      { label: '冰蓝高光', hex: '#38BDF8' },
      { label: '重点文字', hex: '#F8FAFC' },
      { label: '普通文字', hex: '#CBD5E1' },
      { label: '弱化文字', hex: '#64748B' }
    ],
    hierarchy:
      'L1 焦点：渐变大标题与全息折光球 · L2 主体：rgba(255,255,255,0.05) + blur(24px) 聚光灯卡片 · L3 弱化：#64748B 辅助说明',
    cssVars: `:root {
  --bg: #0F0C29;
  --mesh-purple: #6D28D9;
  --mesh-coral: #FF4D8D;
  --mesh-ice: #38BDF8;
  --glass-bg: rgba(255, 255, 255, 0.05);
  --text-primary: #F8FAFC;
  --text-regular: #CBD5E1;
  --text-muted: #64748B;
}`
  },
  wabi: {
    swatches: [
      { label: '宣纸暖灰', hex: '#EFECE6' },
      { label: '次级纸面', hex: '#E5E0D8' },
      { label: '焦茶墨色', hex: '#231F20' },
      { label: '枯叶赭石', hex: '#9E5A3C' },
      { label: '宣纸细线', hex: '#D2CBC0' },
      { label: '弱化石灰', hex: '#7B746B' }
    ],
    hierarchy:
      'L1 焦点：#231F20 衬线大标题与朱砂印章 · L2 主体：1px 细线框画布与长文 · L3 弱化：#7B746B 竖排题记',
    cssVars: `:root {
  --bg: #EFECE6;
  --surface: #E5E0D8;
  --border: #D2CBC0;
  --ink: #231F20;
  --accent: #9E5A3C;
  --text-muted: #7B746B;
}`
  }
}

const activeSpec = computed(() => THEME_SPECS[currentTheme.value])

const acidHeadingLines = ['ACID KINETIC', '先锋画廊']
const tiltStyle = ref('')
const tiltMx = ref('50%')
const tiltMy = ref('50%')
const glareOpacity = ref('0')
const tiltReadout = ref('RX: 0.0° · RY: 0.0°')

function onTiltMove(e: MouseEvent) {
  const el = e.currentTarget as HTMLElement
  const rect = el.getBoundingClientRect()
  const x = e.clientX - rect.left
  const y = e.clientY - rect.top
  const rx = ((y / rect.height) - 0.5) * -16
  const ry = ((x / rect.width) - 0.5) * 16
  tiltStyle.value = `rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg)`
  tiltMx.value = `${x}px`
  tiltMy.value = `${y}px`
  glareOpacity.value = '1'
  tiltReadout.value = `RX: ${rx.toFixed(1)}° · RY: ${ry.toFixed(1)}°`
}

function onTiltLeave() {
  tiltStyle.value = 'rotateX(0deg) rotateY(0deg)'
  glareOpacity.value = '0'
  tiltReadout.value = 'RX: 0.0° · RY: 0.0°'
}

const acidPreviewCanvas = ref<HTMLCanvasElement | null>(null)
const selectedIndex = ref(0)
const previewMeta = [
  {
    code: '001 · VECTOR FIELD',
    title: 'MAGNETIC MATRIX // 磁力准星矩阵',
    tag: 'FIG.01 // MAGNETIC MATRIX',
    desc: '以高密度十字准星构建空间矢量场，响应速度控制在单帧 16.6ms 内，呈现利落的机械波回弹。'
  },
  {
    code: '002 · CHROMATIC SPLIT',
    title: 'SPECTRAL PULSE // 瞬态色散脉冲',
    tag: 'FIG.02 // SPECTRAL PULSE',
    desc: '纯 CSS GPU 加速字符级瞬态 RGB 色散，零掉帧还原赛博光学干涉视觉。'
  },
  {
    code: '003 · BRUTALIST OPTICS',
    title: 'CHROME REFRACTION // 铬金折射',
    tag: 'FIG.03 // CHROME REFRACTION',
    desc: '拉丝液态金属表面结合实时 3D 透视倾角，驱动锐利的银白-荧光黄镜面反光。'
  },
  {
    code: '004 · KINETIC SPACE',
    title: 'HYPER-GRID // 超维网格建筑',
    tag: 'FIG.04 // HYPER-GRID',
    desc: '极简粗野主义结构网格与高反差索引排版，让信息层级在暗黑画布中清晰锐利。'
  }
]

function drawAcidPreview(idx: number) {
  selectedIndex.value = idx
  const c = acidPreviewCanvas.value
  if (!c) return
  const ctx = c.getContext('2d')
  if (!ctx) return
  const w = c.width
  const h = c.height
  ctx.fillStyle = '#0A0A0A'
  ctx.fillRect(0, 0, w, h)

  if (idx === 0) {
    for (let y = 30; y < h; y += 34) {
      for (let x = 30; x < w; x += 34) {
        const ang = Math.atan2(h / 2 - y, w / 2 - x)
        ctx.save()
        ctx.translate(x, y)
        ctx.rotate(ang)
        ctx.strokeStyle = Math.hypot(w / 2 - x, h / 2 - y) < 130 ? '#D4FF00' : '#333'
        ctx.lineWidth = 1.5
        ctx.beginPath()
        ctx.moveTo(-9, 0)
        ctx.lineTo(9, 0)
        ctx.stroke()
        ctx.restore()
      }
    }
  } else if (idx === 1) {
    for (let i = 0; i < 16; i++) {
      ctx.fillStyle = i % 3 === 0 ? '#D4FF00' : i % 3 === 1 ? '#FF2A5F' : '#262626'
      ctx.fillRect(24 + i * 28, 40 + Math.sin(i * 0.7) * 35, 14, h - 110)
    }
  } else if (idx === 2) {
    for (let r = 20; r < 180; r += 18) {
      ctx.strokeStyle = r % 36 === 0 ? '#D4FF00' : '#E5E5E5'
      ctx.lineWidth = 1.5
      ctx.beginPath()
      ctx.ellipse(w / 2, h / 2, r * 1.25, r * 0.72, -0.25, 0, Math.PI * 2)
      ctx.stroke()
    }
  } else {
    ctx.strokeStyle = '#D4FF00'
    ctx.lineWidth = 1.2
    for (let x = 0; x <= w; x += 32) {
      ctx.beginPath()
      ctx.moveTo(x, 0)
      ctx.lineTo(w - x, h)
      ctx.stroke()
    }
  }
}

const meshPresetNames = ['极光紫梦', '珊瑚暮光', '深海冰川']
const orbAngle = ref('45deg')
const orbTransform = ref('translate3d(0, 0, 0) scale(1)')
const spotlightGridRef = ref<HTMLElement | null>(null)

function onPrismMove(e: MouseEvent) {
  const el = e.currentTarget as HTMLElement
  const rect = el.getBoundingClientRect()
  const dx = e.clientX - (rect.left + rect.width / 2)
  const dy = e.clientY - (rect.top + rect.height / 2)
  const angle = (Math.atan2(dy, dx) * 180) / Math.PI + 180
  orbAngle.value = `${angle.toFixed(1)}deg`
  orbTransform.value = `translate3d(${(dx * 0.05).toFixed(1)}px, ${(dy * 0.05).toFixed(1)}px, 0) scale(1.03)`
}

function onPrismLeave() {
  orbTransform.value = 'translate3d(0, 0, 0) scale(1)'
}

function onSpotlightMove(e: MouseEvent) {
  const grid = spotlightGridRef.value
  if (!grid) return
  const cards = grid.querySelectorAll<HTMLElement>('.spotlight-card')
  cards.forEach((card) => {
    const rect = card.getBoundingClientRect()
    card.style.setProperty('--sx', `${e.clientX - rect.left}px`)
    card.style.setProperty('--sy', `${e.clientY - rect.top}px`)
  })
}

function onSpotlightLeave() {
  const grid = spotlightGridRef.value
  if (!grid) return
  const cards = grid.querySelectorAll<HTMLElement>('.spotlight-card')
  cards.forEach((card) => {
    card.style.setProperty('--sx', '-500px')
    card.style.setProperty('--sy', '-500px')
  })
}

const wabiCanvas1 = ref<HTMLCanvasElement | null>(null)
const wabiCanvas2 = ref<HTMLCanvasElement | null>(null)
const wabiRevealed = ref(false)

function drawWabiCanvases() {
  const c1 = wabiCanvas1.value
  if (c1) {
    c1.width = 640
    c1.height = 420
    const ctx1 = c1.getContext('2d')
    if (ctx1) {
      ctx1.fillStyle = '#EFECE6'
      ctx1.fillRect(0, 0, 640, 420)
      ctx1.fillStyle = 'rgba(158, 90, 60, 0.78)'
      ctx1.beginPath()
      ctx1.arc(460, 110, 32, 0, Math.PI * 2)
      ctx1.fill()
      const layers = [
        { base: 235, amp: 44, freq: 0.008, color: 'rgba(35,31,32,0.14)' },
        { base: 290, amp: 34, freq: 0.011, color: 'rgba(35,31,32,0.32)' },
        { base: 345, amp: 24, freq: 0.014, color: 'rgba(35,31,32,0.55)' }
      ]
      layers.forEach((l, i) => {
        ctx1.fillStyle = l.color
        ctx1.beginPath()
        ctx1.moveTo(0, 420)
        for (let x = 0; x <= 640; x += 8) {
          ctx1.lineTo(x, l.base - Math.sin(x * l.freq + i * 2) * l.amp)
        }
        ctx1.lineTo(640, 420)
        ctx1.closePath()
        ctx1.fill()
      })
    }
  }

  const c2 = wabiCanvas2.value
  if (c2) {
    c2.width = 640
    c2.height = 420
    const ctx2 = c2.getContext('2d')
    if (ctx2) {
      ctx2.fillStyle = '#EAE5DC'
      ctx2.fillRect(0, 0, 640, 420)
      ctx2.fillStyle = '#DDD6CA'
      ctx2.fillRect(0, 320, 640, 100)
      ctx2.strokeStyle = '#231F20'
      ctx2.lineWidth = 2.5
      ctx2.beginPath()
      ctx2.moveTo(320, 145)
      ctx2.quadraticCurveTo(340, 82, 412, 52)
      ctx2.stroke()
      const vg = ctx2.createLinearGradient(250, 140, 390, 330)
      vg.addColorStop(0, '#594A42')
      vg.addColorStop(1, '#1E1B1A')
      ctx2.fillStyle = vg
      ctx2.beginPath()
      ctx2.moveTo(290, 140)
      ctx2.lineTo(350, 140)
      ctx2.bezierCurveTo(360, 195, 412, 230, 390, 305)
      ctx2.bezierCurveTo(375, 332, 265, 332, 250, 305)
      ctx2.bezierCurveTo(228, 230, 280, 195, 290, 140)
      ctx2.closePath()
      ctx2.fill()
    }
  }
}

function replayWabiReveal() {
  wabiRevealed.value = false
  setTimeout(() => {
    wabiRevealed.value = true
  }, 80)
}

watch(currentTheme, async (val) => {
  await nextTick()
  if (val === 'acid') drawAcidPreview(selectedIndex.value)
  if (val === 'wabi') {
    drawWabiCanvases()
    replayWabiReveal()
  }
})

onMounted(() => {
  drawAcidPreview(0)
  drawWabiCanvases()
  wabiRevealed.value = true
})
</script>

<template>
  <div class="showcase-root">
    <div class="showcase-bar">
      <div class="bar-tabs">
        <button
          v-for="t in BOOK_THEMES"
          :key="t.id"
          type="button"
          class="bar-tab"
          :class="{ active: currentTheme === t.id }"
          @click="setTheme(t.id)"
        >
          <span class="tab-dot" :style="{ backgroundColor: t.dot }" />
          <span>{{ t.label }}</span>
        </button>
      </div>
      <button
        type="button"
        class="copy-css-btn"
        @click="copyText(activeSpec.cssVars, '已复制当前主题 CSS 变量')"
      >
        复制 CSS 变量
      </button>
    </div>

    <div class="swatch-panel">
      <div class="swatch-grid">
        <button
          v-for="s in activeSpec.swatches"
          :key="s.hex"
          type="button"
          class="swatch-item"
          @click="copyText(s.hex, `已复制 ${s.hex}`)"
        >
          <span class="swatch-color" :style="{ backgroundColor: s.hex }" />
          <span class="swatch-meta">
            <span class="swatch-label">{{ s.label }}</span>
            <span class="swatch-hex">{{ s.hex }}</span>
          </span>
        </button>
      </div>
      <p class="hierarchy-note">{{ activeSpec.hierarchy }}</p>
    </div>

    <section v-show="currentTheme === 'acid'" class="theme-stage acid-stage">
      <div class="acid-hero">
        <div class="acid-left">
          <div class="acid-badge">扫过标题体验字符级 GPU 瞬态色散</div>
          <h2 class="acid-split-title font-syne">
            <span
              v-for="(line, lIdx) in acidHeadingLines"
              :key="line"
              class="split-line"
            >
              <template v-for="(ch, cIdx) in [...line]" :key="`${lIdx}-${cIdx}`">
                <span v-if="ch === ' '" class="split-space" />
                <span
                  v-else
                  class="split-char"
                  :class="{ secondary: lIdx === 1 }"
                >{{ ch }}</span>
              </template>
            </span>
          </h2>
          <p class="stage-desc">
            保留系统原生 1:1 零延迟手感，背景矢量准星矩阵实时指向光标，右侧拉丝液态金属卡片提供 3D 透视倾角与镜面高光。
          </p>
        </div>

        <div class="acid-right">
          <div
            class="metal-tilt-card"
            :style="{
              transform: tiltStyle,
              '--mx': tiltMx,
              '--my': tiltMy,
              '--glare-opacity': glareOpacity
            }"
            @mousemove="onTiltMove"
            @mouseleave="onTiltLeave"
          >
            <div class="metal-top font-mono-tech">
              <span class="metal-tag">SPECULAR 3D</span>
              <span>{{ tiltReadout }}</span>
            </div>
            <div class="metal-center">
              <div class="metal-emblem">
                <div class="metal-emblem-mid">
                  <div class="metal-emblem-core" />
                </div>
              </div>
              <div class="metal-name font-syne">LIQUID TITANIUM</div>
              <div class="metal-tip font-mono-tech">移动鼠标触发 3D 倾角与镜面反光</div>
            </div>
            <div class="metal-bottom font-mono-tech">
              <span>FINISH: BRUSHED CHROME</span>
              <span>60 FPS GPU</span>
            </div>
          </div>
        </div>
      </div>

      <div class="acid-marquee">
        <div class="acid-marquee-track font-syne">
          <span class="m-solid">ACID KINETIC</span>
          <span class="m-stroke">零延迟矢量场</span>
          <span class="m-solid">SPECULAR 3D</span>
          <span class="m-stroke">RGB TRANSIENT</span>
          <span class="m-solid">ACID KINETIC</span>
          <span class="m-stroke">零延迟矢量场</span>
          <span class="m-solid">SPECULAR 3D</span>
          <span class="m-stroke">RGB TRANSIENT</span>
        </div>
      </div>

      <div class="acid-index-grid">
        <div class="acid-index-list">
          <div
            v-for="(item, idx) in previewMeta"
            :key="item.code"
            class="acid-index-row"
            :class="{ 'is-selected': selectedIndex === idx }"
            @mouseenter="drawAcidPreview(idx)"
          >
            <div>
              <div class="row-sub font-mono-tech">{{ item.code }}</div>
              <div class="row-title font-syne">{{ item.title }}</div>
            </div>
            <span class="row-arrow font-mono-tech">↗</span>
          </div>
        </div>

        <div class="acid-preview-box">
          <div class="preview-frame">
            <canvas ref="acidPreviewCanvas" width="480" height="300" />
            <div class="preview-tag font-mono-tech">{{ previewMeta[selectedIndex].tag }}</div>
          </div>
          <p class="preview-desc">{{ previewMeta[selectedIndex].desc }}</p>
        </div>
      </div>
    </section>

    <section v-show="currentTheme === 'mesh'" class="theme-stage mesh-stage">
      <div class="mesh-hero">
        <div class="mesh-left">
          <div class="mesh-badge">SYSTEM 02 · DIFFUSED LIGHT & IRIDESCENT GLASS</div>
          <h2 class="mesh-title font-space">弥散光影与迷幻玻璃质感</h2>
          <p class="stage-desc">
            深靛蓝宇宙夜幕上，弥散紫、霓虹珊瑚与冰蓝高光随帧缓游。配合鼠标追踪聚光灯边框，呈现透亮景深。
          </p>
          <div class="mesh-preset-row">
            <button
              v-for="(name, idx) in meshPresetNames"
              :key="name"
              type="button"
              class="preset-btn"
              :class="{ active: currentMeshPreset === idx }"
              @click="setMeshPreset(idx)"
            >
              {{ name }}
            </button>
          </div>
        </div>

        <div
          class="prism-card"
          @mousemove="onPrismMove"
          @mouseleave="onPrismLeave"
        >
          <div class="prism-header font-mono-tech">
            <span>IRIDESCENT PRISM</span>
            <span>{{ meshPresetNames[currentMeshPreset] }}</span>
          </div>
          <div
            class="prism-orb"
            :style="{ '--orb-angle': orbAngle, transform: orbTransform }"
          />
          <p class="prism-tip">移动鼠标观察全息棱镜实时折射角度</p>
        </div>
      </div>

      <div
        ref="spotlightGridRef"
        class="spotlight-grid"
        @mousemove="onSpotlightMove"
        @mouseleave="onSpotlightLeave"
      >
        <div class="spotlight-card">
          <div class="sp-meta font-mono-tech">01 / DEPTH · 视觉层级</div>
          <h3>半透明玻璃与景深秩序</h3>
          <p>使用 5% 白透叠加 24px 高斯模糊，让底层极光流体色彩自然透出，保持高可读性与空气感。</p>
        </div>
        <div class="spotlight-card">
          <div class="sp-meta font-mono-tech">02 / CHROMA · 色彩弥散</div>
          <h3>3-Tone 柔光混色</h3>
          <p>紫、珊瑚、冰蓝三色柔光混合，在深靛蓝基底上形成克制而不刺眼的艺术光晕。</p>
        </div>
        <div class="spotlight-card">
          <div class="sp-meta font-mono-tech">03 / OPTICS · 光影参数</div>
          <h3>1.25px XOR 聚光灯边框</h3>
          <p>即使光标停留在卡片间隙，临近卡片边缘也会根据实时坐标被同步点亮。</p>
        </div>
      </div>
    </section>

    <section v-show="currentTheme === 'wabi'" class="theme-stage wabi-stage font-serif-cn">
      <div class="wabi-header">
        <div class="wabi-seal-col">
          <span class="ochre-seal">侘</span>
          <span class="wabi-sub">纸本策展 · 浅色系</span>
        </div>
        <div class="wabi-intro">
          <div class="wabi-kicker font-cormorant">SYSTEM 03 · EASTERN WABI-SABI</div>
          <h2>宣纸暖灰与焦茶墨影，保留一份克制的东方留白。</h2>
          <p class="stage-desc">
            采用 #EFECE6 宣纸底色与 #9E5A3C 枯叶赭石，配合 1.15s 极缓遮罩揭幕动画与纸面微噪点。
          </p>
          <button type="button" class="wabi-replay-btn" @click="replayWabiReveal">
            重播遮罩揭幕动效
          </button>
        </div>
      </div>

      <div class="wabi-exhibits">
        <article class="wabi-card">
          <div class="wabi-reveal-frame" :class="{ 'is-revealed': wabiRevealed }">
            <canvas ref="wabiCanvas1" class="wabi-inner" />
          </div>
          <div class="wabi-caption">
            <span class="font-cormorant">Exhibit 01 · 水墨远山</span>
            <h3>山雾无声，墨分五色</h3>
          </div>
        </article>

        <article class="wabi-card">
          <div class="wabi-reveal-frame" :class="{ 'is-revealed': wabiRevealed }">
            <canvas ref="wabiCanvas2" class="wabi-inner" />
          </div>
          <div class="wabi-caption">
            <span class="font-cormorant">Exhibit 02 · 素陶器物</span>
            <h3>不完美之器，自有其境</h3>
          </div>
        </article>
      </div>
    </section>

    <div v-if="toastMsg" class="showcase-toast">{{ toastMsg }}</div>
  </div>
</template>

<style scoped>
.showcase-root {
  margin: 1.25rem 0 2rem;
}

.showcase-bar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  padding: 0.75rem;
  border-radius: 14px;
  border: 1px solid var(--vp-c-divider);
  background: var(--vp-c-bg-soft);
}

.bar-tabs {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.bar-tab {
  display: inline-flex;
  align-items: center;
  gap: 0.45rem;
  padding: 0.45rem 0.9rem;
  border-radius: 999px;
  border: 1px solid transparent;
  background: transparent;
  color: var(--vp-c-text-2);
  font-size: 0.85rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
}

.bar-tab.active {
  background: var(--vp-button-brand-bg);
  color: var(--vp-button-brand-text);
}

.tab-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
}

.copy-css-btn {
  padding: 0.45rem 0.9rem;
  border-radius: 999px;
  border: 1px solid var(--vp-c-brand-1);
  background: transparent;
  color: var(--vp-c-brand-1);
  font-size: 0.82rem;
  font-weight: 600;
  cursor: pointer;
}

.swatch-panel {
  margin-top: 0.85rem;
  padding: 1rem;
  border-radius: 14px;
  border: 1px solid var(--vp-c-divider);
  background: var(--vp-c-bg-soft);
}

.swatch-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
  gap: 0.5rem;
}

.swatch-item {
  display: flex;
  align-items: center;
  gap: 0.55rem;
  padding: 0.45rem 0.55rem;
  border-radius: 8px;
  border: 1px solid var(--vp-c-divider);
  background: var(--vp-c-bg);
  text-align: left;
  cursor: pointer;
  transition: transform 0.15s ease;
}

.swatch-item:hover {
  transform: translateY(-2px);
}

.swatch-color {
  width: 22px;
  height: 22px;
  border-radius: 5px;
  border: 1px solid rgba(128, 128, 128, 0.35);
  flex-shrink: 0;
}

.swatch-meta {
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.swatch-label {
  font-size: 0.78rem;
  font-weight: 600;
  color: var(--vp-c-text-1);
}

.swatch-hex {
  font-size: 0.72rem;
  font-family: var(--vp-font-family-mono);
  color: var(--vp-c-text-3);
}

.hierarchy-note {
  margin: 0.75rem 0 0;
  font-size: 0.82rem;
  color: var(--vp-c-text-2);
}

.theme-stage {
  margin-top: 1.5rem;
}

.stage-desc {
  color: var(--vp-c-text-2);
  line-height: 1.7;
  font-size: 0.95rem;
}

/* ---- Acid Stage ---- */
.acid-hero {
  display: grid;
  grid-template-columns: 1.2fr 1fr;
  gap: 1.5rem;
  align-items: center;
  perspective: 1100px;
}

.acid-badge {
  display: inline-block;
  padding: 0.3rem 0.75rem;
  border-radius: 999px;
  border: 1px solid #262626;
  background: #121212;
  color: #D4FF00;
  font-size: 0.78rem;
  font-family: var(--vp-font-family-mono);
}

.acid-split-title {
  margin: 0.9rem 0;
  font-size: clamp(2rem, 4vw, 3.1rem);
  font-weight: 800;
  line-height: 1.05;
  color: #FFFFFF;
}

.split-line {
  display: block;
}

.split-space {
  display: inline-block;
  width: 0.85rem;
}

.split-char {
  display: inline-block;
  transition: transform 0.14s cubic-bezier(0.2, 0.8, 0.2, 1), text-shadow 0.14s ease, color 0.14s ease;
}

.split-char.secondary {
  color: #E5E5E5;
}

.split-char:hover {
  transform: translate3d(0, -6px, 0) skewX(-6deg);
  color: #D4FF00;
  text-shadow: -3px 0 0 #00F0FF, 3px 0 0 #FF2A5F;
}

.metal-tilt-card {
  position: relative;
  border-radius: 16px;
  padding: 1.25rem;
  min-height: 300px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  transform-style: preserve-3d;
  transition: transform 0.12s ease-out;
  background:
    repeating-linear-gradient(115deg, rgba(255, 255, 255, 0.025) 0 1px, transparent 1px 3px),
    linear-gradient(145deg, #1A1A1A 0%, #0E0E0E 55%, #161616 100%);
  border: 1px solid #262626;
  overflow: hidden;
}

.metal-tilt-card::before {
  content: '';
  position: absolute;
  inset: 0;
  pointer-events: none;
  opacity: var(--glare-opacity, 0);
  transition: opacity 0.25s ease;
  background: radial-gradient(360px circle at var(--mx, 50%) var(--my, 50%), rgba(255, 255, 255, 0.28) 0%, rgba(212, 255, 0, 0.2) 30%, transparent 68%);
}

.metal-top,
.metal-bottom {
  display: flex;
  justify-content: space-between;
  font-size: 0.72rem;
  color: #A3A3A3;
}

.metal-tag {
  color: #D4FF00;
}

.metal-center {
  text-align: center;
  padding: 1.5rem 0;
  transform: translateZ(28px);
}

.metal-emblem {
  width: 92px;
  height: 92px;
  margin: 0 auto 0.9rem;
  border-radius: 50%;
  border: 1px solid rgba(212, 255, 0, 0.45);
  display: flex;
  align-items: center;
  justify-content: center;
}

.metal-emblem-mid {
  width: 62px;
  height: 62px;
  border-radius: 50%;
  border: 1px solid rgba(255, 255, 255, 0.28);
  display: flex;
  align-items: center;
  justify-content: center;
  transform: rotate(45deg);
}

.metal-emblem-core {
  width: 28px;
  height: 28px;
  border: 2px solid #D4FF00;
  background: rgba(212, 255, 0, 0.12);
}

.metal-name {
  font-size: 1.15rem;
  font-weight: 700;
  color: #FFFFFF;
}

.metal-tip {
  margin-top: 0.3rem;
  font-size: 0.72rem;
  color: #A3A3A3;
}

.acid-marquee {
  margin: 1.75rem 0;
  padding: 0.9rem 0;
  border-top: 1px solid #262626;
  border-bottom: 1px solid #262626;
  background: #121212;
  overflow: hidden;
  transition: background-color 0.2s ease;
}

.acid-marquee:hover {
  background: #D4FF00;
}

.acid-marquee-track {
  display: flex;
  gap: 2.5rem;
  width: max-content;
  font-size: 1.75rem;
  font-weight: 800;
  animation: acid-marquee-scroll 18s linear infinite;
}

.acid-marquee:hover .acid-marquee-track {
  animation-play-state: paused;
}

.m-solid {
  color: #D4FF00;
}

.m-stroke {
  color: transparent;
  -webkit-text-stroke: 1.2px #E5E5E5;
}

.acid-marquee:hover .m-solid {
  color: #0A0A0A;
}

.acid-marquee:hover .m-stroke {
  -webkit-text-stroke: 1.2px #0A0A0A;
}

@keyframes acid-marquee-scroll {
  0% { transform: translateX(0); }
  100% { transform: translateX(-50%); }
}

.acid-index-grid {
  display: grid;
  grid-template-columns: 1.15fr 1fr;
  gap: 1.25rem;
  align-items: start;
}

.acid-index-list {
  border-top: 1px solid #262626;
}

.acid-index-row {
  position: relative;
  overflow: hidden;
  z-index: 1;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0.95rem 0.75rem;
  border-bottom: 1px solid #262626;
  cursor: pointer;
  transition: color 0.18s ease, padding-left 0.2s cubic-bezier(0.16, 1, 0.3, 1);
}

.acid-index-row::before {
  content: '';
  position: absolute;
  inset: 0;
  background: #D4FF00;
  transform: translateY(102%);
  transition: transform 0.22s cubic-bezier(0.16, 1, 0.3, 1);
  z-index: -1;
}

.acid-index-row:hover::before,
.acid-index-row.is-selected::before {
  transform: translateY(0);
}

.acid-index-row:hover,
.acid-index-row.is-selected {
  color: #0A0A0A;
  padding-left: 1.1rem;
}

.row-sub {
  font-size: 0.72rem;
  color: #A3A3A3;
}

.acid-index-row:hover .row-sub,
.acid-index-row.is-selected .row-sub {
  color: rgba(10, 10, 10, 0.72);
}

.row-title {
  font-size: 1rem;
  font-weight: 700;
}

.acid-preview-box {
  padding: 0.9rem;
  border-radius: 14px;
  border: 1px solid #262626;
  background: #121212;
}

.preview-frame {
  position: relative;
  border-radius: 10px;
  overflow: hidden;
  border: 1px solid #262626;
}

.preview-frame canvas {
  display: block;
  width: 100%;
  height: auto;
}

.preview-tag {
  position: absolute;
  top: 0.6rem;
  left: 0.6rem;
  padding: 0.2rem 0.5rem;
  border-radius: 4px;
  border: 1px solid #262626;
  background: rgba(10, 10, 10, 0.85);
  color: #D4FF00;
  font-size: 0.68rem;
}

.preview-desc {
  margin: 0.75rem 0 0;
  font-size: 0.82rem;
  color: #A3A3A3;
}

/* ---- Mesh Stage ---- */
.mesh-hero {
  display: grid;
  grid-template-columns: 1.15fr 1fr;
  gap: 1.5rem;
  align-items: center;
}

.mesh-badge {
  display: inline-block;
  padding: 0.35rem 0.8rem;
  border-radius: 999px;
  border: 1px solid rgba(255, 255, 255, 0.16);
  background: rgba(255, 255, 255, 0.06);
  color: #38BDF8;
  font-size: 0.76rem;
}

.mesh-title {
  margin: 0.9rem 0;
  font-size: clamp(1.9rem, 3.6vw, 2.8rem);
  font-weight: 700;
  line-height: 1.15;
  background: linear-gradient(90deg, #F8FAFC, #38BDF8, #FF4D8D);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
}

.mesh-preset-row {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  margin-top: 1rem;
}

.preset-btn {
  padding: 0.45rem 0.9rem;
  border-radius: 999px;
  border: 1px solid rgba(255, 255, 255, 0.16);
  background: rgba(255, 255, 255, 0.05);
  color: #CBD5E1;
  font-size: 0.82rem;
  cursor: pointer;
}

.preset-btn.active {
  border-color: #38BDF8;
  color: #FFFFFF;
  background: rgba(56, 189, 248, 0.2);
}

.prism-card {
  padding: 1.35rem;
  border-radius: 20px;
  border: 1px solid rgba(255, 255, 255, 0.15);
  background: rgba(255, 255, 255, 0.06);
  backdrop-filter: blur(22px);
  -webkit-backdrop-filter: blur(22px);
  text-align: center;
}

.prism-header {
  display: flex;
  justify-content: space-between;
  font-size: 0.75rem;
  color: #CBD5E1;
  margin-bottom: 1.2rem;
}

.prism-orb {
  width: 150px;
  height: 150px;
  margin: 0 auto;
  border-radius: 50%;
  background: conic-gradient(from var(--orb-angle, 45deg) at 50% 50%, #6D28D9 0deg, #38BDF8 110deg, #FF4D8D 230deg, #A855F7 310deg, #6D28D9 360deg);
  box-shadow: inset -14px -16px 32px rgba(15, 12, 41, 0.7), inset 12px 12px 24px rgba(255, 255, 255, 0.42), 0 0 48px -8px rgba(109, 40, 217, 0.65);
  transition: transform 0.15s ease-out;
}

.prism-tip {
  margin: 1rem 0 0;
  font-size: 0.78rem;
  color: #CBD5E1;
}

.spotlight-grid {
  margin-top: 1.5rem;
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 1rem;
}

.spotlight-card {
  position: relative;
  padding: 1.3rem;
  border-radius: 16px;
  background: rgba(255, 255, 255, 0.045);
  backdrop-filter: blur(24px);
  -webkit-backdrop-filter: blur(24px);
  box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.09);
  overflow: hidden;
}

.spotlight-card::before {
  content: '';
  position: absolute;
  inset: 0;
  border-radius: inherit;
  pointer-events: none;
  background: radial-gradient(400px circle at var(--sx, -500px) var(--sy, -500px), rgba(56, 189, 248, 0.14), rgba(255, 77, 141, 0.08) 40%, transparent 72%);
}

.spotlight-card::after {
  content: '';
  position: absolute;
  inset: 0;
  border-radius: inherit;
  padding: 1.25px;
  pointer-events: none;
  background: radial-gradient(320px circle at var(--sx, -500px) var(--sy, -500px), rgba(255, 255, 255, 0.85), rgba(56, 189, 248, 0.65) 28%, rgba(255, 77, 141, 0.45) 50%, transparent 75%);
  -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
  -webkit-mask-composite: xor;
  mask-composite: exclude;
}

.sp-meta {
  font-size: 0.74rem;
  color: #38BDF8;
  margin-bottom: 0.6rem;
}

.spotlight-card h3 {
  margin: 0 0 0.45rem;
  font-size: 1.08rem;
  color: #F8FAFC;
}

.spotlight-card p {
  margin: 0;
  font-size: 0.88rem;
  color: #CBD5E1;
  line-height: 1.6;
}

/* ---- Wabi Stage ---- */
.wabi-header {
  display: grid;
  grid-template-columns: auto 1fr;
  gap: 1.5rem;
  padding-bottom: 1.5rem;
  border-bottom: 1px solid #D2CBC0;
}

.wabi-seal-col {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.75rem;
}

.ochre-seal {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 26px;
  height: 26px;
  border: 1.5px solid #9E5A3C;
  color: #9E5A3C;
  font-size: 12px;
  border-radius: 2px;
}

.wabi-sub {
  writing-mode: vertical-rl;
  font-size: 0.75rem;
  color: #7B746B;
  letter-spacing: 0.2em;
}

.wabi-kicker {
  color: #9E5A3C;
  letter-spacing: 0.2em;
  font-size: 0.82rem;
}

.wabi-intro h2 {
  margin: 0.5rem 0;
  border: none;
  padding: 0;
  font-size: 1.85rem;
  font-weight: 400;
  color: #231F20;
}

.wabi-replay-btn {
  margin-top: 0.5rem;
  padding: 0.45rem 0.95rem;
  border: 1px solid #9E5A3C;
  background: transparent;
  color: #9E5A3C;
  border-radius: 4px;
  font-size: 0.82rem;
  cursor: pointer;
}

.wabi-exhibits {
  margin-top: 1.5rem;
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
  gap: 1.25rem;
}

.wabi-card {
  border: 1px solid #D2CBC0;
  background: #E5E0D8;
  padding: 0.85rem;
}

.wabi-reveal-frame {
  clip-path: inset(100% 0 0 0);
  transition: clip-path 1.15s cubic-bezier(0.16, 1, 0.3, 1);
  overflow: hidden;
  border: 1px solid #D2CBC0;
}

.wabi-reveal-frame.is-revealed {
  clip-path: inset(0 0 0 0);
}

.wabi-inner {
  display: block;
  width: 100%;
  height: auto;
  transform: scale(1.1);
  transition: transform 1.15s cubic-bezier(0.16, 1, 0.3, 1);
}

.wabi-reveal-frame.is-revealed .wabi-inner {
  transform: scale(1);
}

.wabi-caption {
  margin-top: 0.75rem;
}

.wabi-caption span {
  font-style: italic;
  color: #9E5A3C;
  font-size: 0.9rem;
}

.wabi-caption h3 {
  margin: 0.2rem 0 0;
  font-size: 1.1rem;
  font-weight: 400;
  color: #231F20;
}

.showcase-toast {
  position: fixed;
  bottom: 24px;
  left: 50%;
  transform: translateX(-50%);
  z-index: 100;
  padding: 0.5rem 1.1rem;
  border-radius: 999px;
  background: var(--vp-c-text-1);
  color: var(--vp-c-bg);
  font-size: 0.82rem;
  font-weight: 600;
}

@media (max-width: 860px) {
  .acid-hero,
  .acid-index-grid,
  .mesh-hero {
    grid-template-columns: 1fr;
  }
}
</style>
