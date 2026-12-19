<script setup>
import { onMounted, ref } from 'vue'
import { drawGrid } from './map.js'
import { levels, names, plants, symbol } from './symbols.js'

const map = ref(null)
const counts = ref(null)
const error = ref('')
const legend = [
  ...levels.slice().reverse().map(({ kv, color }) => [String(kv), color, kv + ' kV']),
  ...plants.map((key, i) => [key, '#b37feb', names[i]]),
]
onMounted(async () => {
  try {
    counts.value = await drawGrid(map.value)
  } catch (e) {
    error.value = '无法绘制地图，请检查 WebGL 2 支持。' + e.message
  }
})
</script>

<template>
  <header>
    <svg width="30" height="30" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
      <path d="M9 25 15 4h2l6 21M5 11l6-3h10l6 3H5Zm-2 6 6-3h14l6 3H3Zm9 1 10 7M20 18l-10 7M5 11v3m22-3v3M3 17v3m26-3v3"/>
    </svg>
    <h1>广东模拟电网</h1>
    <span v-if="counts" class="stats">厂站 <b>{{ counts.sites.toLocaleString() }}</b>　线路 <b>{{ counts.lines.toLocaleString() }}</b></span>
    <a href="https://github.com/william-xue/L7-PowerGrid">L7 PowerGrid ↗</a>
  </header>
  <main ref="map" aria-label="广东模拟电网，可拖动厂站或空白区域"></main>
  <p v-if="!counts" role="status">{{ error || '正在加载模拟电网…' }}</p>
  <aside aria-label="图例">
    <span v-for="[key, color, label] in legend" :key="key">
      <svg width="18" height="18" viewBox="-32 -32 64 64" aria-hidden="true" v-html="symbol(key, color)"></svg>
      {{ label }}
    </span>
  </aside>
  <footer>
    <span>滚轮缩放 · 悬停查看 · 拖动厂站调整位置</span>
    <a href="https://cloudcenter.tianditu.gov.cn/administrativeDivision/">行政区划 © 天地图</a>
  </footer>
</template>

<style>
body { color: #edf3fa; font: 14px system-ui, sans-serif; }
#app { display: grid; grid-template-rows: auto minmax(0,1fr) auto; height: 100dvh; }
header, footer, aside span { display: flex; align-items: center; gap: 10px; }
header { padding: 14px 22px; border-bottom: 1px solid #263448; }
header svg { color: #74cbff; }
h1 { font-size: 18px; margin: 0; }
.stats { color: #a6bad1; border-left: 1px solid #40516a; margin-left: 12px; padding-left: 22px; }
b { margin-left: 5px; color: #f5f9ff; font-variant-numeric: tabular-nums; }
a { margin-left: auto; color: #acc9e4; text-decoration: none; }
a:hover { text-decoration: underline; }
main { position: relative; background: radial-gradient(ellipse at center, #112743, #0a0f1a); }
p { position: absolute; inset: 45% 10% auto; text-align: center; z-index: 4; }
aside { position: absolute; bottom: 56px; right: 20px; z-index: 3; display: grid; grid-template-columns: repeat(2,1fr); gap: 9px 14px; padding: 15px; background: #0b1728ed; border: 1px solid #2b415b; border-radius: 8px; pointer-events: none; font-size: 12px; }
aside span { gap: 6px; }
footer { padding: 9px 20px; color: #a6bad1; font-size: 12px; border-top: 1px solid #263448; }
@media (max-width: 700px) {
  header { flex-wrap: wrap; padding: 10px 14px; gap: 6px; font-size: 12px; }
  h1 { font-size: 16px; }
  .stats { order: 1; width: 100%; border: 0; margin: 0; padding: 0; }
  aside { position: static; grid-template-columns: repeat(4,1fr); gap: 7px; padding: 10px; border: 0; }
  footer { padding: 7px 14px; }
  footer span { display: none; }
  #app { grid-template-rows: auto minmax(0,1fr) auto auto; }
}
</style>
