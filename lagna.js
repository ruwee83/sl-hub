'use strict';
/* ලග්න පලාපල (SL Hub)
   1) LG: ගණනය (චන්ද්‍ර / සූර්ය ස්ථාන, ලාහිරි අයනාංශය, ලග්නය, තිථිය, නැකත, රාහු කාලය)
   2) LAGNA_TXT: සිංහල / English පෙළ සහ පලාපල
   3) initLagna(): පිටුවේ කොටස පෙන්වීම
   app.js ට පෙර load වේ; $, t, esc, load, save, onLang, CITIES, lkNow, fmt12 භාවිත වන්නේ ඒවා කැඳවන විට පමණයි. */

const LG = (() => {
  const R = Math.PI / 180, nm = x => ((x % 360) + 360) % 360;
  const jd = ms => ms / 86400000 + 2440587.5;

  /* චන්ද්‍රයාගේ දේශාංශය: Meeus (Astronomical Algorithms, ch.47) ප්‍රධාන පද. නිරවද්‍යතාව ~0.02° */
  const MOON_T = [
    [0, 0, 1, 0, 6288774], [2, 0, -1, 0, 1274027], [2, 0, 0, 0, 658314], [0, 0, 2, 0, 213618], [0, 1, 0, 0, -185116],
    [0, 0, 0, 2, -114332], [2, 0, -2, 0, 58793], [2, -1, -1, 0, 57066], [2, 0, 1, 0, 53322], [2, -1, 0, 0, 45758],
    [0, 1, -1, 0, -40923], [1, 0, 0, 0, -34720], [0, 1, 1, 0, -30383], [2, 0, 0, -2, 15327], [0, 0, 1, 2, -12528],
    [0, 0, 1, -2, 10980], [4, 0, -1, 0, 10675], [0, 0, 3, 0, 10034], [4, 0, -2, 0, 8548], [2, 1, -1, 0, -7888],
    [2, 1, 0, 0, -6766], [1, 0, -1, 0, -5163], [1, 1, 0, 0, 4987], [2, -1, 1, 0, 4036], [2, 0, 2, 0, 3994],
    [4, 0, 0, 0, 3861], [2, 0, -3, 0, 3665], [0, 1, -2, 0, -2689], [2, 0, -1, 2, -2602], [2, -1, -2, 0, 2390],
    [1, 0, 1, 0, -2348], [2, -2, 0, 0, 2236], [0, 1, 2, 0, -2120], [0, 2, 0, 0, -2069], [2, -2, -1, 0, 2048],
    [2, 0, 1, -2, -1773], [2, 0, 0, 2, -1595], [4, -1, -1, 0, 1215], [0, 0, 2, 2, -1110], [3, 0, -1, 0, -892],
    [2, 1, 1, 0, -810], [4, -1, -2, 0, 759], [0, 2, -1, 0, -713], [2, 2, -1, 0, -700], [2, 1, -2, 0, 691],
    [2, -1, 0, -2, 596], [4, 0, 1, 0, 549], [0, 0, 4, 0, 537], [4, -1, 0, 0, 520], [1, 0, -2, 0, -487]
  ];
  function moonTrop(J) {
    const T = (J - 2451545) / 36525, T2 = T * T;
    const Lp = nm(218.3164477 + 481267.88123421 * T - 0.0015786 * T2);
    const D = nm(297.8501921 + 445267.1114034 * T - 0.0018819 * T2) * R;
    const M = nm(357.5291092 + 35999.0502909 * T - 0.0001536 * T2) * R;
    const Mp = nm(134.9633964 + 477198.8675055 * T + 0.0087414 * T2) * R;
    const F = nm(93.2720950 + 483202.0175233 * T - 0.0036539 * T2) * R;
    const E = 1 - 0.002516 * T - 0.0000074 * T2;
    let s = 0;
    for (const [d, m, mp, f, c] of MOON_T) {
      let k = c * Math.sin(d * D + m * M + mp * Mp + f * F);
      const am = Math.abs(m); if (am === 1) k *= E; else if (am === 2) k *= E * E;
      s += k;
    }
    const A1 = (119.75 + 131.849 * T) * R, A2 = (53.09 + 479264.290 * T) * R;
    s += 3958 * Math.sin(A1) + 1962 * Math.sin(Lp * R - F) + 318 * Math.sin(A2);
    const om = (125.04 - 1934.136 * T) * R;
    return nm(Lp + s / 1e6 - 0.00478 * Math.sin(om));
  }
  function sunTrop(J) {
    const T = (J - 2451545) / 36525;
    const L0 = 280.46646 + 36000.76983 * T, M = (357.52911 + 35999.05029 * T) * R;
    const C = (1.914602 - 0.004817 * T) * Math.sin(M) + 0.019993 * Math.sin(2 * M) + 0.000289 * Math.sin(3 * M);
    const om = (125.04 - 1934.136 * T) * R;
    return nm(L0 + C - 0.00569 - 0.00478 * Math.sin(om));
  }
  /* ලාහිරි (චිත්‍රපක්ෂ) අයනාංශය */
  const ayan = J => 23.85306 + 1.39688 * ((J - 2451545) / 36525);
  const moonSid = J => nm(moonTrop(J) - ayan(J));

  /* ලග්නය (ආරෝහණය): දේශීය තාරකා කාලය සහ අක්ෂාංශයෙන් */
  function ascSid(J, lat, lon) {
    const T = (J - 2451545) / 36525;
    const gmst = nm(280.46061837 + 360.98564736629 * (J - 2451545) + 0.000387933 * T * T);
    const th = nm(gmst + lon) * R, eps = (23.4392911 - 0.0130042 * T) * R, ph = lat * R;
    const asc = nm(Math.atan2(Math.cos(th), -(Math.sin(th) * Math.cos(eps) + Math.tan(ph) * Math.sin(eps))) / R);
    return nm(asc - ayan(J));
  }

  /* හිරු උදාව / බැසීම (ශ්‍රී ලංකා වේලාවෙන්, දශම පැය). y, mo (0-11), d */
  function sunTimes(y, mo, d, lat, lon) {
    const n = Math.round(jd(Date.UTC(y, mo, d, 12)) - 2451545);
    const Jn = n - lon / 360;
    const M = (357.5291 + 0.98560028 * Jn) * R;
    const C = 1.9148 * Math.sin(M) + 0.02 * Math.sin(2 * M) + 0.0003 * Math.sin(3 * M);
    const lam = (M / R + C + 180 + 102.9372) * R;
    const Jt = 2451545 + Jn + 0.0053 * Math.sin(M) - 0.0069 * Math.sin(2 * lam);
    const dec = Math.asin(Math.sin(lam) * Math.sin(23.4397 * R));
    const cosH = (Math.sin(-0.833 * R) - Math.sin(lat * R) * Math.sin(dec)) / (Math.cos(lat * R) * Math.cos(dec));
    if (cosH < -1 || cosH > 1) return null;
    const H = Math.acos(cosH) / R / 360;
    const loc = J => (((J - 2440587.5) * 86400000 + 330 * 60000) % 86400000 + 86400000) % 86400000 / 3600000;
    return { rise: loc(Jt - H), set: loc(Jt + H) };
  }
  /* රාහු / ගුලික / යම ගණ්ඩ කාල: දවල් කාලය කොටස් 8කට බෙදා, සතියේ දිනයට අදාල කොටස (ඉරිදා = 0) */
  const PART = { rahu: [8, 2, 7, 5, 6, 4, 3], gulika: [7, 6, 5, 4, 3, 2, 1], yama: [5, 4, 3, 2, 1, 7, 6] };
  function kalaya(kind, dow, rise, set) {
    const p = (set - rise) / 8, k = PART[kind][dow];
    return { from: rise + (k - 1) * p, to: rise + k * p };
  }

  /* තිථිය: සඳ සහ හිරු අතර කෝණය 12°ට එක් තිථියක් (1-30) */
  function elong(J) { return nm(moonTrop(J) - sunTrop(J)) }
  function tithiOf(J) { return Math.floor(elong(J) / 12) + 1 }

  function info(ms) {
    const J = jd(ms), sid = moonSid(J);
    const nk = sid / (360 / 27);
    return {
      rashi: Math.floor(sid / 30) % 12, deg: sid % 30,
      nak: Math.floor(nk) % 27, pada: Math.floor((nk % 1) * 4) + 1,
      tithi: tithiOf(J)
    };
  }
  /* ඊළඟ රාශි මාරුව (චන්ද්‍රයා): විනාඩි 1ක නිරවද්‍යතාවයෙන් */
  function nextSignChange(ms) {
    const s0 = Math.floor(moonSid(jd(ms)) / 30) % 12;
    let a = ms; const step = 15 * 60000;
    for (let i = 0; i < 480; i++) {
      const b = a + step;
      if (Math.floor(moonSid(jd(b)) / 30) % 12 !== s0) {
        let lo = a, hi = b;
        while (hi - lo > 30000) { const mid = (lo + hi) / 2; if (Math.floor(moonSid(jd(mid)) / 30) % 12 === s0) lo = mid; else hi = mid }
        return { at: Math.round(hi / 60000) * 60000, to: (s0 + 1) % 12 };
      }
      a = b;
    }
    return null;
  }
  /* ඊළඟ නැකත් මාරුව (චන්ද්‍රයා): විනාඩි 1ක නිරවද්‍යතාවයෙන් */
  function nextNakChange(ms) {
    const span = 360 / 27;
    const n0 = Math.floor(moonSid(jd(ms)) / span) % 27;
    let a = ms; const step = 15 * 60000;
    for (let i = 0; i < 240; i++) {
      const b = a + step;
      if (Math.floor(moonSid(jd(b)) / span) % 27 !== n0) {
        let lo = a, hi = b;
        while (hi - lo > 30000) { const mid = (lo + hi) / 2; if (Math.floor(moonSid(jd(mid)) / span) % 27 === n0) lo = mid; else hi = mid }
        return { at: Math.round(hi / 60000) * 60000, to: (n0 + 1) % 27 };
      }
      a = b;
    }
    return null;
  }
  /* ඊළඟ පසළොස්වක (180°) හෝ අමාවක (0°): පැයෙන් පැයට සොයා, විනාඩියට සිහින් කරයි */
  function nextPhase(ms, target) {
    const f = t => { const e = elong(jd(t)); return nm(e - target + 180) - 180 };
    let a = ms, fa = f(a);
    for (let i = 0; i < 24 * 32; i++) {
      const b = a + 3600000, fb = f(b);
      if (fa < 0 && fb >= 0 && fb - fa < 90) {
        let lo = a, hi = b;
        while (hi - lo > 30000) { const mid = (lo + hi) / 2; if (f(mid) < 0) lo = mid; else hi = mid }
        return Math.round(hi / 60000) * 60000;
      }
      a = b; fa = fb;
    }
    return null;
  }

  /* ශ්‍රී ලංකා වේලා කලාපය (ඉතිහාසය සහිත): Intl (tzdata) භාවිතා කරයි, නැතිනම් දන්නා නීති */
  function offsetMin(utcMs) {
    try {
      const f = new Intl.DateTimeFormat('en-US', { timeZone: 'Asia/Colombo', hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', second: 'numeric' });
      const p = {}; f.formatToParts(new Date(utcMs)).forEach(x => { p[x.type] = +x.value });
      const v = Math.round((Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second) - Math.floor(utcMs / 1000) * 1000) / 60000);
      if (isFinite(v)) return v;
    } catch (e) { }
    if (utcMs < Date.UTC(1996, 4, 24, 18, 30)) return 330;
    if (utcMs < Date.UTC(1996, 9, 25, 18, 0)) return 390;
    if (utcMs < Date.UTC(2006, 3, 14, 18, 0)) return 360;
    return 330;
  }
  function wallToUtc(y, mo, d, h, mi) {
    const w = Date.UTC(y, mo, d, h, mi); let u = w - 330 * 60000;
    for (let i = 0; i < 3; i++) u = w - offsetMin(u) * 60000;
    return u;
  }
  /* ජාතකය: ලග්නය (වේලාව දන්නා නම්), චන්ද්‍ර රාශිය, නැකත */
  function birth(y, mo, d, h, mi, lat, lon) {
    const hasTime = h != null;
    const ms = wallToUtc(y, mo, d, hasTime ? h : 12, hasTime ? mi : 0);
    const J = jd(ms), sid = moonSid(J), nk = sid / (360 / 27);
    const out = { moon: Math.floor(sid / 30) % 12, moonDeg: sid % 30, nak: Math.floor(nk) % 27, pada: Math.floor((nk % 1) * 4) + 1, lagna: null, ambiguous: null };
    if (hasTime) { const a = ascSid(J, lat, lon); out.lagna = Math.floor(a / 30) % 12; out.lagnaDeg = a % 30 }
    else {
      const s1 = Math.floor(moonSid(jd(wallToUtc(y, mo, d, 0, 0))) / 30) % 12;
      const s2 = Math.floor(moonSid(jd(wallToUtc(y, mo, d, 23, 59))) / 30) % 12;
      if (s1 !== s2) out.ambiguous = [s1, s2];
    }
    return out;
  }
  return { jd, moonSid, ascSid, sunTimes, kalaya, info, nextSignChange, nextNakChange, nextPhase, birth, tithiOf };
})();

/* රාශි පිළිබඳ ස්ථාවර දත්ත: ග්‍රහ අධිපති අනුව ශුභ අංකය සහ දිනය (ඉරිදා = 0) */
const LG_SIGNS = [
  { g: '♈︎', num: 9, day: 2 }, { g: '♉︎', num: 6, day: 5 }, { g: '♊︎', num: 5, day: 3 }, { g: '♋︎', num: 2, day: 1 },
  { g: '♌︎', num: 1, day: 0 }, { g: '♍︎', num: 5, day: 3 }, { g: '♎︎', num: 6, day: 5 }, { g: '♏︎', num: 9, day: 2 },
  { g: '♐︎', num: 3, day: 4 }, { g: '♑︎', num: 8, day: 6 }, { g: '♒︎', num: 8, day: 6 }, { g: '♓︎', num: 3, day: 4 }
];
/* චන්ද්‍රයා රාශියේ සිට ගණන් කළ භාවය (1-12) අනුව ලකුණු 1-5: සමස්ත, ධන/රැකියා, ආදරය/පවුල, සෞඛ්‍ය */
const LG_HOUSE = {
  1: [4, 3, 4, 4], 2: [2, 2, 3, 3], 3: [4, 4, 3, 4], 4: [2, 3, 2, 2], 5: [2, 2, 2, 3], 6: [4, 4, 3, 4],
  7: [4, 3, 5, 4], 8: [1, 1, 2, 1], 9: [2, 2, 3, 3], 10: [5, 5, 3, 4], 11: [5, 5, 4, 4], 12: [2, 1, 2, 2]
};

/* ---------- පෙන්වීම ---------- */
const K_SIGN = 'slhub_sign';
const LG_COLOMBO = [6.9271, 79.8612];
let lgSel = 0, lgNowMs = Date.now(), lgCustomDate = false, lgBirthRes = null;

function lgHM(dec) {
  let m = Math.round(dec * 60); const h = Math.floor(m / 60) % 24; m %= 60;
  const f = fmt12(h, m); return f.t + ' ' + f.ap;
}
function lgLocal(ms) { const x = new Date(ms + 330 * 60000); return { y: x.getUTCFullYear(), mo: x.getUTCMonth(), d: x.getUTCDate(), dow: x.getUTCDay(), h: x.getUTCHours(), mi: x.getUTCMinutes() } }
function lgIsSameDay(aMs, bMs) {
  const a = lgLocal(aMs), b = lgLocal(bMs);
  return a.y === b.y && a.mo === b.mo && a.d === b.d;
}
function lgStamp(ms) {
  const L = lgLocal(ms), ref = lgCustomDate ? lgNowMs : Date.now(), now = lgLocal(ref), f = fmt12(L.h, L.mi);
  const same = L.y === now.y && L.mo === now.mo && L.d === now.d;
  const day = same ? t('lgToday') : I18N[LANG].dowS[L.dow] + ' ' + L.d;
  return day + ' ' + f.t + ' ' + f.ap;
}
function lgDate(ms) { const L = lgLocal(ms); return I18N[LANG].months[L.mo] + ' ' + L.d }
function lgDots(n) { return `<span class="dots" role="img" aria-label="${esc(t('lgOutOf', n))}">${[1, 2, 3, 4, 5].map(i => `<i${i <= n ? ' class="on"' : ''}></i>`).join('')}</span>` }
function lgHouse(sign, moon) { return ((moon - sign + 12) % 12) + 1 }
function lgSignName(i) { return t('lgSigns')[i].n }
function lgTithiName(n) {
  if (n === 15) return t('lgFullT'); if (n === 30) return t('lgNewT');
  return (n < 15 ? t('lgPura') : t('lgAva')) + ' · ' + t('lgTithis')[(n - 1) % 15];
}
function lgNoon(offset) { const L = lgLocal(lgNowMs); return Date.UTC(L.y, L.mo, L.d + offset, 12, 0) - 330 * 60000 }

function lgCompatScore(a, b) {
  if (a === b) return 4;
  const signs = LAGNA_TXT.en.lgSigns;
  const ea = signs[a].el, eb = signs[b].el;
  const compatPair = (ea === 'Fire' && eb === 'Air') || (ea === 'Air' && eb === 'Fire') ||
                     (ea === 'Earth' && eb === 'Water') || (ea === 'Water' && eb === 'Earth');
  const dist = ((b - a + 12) % 12) + 1;
  if (dist === 6 || dist === 8 || dist === 12) return 2;
  if (ea === eb || compatPair) return 5;
  if (dist === 5 || dist === 9 || dist === 7) return 4;
  return 3;
}

function lgRenderToday() {
  const el = $('lgToday'); if (!el) return;
  const now = lgNowMs, L = lgLocal(now), inf = LG.info(now);
  const ch = LG.nextSignChange(now), nkCh = LG.nextNakChange(now);
  const st = LG.sunTimes(L.y, L.mo, L.d, LG_COLOMBO[0], LG_COLOMBO[1]) || { rise: 6, set: 18 };
  const kal = k => { const r = LG.kalaya(k, L.dow, st.rise, st.set); return lgHM(r.from) + ' – ' + lgHM(r.to) };
  const nf = LG.nextPhase(now, 180), nn = LG.nextPhase(now, 0);
  const dn = I18N[LANG];
  const dayLabel = lgCustomDate ? t('lgSelectedDay') : dn.dow[L.dow];
  const resetBtn = lgCustomDate
    ? ` <button type="button" class="btn ghost sm" id="lgResetDate">${esc(t('lgBackToday'))}</button>`
    : '';
  el.innerHTML =
    `<div class="lg-day"><b>${lgCustomDate ? esc(dayLabel) + ': ' : ''}${esc(dn.dow[L.dow])}, ${esc(lgDate(now))}</b>${resetBtn}` +
    `<span>${esc(t('lgSunrise'))} ${esc(lgHM(st.rise))} · ${esc(t('lgSunset'))} ${esc(lgHM(st.set))} <em>(${esc(t('lgColombo'))})</em></span></div>` +
    `<div class="lg-card"><div class="lg-k">${esc(t('lgMoon'))}</div><div class="lg-v">${LG_SIGNS[inf.rashi].g} ${esc(lgSignName(inf.rashi))}</div>` +
    (ch ? `<div class="lg-s">${esc(t('lgMoves', lgStamp(ch.at), lgSignName(ch.to)))}</div>` : '') + `</div>` +
    `<div class="lg-card"><div class="lg-k">${esc(t('lgNak'))}</div><div class="lg-v">${esc(t('lgNaks')[inf.nak])}</div>` +
    `<div class="lg-s">${esc(t('lgPada', inf.pada))}${nkCh ? ' · ' + esc(t('lgNakMoves', lgStamp(nkCh.at), t('lgNaks')[nkCh.to])) : ''}</div></div>` +
    `<div class="lg-card"><div class="lg-k">${esc(t('lgTithi'))}</div><div class="lg-v">${esc(lgTithiName(inf.tithi))}</div>` +
    `<div class="lg-s">${nf ? esc(t('lgNextFull')) + ': ' + esc(lgDate(nf)) + ' · ' : ''}${nn ? esc(t('lgNextNew')) + ': ' + esc(lgDate(nn)) : ''} (${esc(t('lgApprox'))})</div></div>` +
    `<div class="lg-card bad"><div class="lg-k">${esc(t('lgRahu'))}</div><div class="lg-v">${esc(kal('rahu'))}</div><div class="lg-s">${esc(t('lgAvoid'))}</div></div>` +
    `<div class="lg-card bad"><div class="lg-k">${esc(t('lgGul'))}</div><div class="lg-v">${esc(kal('gulika'))}</div></div>` +
    `<div class="lg-card bad"><div class="lg-k">${esc(t('lgYama'))}</div><div class="lg-v">${esc(kal('yama'))}</div></div>`;
  const rb = $('lgResetDate');
  if (rb) rb.addEventListener('click', lgResetToday);
}

function lgRenderSigns() {
  const inf = LG.info(lgNowMs), box = $('lgSigns'); if (!box) return;
  box.innerHTML = LG_SIGNS.map((s, i) => {
    const sc = LG_HOUSE[lgHouse(i, inf.rashi)][0];
    return `<button type="button" class="lg-sign${i === lgSel ? ' on' : ''}" data-i="${i}" aria-pressed="${i === lgSel}">` +
      `<span class="g" aria-hidden="true">${s.g}</span><span class="n">${esc(lgSignName(i))}</span>${lgDots(sc)}</button>`;
  }).join('');
}

function lgRenderDetail() {
  const el = $('lgDetail'); if (!el) return;
  const S = t('lgSigns')[lgSel], D = LG_SIGNS[lgSel], inf = LG.info(lgNowMs);
  const h = lgHouse(lgSel, inf.rashi), sc = LG_HOUSE[h], dn = I18N[LANG];
  const area = (k, v) => `<li><span>${esc(t(k))}</span>${lgDots(v)}</li>`;
  const week = [0, 1, 2, 3, 4, 5, 6].map(o => {
    const ms = lgNoon(o), L = lgLocal(ms), r = LG.info(ms).rashi, hh = lgHouse(lgSel, r), v = LG_HOUSE[hh][0];
    return `<li class="${v >= 4 ? 'good' : v <= 2 ? 'low' : ''}"><span class="w-d">${esc(o === 0 && !lgCustomDate ? t('lgToday') : dn.dowS[L.dow])}</span><span class="w-n">${L.d}</span>${lgDots(v)}` +
      `<span class="w-w">${hh === 8 ? '⚠ ' + esc(t('lgC8')) : '&nbsp;'}</span></li>`;
  }).join('');
  el.innerHTML =
    `<div class="lg-dh"><span class="lg-bigg" aria-hidden="true">${D.g}</span><div><h3>${esc(S.n)}</h3>` +
    `<p class="lg-moonh">${esc(t('lgMoonHouse', h))}${h === 8 ? ' · <b class="warn">' + esc(t('lgC8')) + '</b>' : ''}</p></div></div>` +
    `<h4 class="sub">${esc(t('lgReadH'))}</h4>` +
    `<p class="lg-read">${esc(lgReading(h))}</p>` +
    `<ul class="lg-areas">${area('lgAll', sc[0])}${area('lgWork', sc[1])}${area('lgLove', sc[2])}${area('lgHealth', sc[3])}</ul>` +
    `<h4 class="sub">${esc(t('lgWeek'))}</h4><ul class="lg-week">${week}</ul><p class="hint">${esc(t('lgWeekNote'))}</p>` +
    `<h4 class="sub">${esc(t('lgTrait'))}</h4><p class="lg-trait">${esc(S.trait)}</p>` +
    `<dl class="facts lg-facts"><div><dt>${esc(t('lgLord'))}</dt><dd>${esc(S.lord)}</dd></div><div><dt>${esc(t('lgElem'))}</dt><dd>${esc(S.el)}</dd></div>` +
    `<div><dt>${esc(t('lgCol'))}</dt><dd>${esc(S.col)}</dd></div><div><dt>${esc(t('lgNum'))}</dt><dd>${D.num}</dd></div>` +
    `<div><dt>${esc(t('lgLuckyDay'))}</dt><dd>${esc(dn.dow[D.day])}</dd></div></dl>`;

  const compatBox = $('lgCompat');
  if (compatBox) {
    const cs = lgCompatScore(lgSel, inf.rashi);
    compatBox.innerHTML = `<h4 class="sub">${esc(t('lgCompatH'))} (${esc(lgSignName(inf.rashi))})</h4>` +
      `<div>${lgDots(cs)}</div><p class="hint">${esc(t('lgCompatTip'))}</p>`;
  }
}

function lgReading(h) {
  const vs = [t('lgHouses')[h]].concat((LG_EXTRA[LANG] || LG_EXTRA.si)[h] || []);
  const L = lgLocal(lgNowMs), day = Math.floor(Date.UTC(L.y, L.mo, L.d) / 86400000);
  return vs[(day + lgSel * 5) % vs.length];
}

function lgSelect(i, scroll) {
  lgSel = i; save(K_SIGN, i); lgRenderSigns(); lgRenderDetail();
  if (scroll) { const d = $('lgDetail'); if (d && d.scrollIntoView) d.scrollIntoView({ behavior: 'smooth', block: 'nearest' }) }
}

function lgSetDate(isoStr) {
  if (!isoStr) { lgResetToday(); return }
  const [y, m, d] = isoStr.split('-').map(Number);
  if (!y || !m || !d) return;
  const candidate = Date.UTC(y, m - 1, d, 12, 0) - 330 * 60000;
  lgCustomDate = !lgIsSameDay(candidate, Date.now());
  lgNowMs = lgCustomDate ? candidate : Date.now();
  lgRenderToday(); lgRenderSigns(); lgRenderDetail();
}

function lgResetToday() {
  lgCustomDate = false;
  lgNowMs = Date.now();
  const dp = $('lgPickDate');
  if (dp) {
    const L = lgLocal(lgNowMs);
    dp.value = `${L.y}-${String(L.mo + 1).padStart(2, '0')}-${String(L.d).padStart(2, '0')}`;
  }
  lgRenderToday(); lgRenderSigns(); lgRenderDetail();
}

function lgCopyReading() {
  const S = t('lgSigns')[lgSel], inf = LG.info(lgNowMs), h = lgHouse(lgSel, inf.rashi);
  const text = `${S.n} — ${lgDate(lgNowMs)} (${t('lgReadH')})\n${lgReading(h)}`;
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).catch(() => {});
  }
  const st = $('lgCopyStatus');
  if (st) st.textContent = t('lgCopied');
}

