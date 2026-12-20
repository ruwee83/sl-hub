'use strict';
/* SL Hub: ශ්‍රී ලංකාවේ ලස්සන තැන් පසුබිම් (ස්තරගත කඩදාසි-කැපුම් විලාසයෙන් SVG ලෙස ඇඳ ඇත)
   - තේමාව (අඳුරු / ආලෝක) අනුව වර්ණ ස්වයංක්‍රීයව වෙනස් වේ.
   - ඔබේම පින්තූර (ඡායාරූප) එකතු කිරීමට පහත SL_PHOTOS ලැයිස්තුව භාවිත කරන්න. */

/* ඡායාරූප එකතු කිරීම: පින්තූරය `photos` folder එකට දමා මෙහි ලියන්න. උදා:
   { src: 'photos/sigiriya.jpg', si: 'සීගිරිය', en: 'Sigiriya' }
   (ඡායාරූප ඔබේම හෝ භාවිතයට අවසර ඇති ඒවා විය යුතුයි.) */
const SL_PHOTOS = [
];

(function () {
  const W = 1600, H = 900;
  const ROTATE_MS = 16000;
  let uid = 0;

  /* ---------- උපකාරක ---------- */
  function rnd(seed) { let s = seed; return () => (s = (s * 16807) % 2147483647) / 2147483647 }
  function pts(seed, base, amp, wl) {
    const r = rnd(seed), ph = [r() * 6, r() * 6, r() * 6], out = [];
    for (let x = 0; x <= W; x += 20) {
      const y = base - amp * (0.55 * Math.sin(x / wl + ph[0]) + 0.3 * Math.sin(x / (wl * 0.47) + ph[1]) + 0.15 * Math.sin(x / (wl * 0.21) + ph[2]));
      out.push([x, +y.toFixed(1)]);
    }
    return out;
  }
  const line = a => a.map((p, i) => (i ? 'L' : 'M') + p[0] + ',' + p[1]).join('');
  function ridge(seed, base, amp, wl, fill, extra) {
    return `<path d="${line(pts(seed, base, amp, wl))}L${W},${H}L0,${H}Z" fill="${fill}"${extra || ''}/>`;
  }
  function wave(y, amp, len, col, op, sw) {
    let d = ''; for (let x = 0; x <= W; x += 20) d += (x ? 'L' : 'M') + x + ',' + (y + amp * Math.sin(x / len)).toFixed(1);
    return `<path d="${d}" stroke="${col}" stroke-width="${sw || 3}" fill="none" opacity="${op}"/>`;
  }
  function palm(x, y, h, lean, col, sc) {
    sc = sc || 1; const cx = x + lean, cy = y - h;
    let s = `<path d="M${x},${y} Q${x + lean * 0.15},${y - h * 0.55} ${cx},${cy}" stroke="${col}" stroke-width="${12 * sc}" fill="none" stroke-linecap="round"/>`;
    [-165, -135, -105, -70, -35, -5, 25, 150].forEach(a => {
      s += `<path transform="translate(${cx},${cy}) rotate(${a}) scale(${sc})" d="M0,0 Q45,-34 120,8 Q55,-8 0,0Z" fill="${col}"/>`;
    });
    return s;
  }
  function tree(x, y, h, col, trunk) {
    return `<rect x="${x - 3}" y="${y - h * 0.4}" width="6" height="${h * 0.4}" fill="${trunk}"/><ellipse cx="${x}" cy="${y - h * 0.62}" rx="${h * 0.24}" ry="${h * 0.38}" fill="${col}"/>`;
  }
  function birds(p, list) {
    return list.map(b => `<path d="M${b[0]},${b[1]} q${b[2] / 2},${-b[2] / 2.4} ${b[2]},0 q${b[2] / 2},${-b[2] / 2.4} ${b[2]},0" stroke="${p.dark}" stroke-width="2.4" fill="none" opacity=".55" stroke-linecap="round"/>`).join('');
  }
  function base(p, id, sx, sy, sr, seed) {
    let s = `<defs><linearGradient id="g${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${p.sky[0]}"/><stop offset=".55" stop-color="${p.sky[1]}"/><stop offset="1" stop-color="${p.sky[2]}"/></linearGradient>` +
      `<radialGradient id="r${id}"><stop offset="0" stop-color="${p.sun}" stop-opacity=".85"/><stop offset="1" stop-color="${p.sun}" stop-opacity="0"/></radialGradient></defs>` +
      `<rect width="${W}" height="${H}" fill="url(#g${id})"/>`;
    if (p.stars) { const r = rnd(seed || 7); for (let i = 0; i < 70; i++) s += `<circle cx="${(r() * W).toFixed(0)}" cy="${(r() * H * 0.5).toFixed(0)}" r="${(0.8 + r() * 1.6).toFixed(1)}" fill="#fff" opacity="${(0.3 + r() * 0.6).toFixed(2)}"/>` }
    s += `<circle cx="${sx}" cy="${sy}" r="${sr * 3.4}" fill="url(#r${id})"/><circle cx="${sx}" cy="${sy}" r="${sr}" fill="${p.sun}"/>`;
    return s;
  }

  /* ---------- වර්ණ සමුදාය ---------- */
  const LIGHT = {
    warm: { sky: ['#fbe3c0', '#f6c69a', '#eaa58a'], sun: '#fff4d6', ridge: ['#e4c3a4', '#c9b08f', '#9fae8f', '#6f8b72'], stone: '#b99a7c', light: '#fff8ec', dark: '#46604f', acc: '#d9703c' },
    mist: { sky: ['#e6f0e4', '#cfe3d6', '#b6d3c6'], sun: '#fffbe6', ridge: ['#c3d9cb', '#9fc2ae', '#75a58d', '#4f866e'], stone: '#a99d8a', light: '#f8f6ee', dark: '#2f5f4d', acc: '#2f6bb0' },
    sea: { sky: ['#d6ecf2', '#f6e3c6', '#f4c9a0'], sun: '#fff6dc', ridge: ['#b9d6dc', '#8fc0c8', '#5fa3ae', '#3d8794'], stone: '#d9c7a8', light: '#fffaf0', dark: '#2d6f7a', acc: '#e0803a' },
    rose: { sky: ['#f2dcee', '#f7c9c1', '#f9d9a8'], sun: '#fff0d0', ridge: ['#d9b9cf', '#b99fb8', '#8f8aa8', '#66708f'], stone: '#a89aa0', light: '#fff6f0', dark: '#4c5a7a', acc: '#f2c14e' },
    green: { sky: ['#e3f1d6', '#cfe6b8', '#f4e6b0'], sun: '#fffbe0', ridge: ['#bcd9a4', '#8fc27c', '#5fa95f', '#3f8a4a'], stone: '#b8a88a', light: '#ffffff', dark: '#2a6a3c', acc: '#e0803a' },
    sunset: { sky: ['#fbd9a0', '#f7a77c', '#e4708a'], sun: '#fff0c4', ridge: ['#e9a58d', '#c9808a', '#8f6c88', '#5d5a7c'], stone: '#c9a38a', light: '#fff3e0', dark: '#3e4a6e', acc: '#fff0c4' },
    gold: { sky: ['#fcebb8', '#f8cf86', '#f0a96a'], sun: '#fffbe8', ridge: ['#e8c98f', '#d3ae78', '#a9a474', '#7c9a68'], stone: '#d9c19a', light: '#fffaf0', dark: '#4f6b4a', acc: '#c8553d' }
  };
  const DARK = {
    night: { sky: ['#07121f', '#0f2a3a', '#1c4a52'], sun: '#e9f1d8', ridge: ['#1c3d48', '#17323d', '#112630', '#0b1a22'], stone: '#3c5560', light: '#c9d8d6', dark: '#07131a', acc: '#f2c14e' },
    dusk: { sky: ['#0b1633', '#1d2a5c', '#3d3a74'], sun: '#f4e3b0', ridge: ['#2a3a6d', '#222f58', '#1a2546', '#121a33'], stone: '#4a5680', light: '#cfd8f0', dark: '#0a1226', acc: '#f2c14e' },
    navy: { sky: ['#07122b', '#12295a', '#2a4a78'], sun: '#f6e7bd', ridge: ['#1f3a66', '#192f55', '#122443', '#0c1a33'], stone: '#46618c', light: '#dfe8f7', dark: '#08122a', acc: '#f2c14e' },
    star: { sky: ['#050a1a', '#101a3d', '#2b2559'], sun: '#f3f0d8', ridge: ['#232a5a', '#1c2249', '#141a38', '#0d1229'], stone: '#4a4f7a', light: '#dde0f5', dark: '#080c1e', acc: '#ffd76a' },
    forest: { sky: ['#07160f', '#0f2e22', '#1d4a35'], sun: '#e8f0c8', ridge: ['#1d4634', '#173a2b', '#112d22', '#0b2018'], stone: '#4a5a48', light: '#d5e5d2', dark: '#071710', acc: '#f2c14e' },
    plum: { sky: ['#150b2b', '#3a1b52', '#8a3f62'], sun: '#ffd9a0', ridge: ['#4a2a63', '#3b2252', '#2d1a40', '#1f1230'], stone: '#6a4a78', light: '#f0d8e8', dark: '#150b24', acc: '#ffd9a0' },
    indigo: { sky: ['#0c1030', '#252a63', '#5a3d7a'], sun: '#fbe3a8', ridge: ['#2f3475', '#272b60', '#1d214a', '#141733'], stone: '#555c9a', light: '#e8eaff', dark: '#0b0d26', acc: '#ffd76a' }
  };
  Object.keys(DARK).forEach(k => { DARK[k].stars = true });

  /* ---------- භූ දර්ශන ---------- */
  const SCENES = [
    { si: 'සීගිරිය', en: 'Sigiriya', lp: 'warm', dp: 'night', draw(p, id) {
      let s = base(p, id, 1180, 250, 66, 11);
      s += ridge(11, 570, 70, 260, p.ridge[0]) + ridge(12, 630, 80, 200, p.ridge[1]);
      s += `<path d="M500,780 C560,650 640,570 700,480 C710,425 700,392 740,382 L880,382 C920,392 930,425 940,480 C1010,570 1080,650 1140,780Z" fill="${p.stone}"/>`;
      s += `<path d="M810,382 L880,382 C920,392 930,425 940,480 C1010,570 1080,650 1140,780 L810,780Z" fill="${p.dark}" opacity=".22"/>`;
      [[745, 374, 18], [775, 366, 22], [815, 370, 20], [850, 366, 22], [882, 374, 17]].forEach(c => { s += `<circle cx="${c[0]}" cy="${c[1]}" r="${c[2]}" fill="${p.ridge[3]}"/>` });
      s += `<path d="M720,560 L770,520 L830,560 L890,520" stroke="${p.light}" stroke-width="3" fill="none" opacity=".35"/>`;
      s += ridge(13, 740, 60, 150, p.ridge[2]) + `<ellipse cx="800" cy="730" rx="760" ry="34" fill="${p.light}" opacity=".16"/>` + ridge(14, 820, 40, 120, p.ridge[3]);
      s += birds(p, [[420, 200, 30], [470, 235, 24], [1330, 150, 26]]);
      return s;
    } },
    { si: 'නවකමාන් පාලම (ඇල්ල)', en: 'Nine Arches Bridge, Ella', lp: 'mist', dp: 'forest', draw(p, id) {
      let s = base(p, id, 360, 230, 58, 21);
      s += ridge(21, 520, 90, 300, p.ridge[0]) + ridge(22, 600, 90, 230, p.ridge[1]);
      s += `<path d="M0,900 L0,430 C150,440 280,462 345,482 L345,900Z" fill="${p.ridge[2]}"/><path d="M1600,900 L1600,430 C1450,440 1330,462 1235,482 L1235,900Z" fill="${p.ridge[2]}"/>`;
      let d = 'M340,470H1240V700H340Z'; for (let i = 0; i < 9; i++) { const x = 340 + i * 100; d += `M${x + 10},700V612A40,40 0 0 1 ${x + 90},612V700Z` }
      s += `<path d="${d}" fill="${p.stone}" fill-rule="evenodd"/><rect x="330" y="460" width="920" height="14" fill="${p.dark}" opacity=".25"/><rect x="340" y="456" width="900" height="5" fill="${p.light}" opacity=".5"/>`;
      s += `<rect x="760" y="424" width="210" height="34" rx="6" fill="${p.acc}"/><rect x="760" y="424" width="52" height="34" rx="6" fill="${p.dark}" opacity=".35"/>`;
      for (let i = 0; i < 4; i++) s += `<rect x="${826 + i * 36}" y="432" width="22" height="14" rx="3" fill="${p.light}" opacity=".85"/>`;
      s += `<path d="M960,440 Q1010,436 1060,432" stroke="${p.light}" stroke-width="10" opacity=".35" stroke-linecap="round" fill="none"/>`;
      s += ridge(23, 770, 55, 170, p.ridge[2]);
      [[140, 700, 160], [230, 730, 130], [1380, 690, 170], [1470, 720, 140], [1300, 740, 120]].forEach(t => { s += tree(t[0], t[1], t[2], p.ridge[3], p.dark) });
      s += ridge(24, 850, 30, 120, p.ridge[3]);
      s += birds(p, [[1100, 190, 28], [1150, 220, 22]]);
      return s;
    } },
    { si: 'ගාල්ල ප්‍රදීපාගාරය', en: 'Galle Fort Lighthouse', lp: 'sea', dp: 'navy', draw(p, id) {
      let s = base(p, id, 1240, 300, 62, 31);
      s += `<rect x="0" y="520" width="${W}" height="${H - 520}" fill="${p.ridge[0]}"/>`;
      s += wave(545, 4, 60, p.light, .35, 2) + wave(575, 5, 80, p.light, .3, 2) + wave(610, 6, 90, p.light, .25, 2);
      const lx = 760;
      s += `<path d="M${lx - 26},300 L${lx + 26},300 L${lx + 40},610 L${lx - 40},610Z" fill="${p.light}"/><path d="M${lx},300 L${lx + 26},300 L${lx + 40},610 L${lx},610Z" fill="${p.dark}" opacity=".14"/>`;
      s += `<rect x="${lx - 34}" y="292" width="68" height="10" fill="${p.stone}"/><rect x="${lx - 18}" y="252" width="36" height="40" fill="${p.light}"/><rect x="${lx - 10}" y="262" width="20" height="22" fill="${p.acc}" opacity=".85"/><path d="M${lx - 26},252 L${lx},222 L${lx + 26},252Z" fill="${p.stone}"/>`;
      s += `<rect x="${lx - 14}" y="420" width="10" height="22" fill="${p.dark}" opacity=".45"/><rect x="${lx + 6}" y="480" width="10" height="22" fill="${p.dark}" opacity=".45"/>`;
      if (p.stars) s += `<path d="M${lx},272 L${lx + 620},210 L${lx + 620},340Z" fill="${p.acc}" opacity=".16"/>`;
      s += `<rect x="300" y="596" width="1000" height="130" fill="${p.stone}"/><rect x="300" y="596" width="1000" height="10" fill="${p.light}" opacity=".35"/>`;
      for (let x = 300; x < 1290; x += 44) s += `<rect x="${x + 6}" y="578" width="26" height="20" fill="${p.stone}"/>`;
      s += `<path d="M300,726 L1300,726 L1340,760 L260,760Z" fill="${p.dark}" opacity=".3"/>`;
      s += ridge(32, 800, 14, 90, p.ridge[2]) + wave(790, 6, 70, p.light, .3, 2) + ridge(33, 860, 12, 70, p.ridge[3]);
      s += birds(p, [[400, 220, 30], [450, 250, 24], [1000, 170, 26]]);
      return s;
    } },
    { si: 'ශ්‍රී පාද කන්ද', en: "Adam's Peak (Sri Pada)", lp: 'rose', dp: 'star', draw(p, id) {
      let s = base(p, id, 1250, 220, 54, 41);
      s += ridge(41, 560, 90, 320, p.ridge[0]);
      s += `<path d="M300,830 C520,710 640,490 760,310 L800,300 C920,490 1060,710 1300,830Z" fill="${p.ridge[1]}"/><path d="M800,300 C920,490 1060,710 1300,830 L800,830Z" fill="${p.dark}" opacity=".24"/>`;
      s += `<rect x="768" y="288" width="34" height="18" fill="${p.light}"/><path d="M762,288 L785,262 L808,288Z" fill="${p.acc}"/>`;
      for (let i = 0; i < 24; i++) { const t = i / 23, x = 540 + 235 * t + 14 * Math.sin(i * 1.7), y = 770 - 440 * t; s += `<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="10" fill="${p.acc}" opacity=".22"/><circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="3.6" fill="${p.acc}"/>` }
      s += ridge(42, 720, 60, 230, p.ridge[2]) + `<ellipse cx="800" cy="720" rx="760" ry="38" fill="${p.light}" opacity=".2"/>` + ridge(43, 820, 40, 150, p.ridge[3]);
      s += birds(p, [[300, 240, 28], [350, 270, 22]]);
      return s;
    } },
    { si: 'නුවරඑළිය තේ වතු', en: 'Nuwara Eliya Tea Hills', lp: 'green', dp: 'forest', draw(p, id) {
      let s = base(p, id, 300, 240, 62, 51);
      s += ridge(51, 500, 60, 360, p.ridge[0]) + ridge(52, 570, 70, 300, p.ridge[1]);
      const terrace = (seed, b, amp, wl, fill, n) => {
        let t = ridge(seed, b, amp, wl, fill);
        for (let k = 1; k <= n; k++) t += `<path d="${line(pts(seed, b + k * 20, amp, wl))}" stroke="${p.light}" stroke-width="3" fill="none" opacity=".2"/>`;
        return t;
      };
      s += terrace(53, 640, 70, 280, p.ridge[2], 6);
      s += `<ellipse cx="800" cy="650" rx="760" ry="30" fill="${p.light}" opacity=".22"/>`;
      s += `<rect x="1120" y="582" width="70" height="44" fill="${p.light}"/><path d="M1110,584 L1155,552 L1200,584Z" fill="${p.acc}"/><rect x="1146" y="600" width="18" height="26" fill="${p.dark}" opacity=".5"/>`;
      [[300, 650, 150], [380, 662, 120], [1300, 660, 140], [1400, 676, 110]].forEach(t => { s += tree(t[0], t[1], t[2], p.ridge[3], p.dark) });
      s += terrace(54, 740, 60, 240, p.ridge[3], 7) + ridge(55, 850, 24, 110, p.dark, ' opacity=".55"');
      s += birds(p, [[900, 200, 26], [950, 228, 22]]);
      return s;
    } },
    { si: 'මිරිස්ස වෙරළ', en: 'Mirissa Beach', lp: 'sunset', dp: 'plum', draw(p, id) {
      let s = base(p, id, 800, 500, 88, 61);
      s += `<rect x="0" y="520" width="${W}" height="${H - 520}" fill="${p.ridge[1]}"/>`;
      for (let k = 0; k < 8; k++) s += `<rect x="${800 - (110 - k * 11)}" y="${548 + k * 26}" width="${(110 - k * 11) * 2}" height="6" rx="3" fill="${p.sun}" opacity=".5"/>`;
      s += wave(560, 4, 60, p.light, .3, 2) + wave(620, 5, 80, p.light, .26, 2) + wave(690, 6, 90, p.light, .22, 2);
      s += `<path d="M960,606 L1070,606 L1048,624 L984,624Z" fill="${p.dark}"/><path d="M1012,606 L1012,556" stroke="${p.dark}" stroke-width="3"/><path d="M1014,560 L1052,600 L1014,600Z" fill="${p.acc}" opacity=".9"/>`;
      s += `<path d="M0,900 L0,770 C400,700 900,740 1600,690 L1600,900Z" fill="${p.stone}"/><path d="M0,830 C500,780 1000,810 1600,770 L1600,900 L0,900Z" fill="${p.dark}" opacity=".12"/>`;
      s += palm(190, 800, 330, 70, p.dark, 1.15) + palm(1390, 760, 300, -60, p.dark, 1.05) + palm(1480, 790, 220, 40, p.dark, .8);
      s += birds(p, [[560, 230, 30], [610, 262, 24], [1180, 180, 28]]);
      return s;
    } },
    { si: 'රුවන්වැලිසෑය, අනුරාධපුරය', en: 'Ruwanwelisaya, Anuradhapura', lp: 'gold', dp: 'indigo', draw(p, id) {
      let s = base(p, id, 800, 330, 96, 71);
      s += ridge(61, 630, 40, 360, p.ridge[0]) + ridge(62, 690, 36, 240, p.ridge[1]);
      s += `<path d="M520,720 C520,440 1080,440 1080,720Z" fill="${p.light}"/><path d="M800,468 C1000,480 1080,580 1080,720 L800,720Z" fill="${p.dark}" opacity=".13"/>`;
      s += `<rect x="480" y="720" width="640" height="24" fill="${p.stone}"/><rect x="450" y="744" width="700" height="24" fill="${p.light}"/><rect x="420" y="768" width="760" height="26" fill="${p.stone}"/>`;
      s += `<rect x="770" y="438" width="60" height="34" fill="${p.light}"/><rect x="770" y="438" width="60" height="5" fill="${p.stone}"/><rect x="784" y="404" width="32" height="34" fill="${p.light}"/><path d="M800,320 L807,404 L793,404Z" fill="${p.acc}"/>`;
      for (let x = 440; x <= 1160; x += 40) s += `<circle cx="${x}" cy="756" r="4" fill="${p.acc}" opacity=".75"/>`;
      s += ridge(63, 830, 22, 140, p.ridge[3]);
      s += palm(150, 840, 330, 50, p.dark, 1.1) + palm(1450, 840, 300, -50, p.dark, 1) + palm(260, 850, 220, -30, p.dark, .8);
      s += birds(p, [[1000, 230, 28], [1050, 258, 22], [420, 210, 26]]);
      return s;
    } }
  ];

  const ALL = SCENES.concat(SL_PHOTOS.filter(x => x && x.src));
  if (!ALL.length) return;

  /* ---------- පෙන්වීම සහ මාරු වීම ---------- */
  const root = document.getElementById('bgScene');
  const cap = document.getElementById('bsCap');
  if (!root) return;
  const layers = [...root.querySelectorAll('.bs')];
  if (layers.length < 2) return;
  const isLight = () => document.documentElement.dataset.theme === 'light';
  const lang = () => (document.documentElement.lang === 'en' ? 'en' : 'si');
  const day = Math.floor(Date.now() / 86400000);
  let idx = day % ALL.length, cur = 0, timer = null;

  function paint(layer, sc) {
    layer.innerHTML = ''; layer.style.backgroundImage = ''; layer.classList.toggle('photo', !!sc.src);
    if (sc.src) { layer.style.backgroundImage = `url("${sc.src.replace(/"/g, '')}")`; return }
    const p = isLight() ? LIGHT[sc.lp] : DARK[sc.dp];
    layer.innerHTML = `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">${sc.draw(p, 's' + (uid++))}</svg>`;
  }
  function caption() {
    if (!cap) return;
    const sc = ALL[idx], en = lang() === 'en';
    cap.textContent = '📍 ' + (sc[lang()] || sc.si || sc.en);
    cap.setAttribute('aria-label', (en ? 'Change background scene. Now showing: ' : 'පසුබිම් දර්ශනය මාරු කරන්න. දැන්: ') + (sc[lang()] || sc.si || sc.en));
  }
  function show(i, instant) {
    idx = (i + ALL.length) % ALL.length;
    const next = layers[1 - cur];
    paint(next, ALL[idx]);
    if (instant) { layers[cur].classList.remove('on'); }
    next.classList.add('on');
    if (!instant) layers[cur].classList.remove('on');
    cur = 1 - cur;
    caption();
  }
  function repaintCurrent() { paint(layers[cur], ALL[idx]); caption() }
  function start() {
    stop();
    if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    timer = setInterval(() => { if (!document.hidden) show(idx + 1) }, ROTATE_MS);
  }
  function stop() { if (timer) { clearInterval(timer); timer = null } }

  show(idx, true);
  start();
  if (cap) cap.addEventListener('click', () => { show(idx + 1); start() });
  new MutationObserver(repaintCurrent).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'lang'] });
  window.SLScenes = { count: ALL.length, show, names: ALL.map(s => s.en) };
})();
