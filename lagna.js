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

/* එක් භාවයකට අමතර වාක්‍ය 2ක්: දිනය සහ රාශිය අනුව එකක් තෝරයි (පුනරාවර්තනය අඩු කිරීමට) */
const LG_EXTRA = {
  si: {
    1: ['ඔබේ රාශියේ සිටින චන්ද්‍රයා නිසා ආත්ම විශ්වාසය ඉහළ යයි. ආහාර සහ විවේකය සතුටක් ගෙන දේ. හැඟීම්වලට යටවී තීරණ නොගන්න.', 'ශරීරයට සැහැල්ලුවක් දැනෙන දවසක්. තමන්ගේම කටයුතු සඳහා කාලය වෙන් කරන්න. අනුන්ගේ කතාවලින් ඉක්මනින් රිදෙන්නට පුළුවන් නිසා ඉවසීමෙන් සිටින්න.'],
    2: ['අනපේක්ෂිත වියදමක් පැමිණිය හැක. මුදල් සම්බන්ධ වැදගත් තීරණ අද නොගෙන හෙට දක්වා තබන්න. නිවැසියන් සමඟ කතා කිරීමේදී මෘදු වන්න.', 'අත මුදල් හුවමාරුව පරෙස්සමෙන් කරන්න. නොසැලකිලිමත් වචන නිසා ඥාතීන් සමඟ අමනාපයක් ඇති විය හැක. නිහඬව කළ හැකි වැඩ අවසන් කරන්න.'],
    3: ['ධෛර්යය සහ උනන්දුව වැඩි දවසක්. අතපසු වූ වැඩ අවසන් කර ගැනීමට, ලිපි ලේඛන සහ සන්නිවේදන කටයුතු සඳහා සුදුසුයි.', 'මිතුරන් හෝ සහෝදරයන් හරහා ප්‍රයෝජනවත් අවස්ථාවක් ලැබිය හැක. අලුතෙන් දෙයක් ඉගෙන ගැනීමට හෝ කෙටි ගමනකට යෑමට හොඳ දවසක්.'],
    4: ['සිත අවුල් සහගත විය හැක. ගෘහ කටයුතු සහ මව පිළිබඳ කරුණු ගැන සැලකිලිමත් වන්න. වාහන ධාවනයේදී පරෙස්සම් වන්න.', 'ගෙදර දොරේ හෝ දේපළ සම්බන්ධයෙන් සුළු අවුලක් ඇති විය හැක. විවේකයට සහ සන්සුන් සංගීතයට කාලය යොමු කරන්න. ඉක්මන් ගනුදෙනු නොකරන්න.'],
    5: ['සිතේ කලබලයක් හෝ නොසන්සුන්කමක් දැනෙන්නට පුළුවන්. දරුවන්ගේ අධ්‍යාපන කටයුතු ගැන විමසිලිමත් වන්න. අවදානම් ගනුදෙනු හෝ සූදු වැනි දේ මඟ හරින්න.', 'බලාපොරොත්තු වූ ලෙස දේවල් නොගැළපෙන්නට පුළුවන්. අධෛර්යමත් නොවී සැලසුම් නැවත පරීක්ෂා කර බලන්න. ආහාර පාලනය කරගන්න.'],
    6: ['තරඟකාරී පරිසරයක දක්ෂතා පෙන්වීමට හැකි දවසක්. පැරණි ණය හෝ රෝග තත්ත්ව පිළිබඳ සැහැල්ලුවක් ලැබේ. ව්‍යායාම ආරම්භයට සුදුසුයි.', 'ඔබට විරුද්ධ අයගේ බලපෑම අඩු වේ. නිලධාරී හෝ නීතිමය කටයුතු තිබේ නම් ඉදිරියට ගෙන යාමට හොඳයි. සෞඛ්‍ය පරීක්ෂණයක් කර ගැනීමට සුදුසුයි.'],
    7: ['ජීවන සහකරු හෝ සහකාරිය සමඟ සුහදත්වය වැඩි වේ. හවුල් ව්‍යාපාර සහ නව ගනුදෙනුකරුවන් සමඟ සාකච්ඡා සාර්ථක වේ.', 'උත්සවයක දී හෝ සමාජ හමුවක දී ප්‍රයෝජනවත් පුද්ගලයෙකු හමුවිය හැක. විවාහ යෝජනා සහ ආදර සබඳතා සඳහා යහපත් දවසක්.'],
    8: ['චන්ද්‍රාෂ්ටම දිනයකි. අධික වෙහෙසක් හෝ අනපේක්ෂිත බාධාවක් තිබිය හැක. වැදගත් අත්සන් කිරීම්, ගමන් බිමන් සහ නව ආරම්භයන් මේ දවසට නොයොදන්න. ආහාර පාලනයෙන් සහ සන්සුන්ව සිටින්න.', 'චන්ද්‍රාෂ්ටම දිනයකි. කතාබහේදී ඉවසීමෙන් සිටින්න, වාද විවාද මඟ හරින්න. සාමාන්‍ය දෛනික කටයුතු පමණක් කර, විශාල තීරණ හෙට දවසට ඉඩ දෙන්න.'],
    9: ['දුර ගමන් හෝ උසස් අධ්‍යාපන කටයුතුවලදී ප්‍රමාදයන් ඇති විය හැක. ගුරුවරුන් හෝ වැඩිහිටියන්ගේ උපදෙස් පිළිගන්න. පින්කම්වලට යොමු වන්න.', 'බලාපොරොත්තු වූ සහයෝගය නොලැබී යා හැක. ඉවසීමෙන් සහ අධිෂ්ඨානයෙන් ඉදිරියට යන්න. නීතිමය කටයුතු පරෙස්සමෙන් කරන්න.'],
    10: ['රැකියාවේ ඉහළ ප්‍රතිඵල ලැබෙන දවසක්. දිගුකාලයක් අපේක්ෂා කළ ඉලක්කයක් ළං වේ. ව්‍යාපාරිකයන්ට නව ගනුදෙනු සඳහා සුදුසුයි.', 'ඔබේ දක්ෂතාවට පිළිගැනීමක් ලැබේ. වගකීම් වැඩි වුවත් එය හොඳින් ඉටු කර ගැනීමට හැකි වේ. වැදගත් රැස්වීම් අද තබාගන්න.'],
    11: ['ආදායම් මාර්ග වැඩි වීමට හෝ බලාපොරොත්තු වූ මුදලක් ලැබීමට ඉඩ ඇත. ඥාති මිතුරන්ගෙන් සහයෝගය ලැබේ. සුබ ආරම්භයන් සඳහා හොඳයි.', 'වාසනාවන්ත දවසක්. මිතුරු හමුවීමකින් හෝ වැඩ බිමෙන් සතුටුදායක පුවතක් ලැබේ. ඉගෙනීම සහ ආයෝජන සැලසුම් සඳහා ද සුදුසුයි.'],
    12: ['නොසිතූ වියදම් නිසා අත මුදල් අඩු විය හැක. විවේකය අඩු වීමෙන් වෙහෙසක් දැනේ. දහම් කටයුතු සහ ඥාති උපකාරවලට යොමු වන්න.', 'අනවශ්‍ය ගමන් බිමන් සහ වියදම් මඟ හරින්න. නින්ද අඩු වීම නිසා මානසික අසහනයක් ඇති විය හැක. සන්සුන් පරිසරයක කාලය ගත කරන්න.']
  },
  en: {
    1: ['With the Moon in your own sign, confidence is up. Food and rest bring comfort. Do not let moods drive your decisions.', 'You feel light in the body. Set aside time for your own tasks, and stay patient because small remarks may sting.'],
    2: ['An unexpected expense may turn up. Leave big money decisions until tomorrow and keep your tone gentle at home.', 'Handle cash carefully. Careless words could upset relatives, so finish the quiet tasks you can do alone.'],
    3: ['Courage and energy run high. Good for clearing pending tasks, paperwork and communication.', 'A useful opening may come through friends or siblings. A good day to learn something new or take a short trip.'],
    4: ['Your mind may feel unsettled. Look after household matters and take care when driving.', 'A small hassle at home or over property is possible. Make time for rest and calm music, and avoid rushed deals.'],
    5: ['Some restlessness is possible. Keep an eye on children’s studies and avoid risky deals or gambling.', 'Things may not go as hoped. Do not lose heart; re-check your plans and watch what you eat.'],
    6: ['A day to show your skill in a competitive setting. Old debts or health worries ease. Good for starting exercise.', 'The influence of those against you fades. Good for official or legal matters and for a health check-up.'],
    7: ['Closeness with your partner grows. Talks with business partners and new clients go well.', 'You may meet a useful person at a gathering. A good day for proposals and romantic ties.'],
    8: ['A Chandrashtama day. Expect fatigue or an unexpected snag. Avoid signing important papers, travelling or starting something new; eat light and stay calm.', 'A Chandrashtama day. Be patient in conversation and avoid arguments. Do routine work only and leave big decisions for tomorrow.'],
    9: ['Delays in long trips or higher studies are possible. Listen to teachers and elders, and turn to religious activity.', 'Expected support may not arrive. Carry on with patience and determination, and handle legal matters carefully.'],
    10: ['A strong day at work. A long-awaited target comes closer, and business owners may find good new deals.', 'Your skills get recognised. Responsibilities rise but you can handle them. Hold important meetings today.'],
    11: ['Income may rise or an expected payment may arrive. Relatives and friends help. Good for fresh starts.', 'A lucky day. Pleasant news may arrive from a friend or the workplace. Good for study and investment planning.'],
    12: ['Unplanned expenses may leave cash short, and less rest brings tiredness. Turn to religious activity and helping relatives.', 'Avoid unnecessary trips and spending. Poor sleep may cause unease, so spend time somewhere calm.']
  }
};

