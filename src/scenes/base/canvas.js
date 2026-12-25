// canvas nhỏ dùng chung giữa các map: quầng sáng, bóng đổ, nhãn tên

/* ---------- đồ dùng chung ---------- */
export const glowCanvas = ([r, g, b]) => { const [c, x] = mk(64, 64), gr = x.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, `rgba(${r},${g},${b},.9)`); gr.addColorStop(.35, `rgba(${r},${g},${b},.4)`); gr.addColorStop(1, `rgba(${r},${g},${b},0)`); x.fillStyle = gr; x.fillRect(0, 0, 64, 64); return c; };
export const shadowCanvas = () => { const [c, x] = mk(24, 8); x.fillStyle = 'rgba(30,40,80,.26)'; x.fillRect(4, 0, 16, 8); x.fillRect(1, 2, 22, 4); x.fillRect(0, 3, 24, 2); return c; };
const labelCache = {};
export const labelCanvas = n => labelCache[n] || (labelCache[n] = (() => { const t = pixText('Chẻo ' + n, '#fff6dc', 8, false), [c, x] = mk(t.width + 4, 11); R(x, '#3a2318', 1, 0, c.width - 2, 11); R(x, '#3a2318', 0, 1, c.width, 9); x.drawImage(t, 2, 1); return c; })());
export const rgbHex = c => (Math.round(c[0]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[2]);
