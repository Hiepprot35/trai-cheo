// Mã của game được gọi thẳng, không chép: nền cỏ/đường/ao của trại Chẻo, hiệu ứng nước pixelfx, lá rơi.
export { createFrame, clearFrame, createFx } from '../../../src/vendor/pixelfx/core/index.js';
export * as pond from '../../../src/vendor/pixelfx/fx/water/pond-depth.js';
export * as leaf from '../../pixelfx_weather/leaf.js';
export { makeTerrain, SEASON_PAL } from '../../../src/maps/farm/terrain.js';