function lgRenderResult() {
  const box = $('lgResult'); if (!box) return;
  const r = lgBirthRes; if (!r) { box.innerHTML = ''; return }
  const deg = d => t('lgDeg', Math.floor(d), String(Math.floor((d % 1) * 60)).padStart(2, '0'));
  const card = (k, name, sub, sign) =>
    `<div class="lg-card"><div class="lg-k">${esc(t(k))}</div><div class="lg-v">${sign != null ? LG_SIGNS[sign].g + ' ' : ''}${esc(name)}</div>` +
    (sub ? `<div class="lg-s">${esc(sub)}</div>` : '') +
    (sign != null ? `<button type="button" class="btn ghost sm" data-sign="${sign}">${esc(t('lgView'))}</button>` : '') + `</div>`;
  let h = '';
  if (r.lagna != null) h += card('lgLagna', lgSignName(r.lagna), deg(r.lagnaDeg), r.lagna);
  h += card('lgMoonSign', lgSignName(r.moon), r.ambiguous ? '' : deg(r.moonDeg), r.ambiguous ? null : r.moon);
  h += card('lgNakshatra', t('lgNaks')[r.nak], t('lgPada', r.pada), null);
  const notes = [];
  if (r.lagna == null) notes.push(t('lgNoTime'));
  if (r.ambiguous) notes.push(t('lgAmbig', lgSignName(r.ambiguous[0]), lgSignName(r.ambiguous[1])));
  if (r.lagna != null && (r.lagnaDeg < 1 || r.lagnaDeg > 29)) notes.push(t('lgEdge'));
  notes.push(t('lgBirthNote'));
  box.innerHTML = `<div class="lg-res">${h}</div>` + notes.map(n => `<p class="hint">${esc(n)}</p>`).join('');
}