const LAGNA_TXT = {
  si: {
    nLagna: 'ලග්න පලාපල',
    lgH: 'ලග්න පලාපල',
    lgSub: 'චන්ද්‍ර ගෝචරය අනුව රාශි 12 හි පලාපල. රාහු කාලය, නැකත සහ තිථියත් සමඟ.',
    lgToday: 'අද', lgSelectedDay: 'තෝරාගත් දිනය', lgBackToday: 'අද දිනට', lgColombo: 'කොළඹ අනුව',
    lgMoon: 'චන්ද්‍ර රාශිය', lgNak: 'නැකත', lgTithi: 'තිථිය',
    lgNakMoves: '{0} සිට {1} නැකතට',
    lgRahu: 'රාහු කාලය', lgGul: 'ගුලික කාලය', lgYama: 'යම ගණ්ඩ කාලය', lgAvoid: 'වැදගත් වැඩ ආරම්භ කිරීම මඟ හරින්න',
    lgSunrise: 'හිරු උදාව', lgSunset: 'හිරු බැසීම',
    lgMoves: '{0} සිට {1} රාශියේ', lgPada: 'පාදය {0}',
    lgPura: 'පුර පක්ෂය', lgAva: 'අව පක්ෂය', lgFullT: 'පුර පසළොස්වක', lgNewT: 'අමාවක',
    lgNextFull: 'ඊළඟ පසළොස්වක', lgNextNew: 'ඊළඟ අමාවක', lgApprox: 'ආසන්න',
    lgPick: 'ඔබේ ලග්නය / රාශිය තෝරන්න',
    lgSignAria: 'රාශි 12',
    lgReadH: 'පලාපල', lgMoonHouse: 'චන්ද්‍රයා ඔබේ {0} වැනි රාශියේ',
    lgAll: 'සමස්ත', lgWork: 'ධනය · රැකියාව', lgLove: 'ආදරය · පවුල', lgHealth: 'සෞඛ්‍යය',
    lgLord: 'අධිපති ග්‍රහයා', lgElem: 'මූලද්‍රව්‍යය', lgCol: 'ශුභ වර්ණය', lgNum: 'ශුභ අංකය', lgLuckyDay: 'ශුභ දිනය',
    lgTrait: 'රාශියේ ස්වභාවය', lgWeek: 'ඉදිරි දින 7',
    lgWeekNote: 'සෑම දවසකම මධ්‍යාහ්නයේ චන්ද්‍ර ස්ථානය අනුව. ⚠ = චන්ද්‍රාෂ්ටම දිනය.',
    lgC8: 'චන්ද්‍රාෂ්ටම', lgOutOf: '5න් {0}',
    lgCompatH: 'චන්ද්‍ර රාශිය සමඟ ගැළපීම',
    lgCompatTip: 'මූලද්‍රව්‍ය සහ රාශි පිහිටීම මත පදනම් වූ සරල සැසඳීමකි.',
    lgCopied: 'පලාපලය පිටපත් කරන ලදී',
    lgFindH: 'ඔබේ ලග්නය සොයන්න',
    lgFindSub: 'උපන් දිනය, වේලාව සහ ස්ථානය අනුව ලග්නය, චන්ද්‍ර රාශිය සහ නැකත ගණනය කරයි.',
    lgDate: 'උපන් දිනය', lgTime: 'උපන් වේලාව (දන්නා නම්)', lgPlace: 'උපන් ස්ථානය', lgCalc: 'ගණනය කරන්න',
    lgLagna: 'ලග්නය', lgMoonSign: 'චන්ද්‍ර රාශිය', lgNakshatra: 'නැකත', lgView: 'පලාපල බලන්න',
    lgNeedDate: 'උපන් දිනය ඇතුළත් කරන්න', lgBadDate: 'වලංගු උපන් දිනයක් ඇතුළත් කරන්න',
    lgNoTime: 'උපන් වේලාව නැතිව ලග්නය ගණනය කළ නොහැක. චන්ද්‍ර රාශිය සහ නැකත ගණනය කළේ ඒ දවසේ දහවල් 12ට අනුවයි.',
    lgAmbig: 'ඒ දවසේ චන්ද්‍රයා රාශි දෙකක ගමන් කරන බැවින්, උපන් වේලාව නැතිව නිවැරදි චන්ද්‍ර රාශිය කිව නොහැක ({0} හෝ {1}).',
    lgEdge: 'ලග්නය රාශි සීමාවට ආසන්නයි. උපන් වේලාව විනාඩි කිහිපයකින් වෙනස් නම් ලග්නයත් වෙනස් විය හැක. ජ්‍යෝතිෂවේදියෙකු සමඟ තහවුරු කරගන්න.',
    lgBirthNote: 'ලාහිරි අයනාංශය සහ ශ්‍රී ලංකාවේ එකල පැවති වේලා කලාපය භාවිත කරයි. ලග්නය සෑම පැය 2කට පමණ වරක් වෙනස් වේ.',
    lgDeg: '{0}°{1}′', lgMore: 'වෙනත් අඩවිවල පලාපල (ඔවුන්ගේ අඩවියේම විවෘත වේ)',
    lgNote: 'මෙම පලාපල සාම්ප්‍රදායික චන්ද්‍ර ගෝචර ක්‍රමයට (රාශියට සාපේක්ෂව චන්ද්‍රයාගේ ස්ථානය) පරිගණකයෙන් ගණනය කළ සාමාන්‍ය මාර්ගෝපදේශයකි. ජාතක පත්‍රයක් බලා කරන පෞද්ගලික පලාපල නොවේ. විනෝදය සහ උනන්දුව සඳහා පමණයි. වැදගත් තීරණ සඳහා සුදුසුකම් ලත් ජ්‍යෝතිෂවේදියෙකුගෙන් විමසන්න. කාල ගණනය ආසන්න ය (විනාඩි කිහිපයක වෙනසක් තිබිය හැක). පෝය සහ නිල දින සඳහා ශ්‍රී ලංකා නිල දින දර්ශනය බලන්න.',
    lgSigns: [
      { n: 'මේෂ', lord: 'කුජ (අඟහරු)', el: 'ගිනි', col: 'රතු', trait: 'ධෛර්යවන්ත, ක්‍රියාශීලී, නායකත්වයට කැමතියි. ඉක්මන් තීරණ ගන්නා නමුත් ඉවසීම අඩුයි.' },
      { n: 'වෘෂභ', lord: 'සිකුරු', el: 'පොළොව', col: 'සුදු / ලා රෝස', trait: 'ස්ථාවර, ඉවසිලිවන්ත, සුවපහසුවට සහ සුන්දරත්වයට ආදරය කරයි. සමහර විට මුරණ්ඩුයි.' },
      { n: 'මිථුන', lord: 'බුධ', el: 'වාතය', col: 'කොළ', trait: 'කතාබහට දක්ෂ, කුතුහලයෙන් පිරි, ඉක්මනින් හැඩ ගැසෙයි. අස්ථිර බවක් පෙනෙන්නට පුළුවන්.' },
      { n: 'කටක', lord: 'චන්ද්‍ර', el: 'ජලය', col: 'සුදු', trait: 'සංවේදී, පවුලට ආදරයෙන්, රැකවරණය දෙන ස්වභාවයක්. හැඟීම් ඉක්මනින් නැඟේ.' },
      { n: 'සිංහ', lord: 'රවි', el: 'ගිනි', col: 'රන්වන් / තැඹිලි', trait: 'ආත්ම ගෞරවය ඉහළයි, නායකත්වය සහ ත්‍යාගශීලිත්වය ඇත. ප්‍රශංසාවට කැමතියි.' },
      { n: 'කන්‍යා', lord: 'බුධ', el: 'පොළොව', col: 'කොළ', trait: 'විශ්ලේෂණශීලී, පිළිවෙළයි, සේවා මනෝභාවයෙන් යුතුයි. අධික ලෙස විවේචනය කිරීමට පුළුවන්.' },
      { n: 'තුලා', lord: 'සිකුරු', el: 'වාතය', col: 'සුදු / ලා නිල්', trait: 'සමබරතාව, සාධාරණත්වය සහ සමාජශීලීත්වය ප්‍රිය කරයි. තීරණ ගැනීමට පමා විය හැක.' },
      { n: 'වෘශ්චික', lord: 'කුජ (අඟහරු)', el: 'ජලය', col: 'තද රතු', trait: 'තීව්‍ර, අධිෂ්ඨානශීලී, රහස්‍යශීලී. හැඟීම් ගැඹුරුයි.' },
      { n: 'ධනු', lord: 'ගුරු', el: 'ගිනි', col: 'කහ', trait: 'ශුභවාදී, නිදහස් චින්තනයක් ඇති, ගවේෂණයට කැමති. ඍජුව කතා කරයි.' },
      { n: 'මකර', lord: 'ශනි (සෙනසුරු)', el: 'පොළොව', col: 'නිල් / කළු', trait: 'විනයගරුක, වගකීම් දරන, දිගුකාලීන ඉලක්ක ඇත. සමහර විට වැඩිපුර බරපතලයි.' },
      { n: 'කුම්භ', lord: 'ශනි (සෙනසුරු)', el: 'වාතය', col: 'නිල්', trait: 'නව අදහස් ඇති, මානව හිතවාදී, ස්වාධීන. සමහර විට දුරස්ථ ලෙස පෙනේ.' },
      { n: 'මීන', lord: 'ගුරු', el: 'ජලය', col: 'කහ', trait: 'දයාවන්ත, නිර්මාණශීලී, අන්තර්ඥානශීලී. සිහින ලෝකයට ඇදී යා හැක.' }
    ],
    lgNaks: ['අස්විද', 'බෙරණ', 'කැති', 'රෙහෙණ', 'මුවසිරස', 'අද', 'පුනාවස', 'පුස', 'ආස්ලෙස', 'මා', 'පුරපල්', 'උතුරුපල්', 'හත', 'සිත', 'සා', 'විසා', 'අනුර', 'දෙට', 'මුල', 'පුරාසල', 'උතුරුසල', 'සුවණ', 'දෙනට', 'සියාවස', 'පුරපෑතා', 'උතුරුපෑතා', 'රේවතී'],
    lgTithis: ['පෑළවිය', 'දුතිය', 'තෘතීය', 'චතුර්ථී', 'පංචමී', 'ෂෂ්ඨී', 'සප්තමී', 'අෂ්ඨමී', 'නවමී', 'දශමී', 'ඒකාදශී', 'ද්වාදශී', 'ත්‍රයෝදශී', 'චතුර්දශී'],
    lgHouses: {
      1: 'චන්ද්‍රයා ඔබේ රාශියේම සිටී. ශරීර සුවය, ආහාර පහසුව සහ මානසික සැහැල්ලුව ලැබෙන දවසක්. හැඟීම් ඉක්මනින් නැඟිය හැකි නිසා සන්සුන්ව කටයුතු කරන්න.',
      2: 'වියදම් සැලසුම් කළාට වඩා වැඩි විය හැකි දවසක්. කථාවේදී සැලකිලිමත් වන්න, ගෘහ තුළ වාද විවාද මඟ හරින්න. ණයට දීම හෝ ගැනීම පසුවට තබන්න.',
      3: 'කැපවීමෙන් කළ වැඩවලට සාර්ථක ප්‍රතිඵල ලැබේ. සහෝදර සහෝදරියන්ගේ සහ මිතුරන්ගේ සහයෝගය ලැබේ. කෙටි ගමන් සහ නව සම්බන්ධතා සඳහා යහපත්.',
      4: 'මානසික අසහනයක් හෝ ගෘහ කටයුතු පිළිබඳ ආතතියක් ඇති විය හැක. වාහන සහ දේපළ කටයුතු සැලකිල්ලෙන් කරන්න. ඉක්මන් තීරණ නොගන්න.',
      5: 'වැඩවල සුළු බාධා හෝ කාංසාවක් දැනෙන්නට පුළුවන්. දරුවන්ගේ සහ අධ්‍යාපන කටයුතු ගැන අවධානය යොමු කරන්න. අනවශ්‍ය අවදානම් මඟ හරින්න.',
      6: 'විරුද්ධවාදීන්ට වඩා ඉදිරියෙන් සිටින දවසක්. සෞඛ්‍ය ගැටළු සහ ණය බර සමනය වේ. තරඟකාරී කටයුතු සහ සෞඛ්‍ය පුරුදු ආරම්භයට හොඳයි.',
      7: 'සහකරු සහකාරිය සහ හවුල් ව්‍යාපාර සම්බන්ධයෙන් සුබ ප්‍රතිඵල. සමාජ හමුවීම්, ගනුදෙනු සහ සබඳතා සඳහා හොඳ දවසක්.',
      8: 'චන්ද්‍රාෂ්ටම දිනයකි. කටයුතුවල බාධා, මානසික වෙහෙස සහ සුළු සෞඛ්‍ය ගැටළු ඇති විය හැක. විශාල ගනුදෙනු, දීර්ඝ ගමන් සහ අලුත් ආරම්භයන් මේ දවසට නොතබා සන්සුන් වැඩවලට යොමු වන්න.',
      9: 'ගමන්, අධ්‍යාපන හෝ ආගමික කටයුතුවල බාධා ඇති විය හැක. අධික බලාපොරොත්තු නොතබා ඉවසීමෙන් කටයුතු කරන්න.',
      10: 'රැකියා සහ ව්‍යාපාරික කටයුතුවල සාර්ථකත්වය. ඉහළ නිලධාරීන්ගේ අවධානය සහ ඉලක්ක ඉටුවීම. වැදගත් වැඩ අද කිරීමට සුදුසුයි.',
      11: 'ලාභ ලැබීම්, ආදායම් වර්ධනය සහ මිතුරන්ගේ අනුග්‍රහය. බලාපොරොත්තු ඉටුවන වඩාත්ම සුබ දවස්වලින් එකක්.',
      12: 'වියදම් සහ සුළු අහිමි වීම් වැඩි විය හැක. නින්ද අඩු වීම හෝ ගමන් අතරතුර අපහසුතා ඇති විය හැක. වියදම් පාලනය කරගන්න. පින්කම් වැනි සන්සුන් කටයුතු සුදුසුයි.'
    }
  },
  en: {
    nLagna: 'Horoscope',
    lgH: 'Daily Horoscope',
    lgSub: "Moon-transit reading for all 12 signs, with Rahu Kalaya, nakshatra and tithi.",
    lgToday: 'Today', lgSelectedDay: 'Selected date', lgBackToday: 'Back to today', lgColombo: 'for Colombo',
    lgMoon: 'Moon sign', lgNak: 'Nakshatra', lgTithi: 'Tithi',
    lgNakMoves: 'Moves to {1} at {0}',
    lgRahu: 'Rahu Kalaya', lgGul: 'Gulika Kalaya', lgYama: 'Yamaganda Kalaya', lgAvoid: 'Avoid starting important work',
    lgSunrise: 'Sunrise', lgSunset: 'Sunset',
    lgMoves: 'Moves to {1} at {0}', lgPada: 'Pada {0}',
    lgPura: 'Waxing', lgAva: 'Waning', lgFullT: 'Full moon', lgNewT: 'New moon',
    lgNextFull: 'Next full moon', lgNextNew: 'Next new moon', lgApprox: 'approx.',
    lgPick: 'Pick your lagna / sign',
    lgSignAria: 'The 12 signs',
    lgReadH: "Reading", lgMoonHouse: 'Moon is in your house {0}',
    lgAll: 'Overall', lgWork: 'Work · Money', lgLove: 'Love · Family', lgHealth: 'Health',
    lgLord: 'Ruling planet', lgElem: 'Element', lgCol: 'Lucky colour', lgNum: 'Lucky number', lgLuckyDay: 'Lucky day',
    lgTrait: 'About this sign', lgWeek: 'Next 7 days',
    lgWeekNote: "Based on the Moon's position at noon each day. ⚠ = Chandrashtama day.",
    lgC8: 'Chandrashtama', lgOutOf: '{0} out of 5',
    lgCompatH: "Harmony with Moon sign",
    lgCompatTip: 'Simple comparison based on element and sign house placement.',
    lgCopied: 'Reading copied',
    lgFindH: 'Find your lagna',
    lgFindSub: 'Enter your birth date, time and place to calculate your lagna (ascendant), Moon sign and nakshatra.',
    lgDate: 'Birth date', lgTime: 'Birth time (if known)', lgPlace: 'Birth place', lgCalc: 'Calculate',
    lgLagna: 'Lagna', lgMoonSign: 'Moon sign', lgNakshatra: 'Nakshatra', lgView: 'View reading',
    lgNeedDate: 'Enter your birth date', lgBadDate: 'Enter a valid birth date',
    lgNoTime: 'Lagna cannot be worked out without a birth time. Moon sign and nakshatra use 12:00 noon of that day.',
    lgAmbig: 'The Moon changes sign during that day, so the Moon sign cannot be known without a birth time ({0} or {1}).',
    lgEdge: 'Your lagna is close to a sign boundary. If your birth time is off by a few minutes it may change. Please confirm with an astrologer.',
    lgBirthNote: 'Uses the Lahiri ayanamsa and the Sri Lanka time zone in force on that date. The lagna changes roughly every 2 hours.',
    lgDeg: '{0}°{1}′', lgMore: 'Horoscopes on other sites (opens on their own site)',
    lgNote: "This is a general guide computed by computer using the traditional Moon-transit (Chandra gochara) method: where the Moon sits relative to your sign. It is not a personal reading from a birth chart. For entertainment and interest only; consult a qualified astrologer for important decisions. Timings are approximate (a few minutes either way). For Poya days and official dates, check the official Sri Lankan calendar.",
    lgSigns: [
      { n: 'Aries', lord: 'Mars', el: 'Fire', col: 'Red', trait: 'Bold, energetic and a natural leader. Quick to decide, short on patience.' },
      { n: 'Taurus', lord: 'Venus', el: 'Earth', col: 'White / pink', trait: 'Steady and patient, loves comfort and beauty. Can be stubborn.' },
      { n: 'Gemini', lord: 'Mercury', el: 'Air', col: 'Green', trait: 'Curious, talkative and quick to adapt. Can seem restless.' },
      { n: 'Cancer', lord: 'Moon', el: 'Water', col: 'White', trait: 'Sensitive, family-minded and protective. Feelings rise quickly.' },
      { n: 'Leo', lord: 'Sun', el: 'Fire', col: 'Gold / orange', trait: 'Proud, generous and a born leader. Enjoys recognition.' },
      { n: 'Virgo', lord: 'Mercury', el: 'Earth', col: 'Green', trait: 'Analytical, orderly and service-minded. Can be over-critical.' },
      { n: 'Libra', lord: 'Venus', el: 'Air', col: 'White / light blue', trait: 'Values balance, fairness and company. May take long to decide.' },
      { n: 'Scorpio', lord: 'Mars', el: 'Water', col: 'Deep red', trait: 'Intense, determined and private. Feels things deeply.' },
      { n: 'Sagittarius', lord: 'Jupiter', el: 'Fire', col: 'Yellow', trait: 'Optimistic, freedom-loving and eager to explore. Speaks plainly.' },
      { n: 'Capricorn', lord: 'Saturn', el: 'Earth', col: 'Blue / black', trait: 'Disciplined and responsible with long-term goals. Can be too serious.' },
      { n: 'Aquarius', lord: 'Saturn', el: 'Air', col: 'Blue', trait: 'Inventive, humane and independent. Can seem distant.' },
      { n: 'Pisces', lord: 'Jupiter', el: 'Water', col: 'Yellow', trait: 'Compassionate, creative and intuitive. Can drift into daydreams.' }
    ],
    lgNaks: ['Ashwini', 'Bharani', 'Krittika', 'Rohini', 'Mrigashira', 'Ardra', 'Punarvasu', 'Pushya', 'Ashlesha', 'Magha', 'Purva Phalguni', 'Uttara Phalguni', 'Hasta', 'Chitra', 'Swati', 'Vishakha', 'Anuradha', 'Jyeshtha', 'Mula', 'Purva Ashadha', 'Uttara Ashadha', 'Shravana', 'Dhanishta', 'Shatabhisha', 'Purva Bhadrapada', 'Uttara Bhadrapada', 'Revati'],
    lgTithis: ['Pratipada', 'Dvitiya', 'Tritiya', 'Chaturthi', 'Panchami', 'Shashthi', 'Saptami', 'Ashtami', 'Navami', 'Dashami', 'Ekadashi', 'Dvadashi', 'Trayodashi', 'Chaturdashi'],
    lgHouses: {
      1: 'The Moon is in your own sign. A comfortable day for food and rest with a lighter mood, but feelings run high, so stay calm.',
      2: 'Spending may run higher than planned. Watch your words, avoid arguments at home, and postpone lending or borrowing.',
      3: 'Effort pays off. Siblings and friends help, and short trips and new contacts go well.',
      4: 'Some mental unease or household stress is possible. Handle vehicle and property matters carefully and avoid hasty decisions.',
      5: 'Minor obstacles or worry may come up. Pay attention to children and studies, and avoid unnecessary risks.',
      6: 'You stay ahead of rivals. Health worries and pending debts ease. Good for competitive work and starting health routines.',
      7: 'Favourable for partners and joint ventures. A good day for social meetings, deals and relationships.',
      8: 'A Chandrashtama day (Moon in the 8th). Delays, fatigue and minor health niggles are possible. Keep big deals, long trips and fresh starts for another day and stick to calm tasks.',
      9: 'Delays are possible in travel, studies or religious plans. Keep expectations modest and be patient.',
      10: 'Success at work and in business. Superiors take notice and goals move forward. A good day for important tasks.',
      11: 'Gains, extra income and good support from friends. One of the best days for hopes to come true.',
      12: 'Expenses and small losses are likely, and sleep or travel may be disrupted. Control spending; quiet, charitable activities suit the day.'
    }
  }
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
    `<div class="lg-day"><b>${esc(dayLabel)}: ${esc(dn.dow[L.dow])}, ${esc(lgDate(now))}</b>${resetBtn}` +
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
