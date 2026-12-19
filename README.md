# L7 PowerGrid · 广东模拟电网

[在线体验 · Live demo](https://william-xue.github.io/L7-PowerGrid/) · [English](#english)

用 AntV L7 3.0、Vue 3 和 Vite 在广东 21 个地市的行政区划上展示 10,000 个模拟厂站和 16,071 条线路。

[![广东模拟电网全景，按四个电压等级显示厂站和线路](./preview.webp)](https://william-xue.github.io/L7-PowerGrid/)

放大珠三角，悬停查看厂站类型、电压或线路两端。拖动厂站时，相连线路会跟随。拖动空白处可平移地图，点击 ↺ 回到全网视角。位置变更只在当前页面生效，刷新即可恢复。

## 本地运行

使用 Node.js 22.12+ 和支持 WebGL 2 的浏览器。

```sh
npm ci
npm run dev
```

运行 `npm test` 检查网络规模和连通性，运行 `npm run build` 构建静态站点。

- [地图入口](src/map.js) 负责图层、悬停提示和视角。
- [模拟数据](src/grid.js) 用固定种子生成站点和接线。[图标](src/symbols.js) 供地图和图例共用。
- [拖动交互](src/drag.js) 通过拾取区分厂站和地图背景，拖动中只预览受影响的点线，松手后更新图层。

行政区划来自[天地图](https://cloudcenter.tianditu.gov.cn/administrativeDivision/)，使用 [l7-tianditu-data](https://github.com/lzxue/l7-tianditu-data) 的广东地市边界。厂站、接线和电压分配均为模拟数据，仅用于可视化演示。

## English

[Open the map](https://william-xue.github.io/L7-PowerGrid/) to explore 10,000 simulated sites and 16,071 lines across Guangdong, rendered with AntV L7 3.0. Hover over a site or line for details. Drag a site to move its connected lines, or drag the background to pan. Reload to restore the original layout.

Only the administrative boundaries come from Tianditu. All electrical facilities and connections are fictional.

Use Node.js 22.12+ and a WebGL 2 browser. Run `npm ci` and `npm run dev` locally, `npm test` to check connectivity, or `npm run build` to generate the static site.
