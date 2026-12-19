const levels = [
  { kv: 35, color: '#fadb14', size: 2.5, width: 0.8, opacity: 0.38 },
  { kv: 110, color: '#ff7a45', size: 6, width: 1.1, opacity: 0.66 },
  { kv: 220, color: '#b37feb', size: 10, width: 1.7, opacity: 0.95 },
  { kv: 500, color: '#ff4d4f', size: 19, width: 2.6, opacity: 1 },
];
const symbols = {
  500: '<circle r="27"/><circle r="17"/><circle r="6" fill="currentColor"/>',
  220: '<circle r="25" stroke-width="7"/><circle r="11" fill="currentColor"/>',
  110: '<circle r="20" stroke-width="15"/><circle r="6" fill="currentColor"/>',
  35: '<circle r="25" fill="currentColor"/>',
  thermal: '<path d="M-23 0H23V23H-23Z" fill="currentColor"/>',
  hydro: '<path d="M-16 -6q8 -8 16 0t16 0 M-16 8q8 -8 16 0t16 0"/>',
  wind: '<path d="M0 -17V0L-15 9M0 0L15 9"/>',
  solar: '<circle r="6"/><path d="M0 -17v4M0 13v4M-17 0h4M13 0h4M-12 -12l3 3M9 9l3 3M-12 12l3 -3M9 -9l3 -3"/>',
  storage: '<path d="M-6 -15V15M-17 0H-6M6 0H17"/><path stroke-width="9" d="M6 -8V8"/>',
};
const plants = ['thermal', 'hydro', 'wind', 'solar', 'storage'];
const names = ['火电', '水电', '风电', '光伏', '储能'];

// 图层、图例和拖动预览共用同一套图标。
function symbol(key, color) {
  const frame = plants.includes(key) ? '<rect x="-25" y="-25" width="50" height="50" rx="3"/>' : '<circle r="30" stroke="none"/>';
  return `<g color="${color}" fill="#0a0f1a" stroke="currentColor" stroke-width="5">${frame}<g fill="none">${symbols[key]}</g></g>`;
}
const keys = Object.keys(symbols);
const iconMapping = Object.fromEntries(keys.map((key, i) => [key, { x: i * 64, y: 0, width: 64, height: 64 }]));
const atlas = `<svg xmlns="http://www.w3.org/2000/svg" width="${64 * keys.length}" height="64">${keys.map((key, i) =>
  `<g transform="translate(${i * 64 + 32} 32)">${symbol(key, 'white')}</g>`).join('')}</svg>`;
const iconAtlasUrl = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(atlas);

export { levels, plants, names, symbol, iconMapping, iconAtlasUrl };
