// Cử động chung của người đứng trong map (ga, quán cà phê, cửa hàng): đổi giữa làm và nghỉ,
// nhún theo việc đang làm, nảy lên khi được bắt chuyện, biểu tượng việc làm trên đầu.
import { G, texKey } from '../../core/data.js';

const ICON_KINDS = new Set(['sip', 'brew', 'chat', 'music', 'wave']);

// style: on/off = [giây tối thiểu, giây cộng ngẫu nhiên]; waveDist = tầm vẫy tay; iconDist = tầm hiện biểu tượng;
// amp, freq = độ cao và nhịp nhún khi vẫy
export function idleBob(n, me, dist, { on, off, waveDist, iconDist = waveDist, amp, freq }) {
  if (n.timer <= 0) {
    n.actOn = !n.actOn;
    const [base, span] = n.actOn ? on : off;
    n.timer = base + Math.random() * span;
  }
  let dy = 0;
  if (n.action === 'wave' && dist < waveDist) { n.flip = me.x < n.x; dy = -Math.abs(Math.sin(G.t * freq + n.phase)) * amp; }
  else if (n.action === 'music' && n.actOn) dy = Math.sin(G.t * 4 + n.phase) < 0 ? -1 : 0;
  else if (n.action === 'sip' && n.actOn) dy = Math.sin(G.t * 3 + n.phase) > .5 ? -1 : 0;
  return { dy, show: n.actOn || (n.action === 'wave' && dist < iconDist) };
}

export const hopOffset = n => (n.hop > 0 ? -Math.sin((n.hop / .35) * Math.PI) * 3 : 0);

export function showActIcon(scene, n, visible, kind, dy) {
  if (!visible || !ICON_KINDS.has(kind)) return n.ic.setVisible(false);
  const icon = cafeActIcon(kind, Math.floor(G.t * 2.2) % 2);
  n.ic.setTexture(texKey(scene, icon)).setPosition(Math.round(n.x), Math.round(n.y - 36 + dy - Math.sin(G.t * 3 + n.phase) * 1.2)).setVisible(true);
}
