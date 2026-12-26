// Hình pixel của từng loài cá (túi đồ và lúc nhấc cá lên). Mỗi ký tự là một điểm ảnh:
// k viền, b lưng, m thân, l bụng, f vây, s vằn/đốm, e mắt, w trắng, . trống
const FISH_SHAPE = [
  '.....kkkk.......',
  '....kffffk....k.',
  '..kkbbbbbbk..kfk',
  '.kbbbbsbbsbkkffk',
  'kmwemmsmmsmmfffk',
  'kmeemmmsmmsmfffk',
  '.klllllllllkkffk',
  '..kklllllkk..kfk',
  '....kffk......k.',
  '.....kk.........',
];
const SMALL_SHAPE = [
  '...kkkkk.....',
  '.kkbbbbbk..kk',
  'kwebbbbbbkkfk',
  'kmmsssssmmffk',
  '.kllllllkkkfk',
  '..kkkkkk...kk',
];
const PUFFER = [
  '.....k..k.....',
  '..k.kkkkkk.k..',
  '...kbbbbbbk...',
  '..kbbsbbsbbk..',
  'kkbbbbbbbbbbk.',
  '.kwembsbbbbbkk',
  'kkeemmmmmmmmfk',
  '.kllllllllllkk',
  '..klllllllllk.',
  '...kllllllk...',
  '..k.kkkkkk.k..',
  '.....k..k.....',
];
const SQUID = [
  '......kk......',
  '....kkbbkk....',
  '..kkbbbbbbkk..',
  '.kfbbbbbsbbfk.',
  '..kkbsbbbbkk..',
  '....kbbbbk....',
  '....kmmmmk....',
  '....kweweK....',
  '....kmmmmk....',
  '...kmkmmkmk...',
  '...kmkmmkmk...',
  '..kmk.kk.kmk..',
  '..kk.kmmk.kk..',
  '.....kkkk.....',
];
const SHARK = [
  '.......kk.........',
  '......kbk.........',
  '.....kbbk.......kk',
  '..kkkbbbbkkk...kbk',
  '.kbbbbbbbbbbkkkbk.',
  'kbbwebbsbsbbbbbbk.',
  'kbbeebbsbsbbbbbk..',
  '.kwkwkllllllkkbk..',
  '..kkkllkllkk..kbk.',
  '.....kkkbk.....kk.',
  '........kk........',
];
const BOOT = [
  '....kkkkkk....',
  '...kbbbbbbk...',
  '...kbsssssk...',
  '....kmmmmk....',
  '....kmmwmk....',
  '....kmmmmk....',
  '....kmmwmk....',
  '....kmmmmkk...',
  '...kmmmmmmmkk.',
  '..kmmmmmmmmmmk',
  '..kbbbbbbbbbbk',
  '...kkkkkkkkkk.',
];

const LOOK = {
  fish_com: [SMALL_SHAPE, { b: '#4d7f9c', m: '#a9cfdc', s: '#e8f6fa', l: '#f4fbfd', f: '#6f9fb4' }],
  fish_nuc: [FISH_SHAPE, { b: '#2f5f7a', m: '#7fb0c4', s: '#24485e', l: '#dcecf0', f: '#4a8098' }],
  fish_noc: [PUFFER, { b: '#c99a3a', m: '#e8c36a', s: '#6e4a22', l: '#fdf3d4', f: '#c98a2e' }],
  fish_muc: [SQUID, { b: '#c8647a', m: '#eaa0a8', s: '#f6d0d0', l: '#fbe4e0', f: '#a8485e' }],
  fish_hong: [FISH_SHAPE, { b: '#b8343a', m: '#e8665a', s: '#f2948a', l: '#fbd0c0', f: '#8e2430' }],
  fish_thu: [FISH_SHAPE, { b: '#1f4c6e', m: '#5c94b0', s: '#123048', l: '#e4f0f2', f: '#2d6488' }],
  fish_ngu: [FISH_SHAPE, { b: '#232c5c', m: '#48589c', s: '#48589c', l: '#c4cce4', f: '#e0b83c' }],
  fish_map: [SHARK, { b: '#5a6a80', s: '#42506a', l: '#e8ecf0', f: '#42506a' }],
  fish_vang: [FISH_SHAPE, { b: '#d8901c', m: '#ffd24a', s: '#fff2a8', l: '#fff8d8', f: '#f08c14' }],
  fish_ung: [BOOT, { b: '#4a3628', m: '#7a5a3c', s: '#9a7650' }],
};
const COMMON = { k: '#2e1a28', K: '#2e1a28', e: '#1a1420', w: '#ffffff' };

const cache = {};
export function fishIcon(id) {
  if (cache[id]) return cache[id];
  const [rows, colors] = LOOK[id] || LOOK.fish_com;
  const pal = { ...COMMON, ...colors };
  const c = document.createElement('canvas');
  c.width = rows[0].length; c.height = rows.length;
  const g = c.getContext('2d');
  rows.forEach((row, y) => [...row].forEach((ch, x) => {
    if (ch === '.') return;
    g.fillStyle = pal[ch] || pal.k;
    g.fillRect(x, y, 1, 1);
  }));
  return (cache[id] = c);
}
