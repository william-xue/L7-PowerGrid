import { Map } from '@antv/l7';
import cities from '@lzxue/l7-tianditu-data/provinces/440000/cities.json';
import { levels, plants, names, iconAtlasUrl, iconMapping } from './symbols.js';
import { gridIn } from './grid.js';
import { enableDrag } from './drag.js';

const collection = features => ({ type: 'FeatureCollection', features });

export async function drawGrid(container) {
  const { stations, lines } = gridIn(cities);
  const map = new Map({
    container, map: { type: 'none', wrapLongitude: false },
    tooltip: ({ properties: p }) => interaction.dragging ? null :
      [p.name, p.kv + ' kV', p.kind].filter(Boolean).join(' · '),
  });
  await map.ready;
  const fit = () => map.fitBounds([[109.63, 20.2], [117.2, 25.55]], { padding: 24 });
  fit();
  await map.addLayer({ id: 'guangdong', type: 'polygon', data: cities, fill: '#1b3045', stroke: '#54738c', strokeWidth: 1 });

  const layers = {};
  const interaction = enableDrag(map, layers, lines);
  for (const { kv, color, width, size, opacity } of levels) {
    const edges = lines.filter(line => line.properties.kv === kv);
    const points = stations.filter(s => s.kv === kv).map(({ xy, name, symbol }) => ({
      type: 'Feature', geometry: { type: 'Point', coordinates: xy },
      properties: { name, kv, symbol, kind: names[plants.indexOf(symbol)] ?? '变电站' },
    }));
    layers[`lines-${kv}`] = edges;
    layers[`sites-${kv}`] = points;
    await map.addLayer({
      id: `lines-${kv}`, type: 'line', data: collection(edges),
      stroke: color, opacity, strokeWidth: width, pickable: true, hover: { stroke: '#ffffff' },
    });
    await map.addLayer({
      id: `sites-${kv}`, data: collection(points), pickable: true, zIndex: 1, onHover: interaction.highlight,
      ...(kv === 35 ? { type: 'point', radius: size / 2, fill: color } : {
        type: 'icon', iconAtlasUrl, iconMapping, iconKey: { field: 'symbol' }, tint: color,
        height: ({ properties }) => plants.includes(properties.symbol) ? 17 : size,
      }),
    });
  }
  layers.labels = layers['sites-500'];
  await map.addLayer({
    id: 'labels', type: 'text', minVisibleZoom: 5.75, data: collection(layers.labels), zIndex: 2,
    text: { field: 'name' }, fontSize: 12, fontWeight: '600', fill: '#fff', haloColor: '#0a0f1a',
    anchor: [0.5, 1], offset: [0, -12], collision: true,
  });
  await map.addComponent({
    id: 'navigation', type: 'control', position: 'top-right', offsetX: -16, offsetY: 16,
    buttons: ['zoom-in', 'zoom-out', { id: 'fit-grid', label: '查看全网', icon: '↺', onClick: fit }],
  });
  return { sites: stations.length, lines: lines.length };
}