function lgCalc(e) {
  e.preventDefault();
  const dv = $('lgBDate').value, tv = $('lgBTime').value, box = $('lgResult');
  if (!dv) { lgBirthRes = null; box.innerHTML = `<p class="hint warn">${esc(t('lgNeedDate'))}</p>`; return }
  const [y, m, d] = dv.split('-').map(Number);
  if (!y || y < 1900 || Date.UTC(y, m - 1, d) > Date.now() + 86400000) { lgBirthRes = null; box.innerHTML = `<p class="hint warn">${esc(t('lgBadDate'))}</p>`; return }
  let h = null, mi = 0; if (tv) { const p = tv.split(':').map(Number); h = p[0]; mi = p[1] || 0 }
  const c = CITIES[$('lgBPlace').value] || LG_COLOMBO;
  lgBirthRes = LG.birth(y, m - 1, d, h, mi, c[0], c[1]);
  lgRenderResult();
}

function lgFillPlaces() {
  const sel = $('lgBPlace'); if (!sel) return;
  const cur = sel.value || 'colombo';
  sel.innerHTML = CITY_ORDER.slice().sort((a, b) => a === 'colombo' ? -1 : b === 'colombo' ? 1 : 0)
    .map(k => `<option value="${k}">${esc(I18N[LANG].cities[k])}</option>`).join('');
  sel.value = cur;
}

