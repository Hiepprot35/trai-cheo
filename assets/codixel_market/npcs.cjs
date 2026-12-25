// Layer 3 — NPC 16x24 (nét 14x22 + viền 1 px). Ba hướng: trước, sau, ngang (quay phải) với 4 khung đi.
(function (root) {
  function make(P, K) {
    const { C, hex, area, art, outline, rim } = K;

    const FRONT = [
      '.....hhhh.....',
      '...hhHHHHHH...',
      '..hHHHHHHHHH..',
      '..HHHHHHHHHH..',
      '.HHHSSSSSSHHH.',
      '.HHSSSSSSSSHH.',
      '.HHSESSSSESHH.',
      '.HsSESSSSESsH.',
      '..sRSSSSSSRs..',
      '...sSSMMSSs...',
      '....ssSSss....',
      '...LCCssCCc...',
      '..LCCAAAACCc..',
      '.LCcCAAAACcCc.',
      '.LC.CAAAAC.Cc.',
      '.SS.CaaaaC.Ss.',
      '....CAAAAC....',
      '....PPPPPp....',
      '....PPp.Pp....',
      '....PP..Pp....',
      '....PP..Pp....',
      '...BBB..BBb...',
    ];
    const BACK = [
      '.....hhhh.....',
      '...hhHHHHHH...',
      '..hHHHHHHHHH..',
      '..hHHHHHHHHH..',
      '.hHHHHHHHHHHH.',
      '.HHhhhhhHHHHH.',
      '.HHHHHHHHHHHj.',
      '.SHHHHHHHHHHS.',
      '..HHHHHHHHHH..',
      '...jHHHHHHj...',
      '....ssSSss....',
      '...LCCCCCCc...',
      '..LCCCACACCc..',
      '.LCcCCAACCcCc.',
      '.LC.CCCCCC.Cc.',
      '.SS.CCCCCC.Ss.',
      '....CCCCCC....',
      '....PPPPPp....',
      '....PPp.Pp....',
      '....PP..Pp....',
      '....PP..Pp....',
      '...BBB..BBb...',
    ];
    const SIDE = [
      '.....hhhh.....',
      '...hhHHHHH....',
      '..hHHHHHHHH...',
      '..HHHHHHHHHH..',
      '..HHHHHSSSSS..',
      '..HHHHSSSSSS..',
      '..HHHSSSSESS..',
      '..HHsSSSSESS..',
      '...HsSSSSSRs..',
      '....sSSSSSS...',
      '.....ssSS.....',
      '....CCCsCc....',
      '...LCCCCCc....',
      '...LCcCCCc....',
      '...LCcCCCc....',
      '....CSSCCc....',
      '....CCCCCc....',
      '....PPPPPp....',
    ];
    const LEGS = [
      ['...PP..pp.....', '..PP....pp....', '..PP....pp....', '.BB......BB...'],
      ['.....PPp......', '.....PPp......', '.....PPp......', '.....BBB......'],
      ['...pp..PP.....', '..pp....PP....', '..pp....PP....', '.BB......BB...'],
      ['.....PPp......', '.....PPp......', '.....PPp......', '.....BBB......'],
    ];

    const HATS = {
      straw: { y: -1, front: ['....KKKKKK....', '...KKKKKKKK...', '...qqqqqqqq...', '.kKKKKKKKKKKk.', '..kkkkkkkkkk..'] },
      chef: { y: -2, front: ['...WWWWWWWW...', '..WWWWWWWWWw..', '..WWWWWWWWWw..', '...WWWWWWWw...', '...wwwwwwww...', '...qqqqqqqq...'] },
      band: { y: 3, front: ['..WWWWWWWWWw..', '.wWqWWqWWqWWw.'] },
      scarf: { y: 0, front: ['.....KKKK.....', '...KKKKKKKK...', '..KKKKqKKKKK..', '..KKqKKKKqKK..', '.kk........kkk', '............kk'] },
      beret: { y: -1, front: ['......qq......', '....KKKKKKK...', '..KKKKKKKKKK..', '..KKKKKKKKKKk.', '...kkkkkkkk...'] },
      bow: { y: 1, front: ['..KK......KK..', '..KKKqKKqKKK..'] },
      cap: { y: 0, front: ['....KKKKKK....', '...KKKKKKKK...', '..KKKKKKKKKK..', '..kkkkkkkkkkqq'] },
    };

    function colors(d) {
      const S = d.skin || [C.skin[4], C.skin[3]];
      return {
        H: d.hair[1], h: d.hair[2], j: d.hair[0],
        S: S[0], s: S[1], E: hex('#2e1a3a'), M: C.red[3], R: C.pink[4],
        C: d.shirt[3], c: d.shirt[2], L: d.shirt[4],
        A: (d.apron || d.shirt)[d.apron ? 4 : 3], a: (d.apron || d.shirt)[2],
        P: d.pants[3], p: d.pants[2], B: C.wood[1], b: C.wood[0],
        K: d.hat ? d.hat.ramp[4] : null, k: d.hat ? d.hat.ramp[2] : null, q: d.hat ? d.hat.trim : null,
        W: C.cream[6], w: C.cream[4],
      };
    }

    // Ráp một khung: thân, mũ, phụ kiện; rim sáng ở đỉnh đầu và vai rồi viền.
    function frame(d, dir, leg = 0) {
      const b = area(-7, -24, 7, 0);   // gốc (0,0) = điểm giữa hai chân
      const map = colors(d);
      let rows = dir === 'front' ? FRONT : dir === 'back' ? BACK : SIDE.concat(LEGS[leg]);
      if (d.skirt && dir !== 'side') rows = rows.map((r, i) => (i >= 17 && i <= 19 ? ['...CCCCCCcc...', '..LCCCCCCCcc..', '..LCCCCCCCcc..'][i - 17] : r));
      if (d.skirt && dir === 'side') rows = rows.map((r, i) => (i === 17 ? '....CCCCCc....' : i === 18 ? '...LCCCCCcc...' : r));
      const bob = dir === 'side' && leg % 2 ? -1 : 0;
      rows.forEach((r, i) => art(b, -7, -22 + i + (i < 18 ? bob : 0), [r], map));
      if (d.long) {
        const t = dir === 'back' ? ['.HHHHHHHHHHHH.', '..HHHHHHHHHH..', '..jHHHHHHHHj..', '...jHHHHHHj...'] : dir === 'front' ? ['.HH........HH.', '.Hj........jH.', '.jj........jj.'] : ['..HH..........', '..HH..........', '..jH..........'];
        art(b, -7, -22 + 9 + bob, t, map);
      }
      if (d.hat) {
        const h = HATS[d.hat.kind];
        let art_ = h.front;
        if (dir === 'side') art_ = art_.map(r => r);
        art(b, -7, -22 + h.y + bob, art_, map, dir === 'back' && d.hat.kind === 'scarf');
      }
      if (d.basket && dir !== 'front') art(b, 1, -10 + bob, ['.yyyy.', 'y....y', 'YYYYYY', 'uYuYuY', '.uuuu.'], { y: C.yellow[2], Y: C.yellow[4], u: C.yellow[2] });
      if (d.bag && dir === 'back') art(b, -4, -10 + bob, ['.nnnnnn.', 'BBBBBBBn', 'BBBqqBBn', 'BBBBBBBn', '.nnnnnn.'], { n: C.brown[2], B: C.brown[4], q: C.yellow[4] });
      rim(b, { amt: 0.42, maxY: -9, left: true });
      return outline(b, 0.68);
    }

    function character(d) {
      return {
        front: frame(d, 'front'), back: frame(d, 'back'),
        side: [0, 1, 2, 3].map(i => frame(d, 'side', i)),
      };
    }

    const H = {
      black: [hex('#1b1130'), hex('#362346'), hex('#5a3c58')],
      brown: [hex('#3a1a30'), hex('#703630'), hex('#a35a34')],
      auburn: [hex('#4c1a2e'), hex('#9a3a2c'), hex('#d0662f')],
      gold: [hex('#7a4230'), hex('#c47e34'), hex('#eeb64c')],
      grey: [hex('#4c4260'), hex('#7e7488'), hex('#b0a8ae')],
    };

    const CAST = {
      // tiểu thương
      farmer: { hair: H.brown, shirt: C.cream, apron: C.green, pants: C.brown, hat: { kind: 'straw', ramp: C.yellow, trim: C.red[3] } },
      baker: { hair: H.auburn, shirt: C.cream, apron: C.brown, pants: C.wood, hat: { kind: 'chef', ramp: C.cream, trim: C.brown[4] }, skirt: false },
      fishmonger: { hair: H.black, shirt: C.blue, apron: C.ice.concat([C.ice[4], C.ice[4]]), pants: C.blue, skin: [C.skin[3], C.skin[2]], hat: { kind: 'band', ramp: C.cream, trim: C.blue[3] } },
      florist: { hair: H.gold, shirt: C.pink, apron: C.green, pants: C.pink, long: true, skirt: true, hat: { kind: 'scarf', ramp: C.green, trim: C.cream[5] } },
      weaver: { hair: H.grey, shirt: C.plum, apron: C.yellow, pants: C.plum, skirt: true, hat: { kind: 'beret', ramp: C.red, trim: C.yellow[5] } },
      // khách
      lady: { hair: H.auburn, shirt: C.yellow, pants: C.orange, long: true, skirt: true, basket: true },
      traveller: { hair: H.black, shirt: C.blue, pants: C.wood, bag: true },
      stroller: { hair: H.brown, shirt: C.green, apron: C.wood, pants: C.iron.concat([C.iron[4], C.iron[4]]), hat: { kind: 'cap', ramp: C.red, trim: C.red[2] }, basket: false },
      girl: { hair: H.black, shirt: C.red, pants: C.red, long: true, skirt: true, hat: { kind: 'bow', ramp: C.yellow, trim: C.yellow[5] } },
    };

    return { CAST, character };
  }
  if (typeof module !== 'undefined') module.exports = make;
  else root.MK_NPCS = make;
})(typeof globalThis !== 'undefined' ? globalThis : this);
