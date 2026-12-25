// Một cơn gió chung cho cả map: đung đưa nền cộng từng đợt giật quét từ tây sang đông. Trả -1..1.
export function wind(x, t) {
  const gust = Math.max(0, Math.sin(t * 0.55 - x * 0.006));
  return Math.sin(t * 1.9 - x * 0.024) * (0.4 + 0.6 * gust * gust);
}

export const onScreen = (view, x, y, w, h, pad = 8) =>
  x + w / 2 > view.x - pad && x - w / 2 < view.right + pad && y > view.y - pad && y - h < view.bottom + pad;