function lgRenderAll() {
  if (!lgCustomDate) lgNowMs = Date.now();
  lgRenderToday(); lgRenderSigns(); lgRenderDetail(); lgFillPlaces(); lgRenderResult();
}

function lgTickIfLive() {
  if (lgCustomDate) return;
  lgNowMs = Date.now();
  lgRenderToday(); lgRenderSigns(); lgRenderDetail();
}

function initLagna() {
  if (!$('lagna')) return;
  const s = load(K_SIGN, 0); lgSel = Number.isInteger(s) && s >= 0 && s < 12 ? s : 0;
  const nowLoc = lgLocal(Date.now());
  const todayIso = `${nowLoc.y}-${String(nowLoc.mo + 1).padStart(2, '0')}-${String(nowLoc.d).padStart(2, '0')}`;
  const bd = $('lgBDate'); if (bd) bd.max = todayIso;
  const dp = $('lgPickDate');
  if (dp) {
    if (!dp.value) dp.value = todayIso;
    dp.addEventListener('change', e => lgSetDate(e.target.value));
  }
  const rd = $('lgResetDate');
  if (rd) rd.addEventListener('click', lgResetToday);
  $('lgSigns').addEventListener('click', e => { const b = e.target.closest('.lg-sign'); if (b) lgSelect(+b.dataset.i, true) });
  $('lgResult').addEventListener('click', e => { const b = e.target.closest('[data-sign]'); if (b) lgSelect(+b.dataset.sign, true) });
  $('lgForm').addEventListener('submit', lgCalc);
  const copyBtn = $('lgCopyBtn');
  if (copyBtn) copyBtn.addEventListener('click', lgCopyReading);
  onLang(lgRenderAll);
  lgRenderAll();
  setInterval(lgTickIfLive, 5 * 60000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) lgTickIfLive() });
}
