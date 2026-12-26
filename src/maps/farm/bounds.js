// vùng đi lại được của từng map
import { W, H, IW, IH } from '../../core/data.js';
import { CW, CH } from '../interiors/cafe.js';

export const BOUNDS = {
  world: { x0: 16, x1: W - 16, y0: 50, y1: H - 10 },
  playerWorld: { x0: 14, x1: W - 14, y0: 52, y1: H - 8 },
  house: { x0: 12, x1: IW - 12, y0: 72, y1: IH - 1 },
  cafe: { x0: 12, x1: CW - 12, y0: 72, y1: CH - 1 },
};
export const OB = BOUNDS.world;
export const PB = BOUNDS.playerWorld;
export const IB = BOUNDS.house;
export const CB = BOUNDS.cafe;
// đường đi bộ giữa hai map: mép phải trại Chẻo <-> mép trái chợ làng
export const EAST_ROAD = { y0: 1002, y1: 1048, y: 1026 };
export const MARKET_ROAD = { y0: 378, y1: 438, y: 408 };
