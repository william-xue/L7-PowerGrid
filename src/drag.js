import { levels, symbol } from './symbols.js';

export function enableDrag(map, layers, lines) {
  const container = map.getContainer();
  let drag;
  const preview = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  preview.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:3';
  container.append(preview);
  const siteFor = hit => layers[hit.layer.id].find(p => p.properties.name === hit.properties.name);

  function highlight(hit) {
    if (drag) return;
    container.style.cursor = hit ? 'grab' : '';
    preview.replaceChildren();
    if (!hit) return;
    const site = siteFor(hit);
    const center = map.project(site.geometry.coordinates);
    preview.innerHTML = `<g transform="translate(${center}) scale(.4)">${symbol(site.properties.symbol, 'white')}</g>`;
  }

  // 仅命中厂站时暂停地图手势，取消拖动不修改坐标。
  container.addEventListener('pointerdown', (event) => {
    if (drag || event.button !== 0 || event.target !== container) return;
    const hit = map.pick([event.offsetX * devicePixelRatio, event.offsetY * devicePixelRatio]);
    if (!hit?.layer.id.startsWith('sites-')) return;
    const point = siteFor(hit);
    const xy = point.geometry.coordinates;
    const incident = lines.filter((line) => line.geometry.coordinates.includes(xy));
    const release = map.suspendGestures();
    container.setPointerCapture(event.pointerId);
    drag = { id: event.pointerId, xy, incident, release, point, start: [event.offsetX, event.offsetY] };
    container.style.cursor = 'grabbing';
  }, true);

  container.addEventListener('pointermove', (event) => {
    if (!drag || event.pointerId !== drag.id) return;
    const { xy, start, incident, point } = drag;
    const dx = event.offsetX - start[0], dy = event.offsetY - start[1];
    if (!drag.changed) {
      if (Math.hypot(dx, dy) < 3) return;
      // 开始拖动时临时隐藏原图元，移动中只画选中站及其连线。
      drag.changed = [];
      for (const [id, features] of Object.entries(layers)) {
        const rest = features.filter((f) => f !== point && !incident.includes(f));
        if (rest.length === features.length) continue;
        drag.changed.push(id);
        void map.setData(id, { type: 'FeatureCollection', features: rest });
      }
    }
    const [x, y] = map.project(xy);
    const end = [x + dx, y + dy];
    drag.position = map.unproject(end);
    const color = levels.find((level) => level.kv === point.properties.kv).color;
    preview.innerHTML = incident.map(({ geometry, properties }) => {
      const [a, b] = geometry.coordinates;
      const [x1, y1] = map.project(a === xy ? b : a);
      const level = levels.find((item) => item.kv === properties.kv);
      return `<line x1="${x1}" y1="${y1}" x2="${end[0]}" y2="${end[1]}" stroke="${level.color}" stroke-width="${level.width}"/>`;
    }).join('') + `<g transform="translate(${end}) scale(.4)">${symbol(point.properties.symbol, color)}</g>`;
  });

  function finish(event) {
    if (!drag || event.pointerId !== drag.id) return;
    const { xy, position, changed, release } = drag;
    drag = null;
    release();
    container.style.cursor = '';
    preview.replaceChildren();
    if (!changed) return;
    if (event.type === 'pointerup') [xy[0], xy[1]] = position;
    for (const id of changed) void map.setData(id, { type: 'FeatureCollection', features: layers[id] });
  }
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) container.addEventListener(type, finish);
  return { highlight, get dragging() { return Boolean(drag); } };
}
