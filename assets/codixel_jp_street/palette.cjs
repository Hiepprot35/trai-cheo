// Bảng màu phố Nhật: tối ngả tím/xanh đen lạnh, sáng ngả vàng cam ấm, không dùng #000.
// Màu gốc yêu cầu nằm trong từng dải: gỗ #3b2a1e, ngói #434b52, torii #a62424, rêu #2a4026, lá phong #9e2b25, đèn #f2a93b.
(function (root) {
  const R = (...c) => c.map(h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)));
  const PAL = {
    WOOD: R('#1d1224', '#2a1b24', '#3b2a1e', '#543a28', '#704e30', '#956c40', '#bd9258'),
    KAWARA: R('#17172a', '#262a3c', '#343b49', '#434b52', '#586268', '#747e7e', '#9ca294'),
    TORII: R('#3a0f34', '#61172f', '#851e29', '#a62424', '#c3402a', '#dc6c36', '#f09e50'),
    MOSS: R('#122232', '#1c322f', '#2a4026', '#3f5828', '#5c7230', '#82923c', '#adb452'),
    MOMIJI: R('#361034', '#5a1731', '#81202b', '#9e2b25', '#bd4226', '#da6b2c', '#f29c40'),
    LAMP: R('#6a2a30', '#a4482c', '#d27630', '#f2a93b', '#ffc85a', '#ffe28e', '#fff4c8'),
    STONE: R('#211f38', '#363450', '#504d62', '#6c6974', '#8b8684', '#aba592', '#cfc8a6'),
    GRAVEL: R('#4a4056', '#665a68', '#837674', '#9e9080', '#b8aa8e', '#d0c4a0'),
    DIRT: R('#271b30', '#3b2c38', '#523f40', '#6b534a', '#866b56', '#a28766', '#c0a57a'),
    PLASTER: R('#48344a', '#6c4e4a', '#8d6b52', '#ab8a63', '#c5a577', '#dbc191', '#eedcae'),
    BAMBOO: R('#122630', '#1f3a30', '#33532f', '#4c6c34', '#6c883c', '#94a44e', '#c0c47a'),
    DRY: R('#24182a', '#3f2c28', '#5e4429', '#7e6232', '#9e8040', '#bca055', '#d8c47c'),
    INDIGO: R('#101030', '#1a1e46', '#25305c', '#324674', '#486290', '#6c88aa'),
    PAPER: R('#86604e', '#ac8260', '#d0a873', '#eac98e', '#f9e3ae', '#fff5d4'),
    WATER: R('#12183a', '#1d2c4e', '#2c4462', '#44667a', '#6c909a', '#b6cecc'),
    CREAM: R('#6a5a66', '#948484', '#bcae9c', '#ded2b6', '#f4ecd2'),
  };
  if (typeof module !== 'undefined') module.exports = PAL;
  else root.JP_PAL = PAL;
})(typeof globalThis !== 'undefined' ? globalThis : this);
