import test from 'node:test';
import assert from 'node:assert/strict';
import { buildGrid } from './src/grid.js';

test('万站网络连通，拖动时线路端点与站点共享坐标', () => {
  const { stations, lines } = buildGrid(() => true);
  assert.equal(stations.length, 10000);
  assert.equal(lines.length, 16071);
  const neighbors = new Map(stations.map(s => [s.xy, new Set()]));
  for (const { geometry: { coordinates: [a, b] } } of lines) {
    assert.notEqual(a, b);
    assert(!neighbors.get(a).has(b));
    neighbors.get(a).add(b);
    neighbors.get(b).add(a);
  }
  const reached = new Set([stations[0].xy]);
  for (const site of reached) {
    for (const neighbor of neighbors.get(site)) reached.add(neighbor);
  }
  assert.equal(reached.size, stations.length);
});
