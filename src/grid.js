import { plants } from './symbols.js';

// 模拟站点，与实际设施及接线无关。
const hubs = [
  [110.22,20.50,'南岬'], [110.23,21.24,'湛江'], [110.94,21.73,'茂名'], [111.02,22.38,'高岭'], [111.86,21.94,'阳江'],
  [111.85,22.91,'云浮'], [112.16,22.33,'春山'], [112.50,23.09,'肇庆'], [112.87,22.63,'江门'], [113.23,22.16,'珠海'],
  [113.38,22.55,'中山'], [113.04,23.04,'佛山'], [113.31,23.24,'广州'], [113.75,23.04,'东莞'], [114.03,22.64,'深圳'],
  [114.45,23.11,'惠州'], [113.76,23.44,'荔溪'], [113.05,23.71,'清远'], [112.32,23.86,'绥江'], [111.75,23.31,'西江'],
  [112.34,24.76,'连山'], [113.22,24.21,'英石'], [113.54,24.81,'韶关'], [114.20,25.09,'北岭'], [114.17,24.37,'松泉'],
  [114.76,23.79,'河源'], [115.18,24.43,'龙川'], [115.75,24.16,'兴宁'], [116.13,24.37,'梅州'], [116.63,24.36,'松溪'],
  [116.64,23.72,'潮州'], [116.35,23.56,'揭阳'], [116.68,23.39,'汕头'], [115.97,23.27,'榕江'], [115.42,22.90,'汕尾'],
  [115.16,23.26,'云台'], [114.69,22.83,'大亚'], [112.84,24.47,'瑶山'], [113.61,23.91,'北江'], [112.46,22.06,'海陵'],
];

export function gridIn(cities) {
  const land = new Path2D();
  for (const city of cities.features) {
    for (const ring of city.geometry.coordinates.flat()) {
      land.moveTo(...ring[0]);
      for (const point of ring) land.lineTo(...point);
      land.closePath();
    }
  }
  const ctx = document.createElement('canvas').getContext('2d');
  return buildGrid((x, y) => ctx.isPointInPath(land, x, y, 'evenodd'));
}

export function buildGrid(inside) {
  const stations = hubs.map(([x, y, name]) => ({
    xy: [x, y], name, kv: 500, symbol: '500',
  }));
  const lines = [];
  function connect(a, b, kv) {
    // 站点和线路端点引用同一个坐标数组，拖动时只改一处。
    lines.push({
      type: 'Feature', geometry: { type: 'LineString', coordinates: [a.xy, b.xy] },
      properties: { name: `${a.name} — ${b.name}`, kv },
    });
  }
  for (const path of [
    [0,1,2,4,39,6,8,9,10,11,12,13,14,36,15,35,34,33,31,32,30,29,28,27,26,24,23,22,37,20,18,19,5,3,1],
    [2,3], [4,6,5,7,11,8], [7,18,17,12,16,13,15,25,26], [17,21,22,24,38,16,25,35],
    [21,37], [25,27,31,30], [38,21], [34,36],
  ]) {
    for (let i = 1; i < path.length; i++) connect(stations[path[i - 1]], stations[path[i]], 500);
  }

  // 固定种子，每个新站接到同组最近的一至两个站。
  let seed = 42;
  function random() {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  }
  function cluster(parent, kv, count, spread) {
    const group = [parent];
    for (let i = 0; i < count; i++) {
      const angle = random() * 2 * Math.PI;
      let r = spread * Math.sqrt(random());
      let x, y;
      do {
        if (r < 1e-8) throw new Error(`Check the position of ${parent.name} against the city boundaries`);
        x = parent.xy[0] + r * Math.cos(angle);
        y = parent.xy[1] + r * Math.sin(angle);
        r *= 0.65;
      } while (!inside(x, y));
      const distance = ({ xy }) => (xy[0] - x) ** 2 + (xy[1] - y) ** 2;
      group.sort((a, b) => distance(a) - distance(b));
      const station = { xy: [x, y], name: `S${stations.length + 1}`, kv, symbol: String(kv) };
      connect(station, group[0], kv);
      if (i && random() < 0.8) connect(station, group[1], kv);
      stations.push(station);
      group.push(station);
    }
  }

  // 每轮只从上一轮已有站点扩展，共 40 × 10 × 5 × 5 个站点。
  for (const [i, hub] of stations.slice().entries()) {
    cluster(hub, 220, 9, 0.47);
    stations.at(-1).symbol = plants[i % plants.length];
  }
  for (const site of stations.slice()) cluster(site, 110, 4, 0.16);
  for (const site of stations.slice()) cluster(site, 35, 4, 0.065);
  return { stations, lines };
}
