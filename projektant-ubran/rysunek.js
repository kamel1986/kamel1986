// Model projektu i rysunek bluzki. Wszystkie współrzędne są w centymetrach:
// x = 0 to środek przodu/tyłu, y = 0 to szew ramienia przy szyi.
'use strict';
const Rys = (() => {
  // ---------- słowniki ----------
  const ZMAT = ['kieszeń', 'kieszeń z klapką', 'falbanka', 'kokarda']; // szyte z materiału bluzki, więc dziedziczą wzór
  const LIMITY = { // klucz: [nazwa, min, max, krok, domyślnie]
    biust: ['Obwód bluzki w biuście', 72, 170, 1, 104],
    talia: ['Obwód bluzki w talii', 60, 170, 1, 94],
    dol: ['Obwód dołu', 60, 220, 1, 104],
    dlugosc: ['Długość całkowita', 34, 95, 1, 62],
    dekSzer: ['Szerokość dekoltu', 13, 34, 0.5, 18],
    dekPrzod: ['Głębokość dekoltu z przodu', 3, 32, 0.5, 11],
    dekTyl: ['Głębokość dekoltu z tyłu', 1.5, 36, 0.5, 2.5],
    rekDl: ['Długość rękawa', 0, 70, 1, 58],
    rekGora: ['Obwód rękawa w ramieniu', 26, 80, 1, 36],
    rekDol: ['Obwód rękawa na dole', 16, 100, 1, 26],
    bufka: ['Bufka (marszczenie główki)', 0, 7, 0.5, 0],
    guzIle: ['Liczba guzików', 1, 14, 1, 7],
    guzRozm: ['Średnica guzika', 0.8, 3.5, 0.1, 1.2],
  };
  const CIALO = {
    wzrost: ['Wzrost', 140, 200, 168], cBiust: ['Obwód biustu', 70, 150, 92], cTalia: ['Obwód talii', 54, 140, 74],
    cBiodra: ['Obwód bioder', 76, 160, 98], cRamiona: ['Szerokość ramion', 32, 50, 38], cPlecy: ['Długość pleców do talii', 34, 50, 41],
    cReka: ['Długość ręki', 50, 72, 60], cBiceps: ['Obwód ramienia', 20, 55, 28], cNadg: ['Obwód nadgarstka', 12, 26, 16], cGlowa: ['Obwód głowy', 50, 64, 57],
  };
  const OPCJE = {
    dekolt: ['Kształt dekoltu z przodu', ['okrągły', 'V', 'łódka', 'kwadratowy', 'serce']],
    dekoltT: ['Kształt dekoltu z tyłu', ['okrągły', 'V']],
    kolnierz: ['Kołnierz', ['brak', 'stójka', 'koszulowy', 'bebe', 'falbanka', 'kokarda']],
    zapiecie: ['Zapięcie', ['brak', 'guziki na całości', 'guziki do połowy', 'guziki z tyłu', 'zamek z tyłu', 'łezka z tyłu']],
    podwiniecie: ['Wykończenie dołu', ['proste', 'zaokrąglone', 'falbana', 'ściągacz']],
    mankiet: ['Wykończenie rękawa', ['podwinięcie', 'mankiet', 'gumka', 'falbanka']],
    wzor: ['Wzór', ['gładki', 'paski pionowe', 'paski poziome', 'kratka', 'kropki', 'kwiatki']],
    material: ['Materiał', ['bawełna', 'len', 'wiskoza', 'satyna', 'szyfon', 'dżins', 'dzianina']],
  };
  const MATERIALY = {
    'bawełna': 'Trzyma formę i łatwo się szyje. Dobra na pierwszy projekt.',
    'len': 'Przewiewny, sztywniejszy, mocno się gniecie. Zdekatyzuj przed krojeniem.',
    'wiskoza': 'Lejąca, ładnie układa się w marszczeniach. Kurczy się w praniu.',
    'satyna': 'Połysk i miękki spływ. Śliska, szycie zwykle droższe.',
    'szyfon': 'Przezroczysty i bardzo delikatny. Wymaga podszewki lub topu.',
    'dżins': 'Gruby i sztywny. Marszczenia wychodzą masywne.',
    'dzianina': 'Rozciąga się, więc zwykle nie potrzebuje zapięcia.',
  };
  // Dodatki: nazwa -> [domyślna szerokość cm, czy domyślnie lustrzane, rysunek(w, kolor, ciemny)]
  const n1 = v => Math.round(v * 100) / 100;
  const kreski = (w, h, ile, k) => Array.from({ length: ile }, (_, i) => {
    const x = -w / 2 + w * (i + .5) / ile, s = (i % 2 ? .75 : 1) * h, o = (x / w) * h * .5;
    return `<path d="M${n1(x)} 0q${n1(o * .2)} ${n1(s * .5)} ${n1(o)} ${n1(s)}" fill="none" stroke="${k}" stroke-width=".22" stroke-linecap="round"/>`;
  }).join('');
  const DODATKI = {
    'marszczenie': [10, false, (w, c, d) => `<path d="M${-w / 2} 0q${w / 4} .5 ${w / 2} 0t${w / 2} 0" fill="none" stroke="${d}" stroke-width=".35" stroke-dasharray=".7 .4"/>` + kreski(w, w * .5, Math.max(5, Math.round(w)), d) + `<g transform="scale(1 -1)">${kreski(w, w * .25, Math.max(4, Math.round(w * .7)), d)}</g>`],
    'zaszewka': [2.5, true, (w, c, d) => `<path d="M0 -6L${w / 2} 0L0 6L${-w / 2} 0Z" fill="${d}" fill-opacity=".18" stroke="${d}" stroke-width=".22"/>`],
    'zakładki': [6, true, (w, c, d) => Array.from({ length: 5 }, (_, i) => `<path d="M${n1(-w / 2 + i * w / 4)} -8V8" stroke="${d}" stroke-width=".25"/><path d="M${n1(-w / 2 + i * w / 4 + .35)} -8V8" stroke="${d}" stroke-width=".12" stroke-dasharray=".6 .4"/>`).join('')],
    'kieszeń': [11, false, (w, c, d) => `<path d="M${-w / 2} ${-w * .55}H${w / 2}V${w * .4}L0 ${w * .6}L${-w / 2} ${w * .4}Z" fill="${c}" stroke="${d}" stroke-width=".28"/><path d="M${-w / 2} ${-w * .55 + 2}H${w / 2}" stroke="${d}" stroke-width=".18" stroke-dasharray=".6 .4"/>`],
    'kieszeń z klapką': [12, true, (w, c, d) => `<path d="M${-w / 2} ${-w * .5}H${w / 2}V${w * .55}H${-w / 2}Z" fill="${c}" stroke="${d}" stroke-width=".28"/><path d="M${-w / 2 - .3} ${-w * .58}H${w / 2 + .3}V${-w * .28}L0 ${-w * .1}L${-w / 2 - .3} ${-w * .28}Z" fill="${c}" stroke="${d}" stroke-width=".28"/><circle cy="${-w * .24}" r=".55" fill="${d}"/>`],
    'falbanka': [20, false, (w, c, d) => { const k = Math.max(4, Math.round(w / 3)), s = w / k; let p = `M${-w / 2} -2H${w / 2}V2`; for (let i = 0; i < k; i++) p += `q${n1(-s / 2)} ${i % 2 ? .3 : 1.8} ${n1(-s)} 0`; return `<path d="${p}Z" fill="${c}" stroke="${d}" stroke-width=".28"/><g transform="translate(0 -2)">${kreski(w, 2.6, k * 2, d)}</g>`; }],
    'koronka': [20, false, (w, c, d) => { const k = Math.max(3, Math.round(w / 2.5)), s = w / k; let o = `<path d="M${-w / 2} -1.5H${w / 2}V.6H${-w / 2}Z" fill="${c}" stroke="${d}" stroke-width=".16"/>`; for (let i = 0; i < k; i++) { const x = n1(-w / 2 + s * (i + .5)); o += `<circle cx="${x}" cy=".7" r="${n1(s * .48)}" fill="${c}" stroke="${d}" stroke-width=".16"/><circle cx="${x}" cy=".8" r="${n1(s * .18)}" fill="none" stroke="${d}" stroke-width=".16"/><circle cx="${x}" cy="-.8" r=".25" fill="${d}"/>`; } return o; }],
    'kokarda': [9, false, (w, c, d) => { const a = w / 2; return `<path d="M0 0C${-a * .4} ${-a * .9} ${-a} ${-a * .7} ${-a} 0S${-a * .4} ${a * .7} 0 0C${a * .4} ${-a * .9} ${a} ${-a * .7} ${a} 0S${a * .4} ${a * .7} 0 0Z" fill="${c}" stroke="${d}" stroke-width=".25"/><path d="M-.3 .4L${-a * .7} ${a * 1.7}l${a * .4} -.3L.2 .6L${a * .5} ${a * 1.5}l${a * .35} -.5L.6 .3Z" fill="${c}" stroke="${d}" stroke-width=".25"/><rect x="${-a * .16}" y="${-a * .2}" width="${a * .32}" height="${a * .4}" rx=".5" fill="${c}" stroke="${d}" stroke-width=".25"/>`; }],
    'broszka': [4, false, (w, c, d) => { const r = w / 2; let o = ''; for (let i = 0; i < 8; i++) o += `<ellipse cy="${n1(-r * .62)}" rx="${n1(r * .24)}" ry="${n1(r * .38)}" transform="rotate(${i * 45})" fill="${c}" stroke="${d}" stroke-width=".14"/>`; return o + `<circle r="${n1(r * .34)}" fill="#ffd23f" stroke="${d}" stroke-width=".16"/>`; }],
    'haft kwiatowy': [9, false, (w, c, d) => { const u = w / 9, f = (x, y, r) => Array.from({ length: 5 }, (_, i) => `<ellipse cx="${x}" cy="${y - r * .6}" rx="${r * .36}" ry="${r * .55}" transform="rotate(${i * 72} ${x} ${y})" fill="${c}"/>`).join('') + `<circle cx="${x}" cy="${y}" r="${r * .28}" fill="#ffd23f"/>`; return `<g transform="scale(${n1(u)})"><path d="M-4 3C-1 3 1 1 4 -3M-1.5 2.6C-2 .5 -2.8 -.4 -3 -1.5" fill="none" stroke="#4c7a4a" stroke-width=".35"/><path d="M0 2q1.6 .8 2.2 -.6q-1.500 -.5 -2.2 .6Z" fill="#4c7a4a"/>${f(4, -3, 1.9)}${f(-3, -2, 1.5)}${f(-3.600, 3, 1.1)}</g>`; }],
    'guzik ozdobny': [2.5, false, (w, c, d) => guzik(0, 0, w / 2, c, d)],
    'suwak': [2, false, (w, c, d) => `<path d="M-.6 -8H.6V8H-.6Z" fill="${c}" stroke="${d}" stroke-width=".18"/><path d="M0 -8V8" stroke="${d}" stroke-width=".5" stroke-dasharray=".3 .3"/><path d="M-.5 -8.200h1v1.800l-.5 1.200l-.5 -1.200Z" fill="${d}"/>`],
    'rozcięcie': [2, true, (w, c, d) => `<path d="M0 -6L${w / 2} 6H${-w / 2}Z" fill="${d}" fill-opacity=".75"/>`],
  };
  function guzik(x, y, r, c, d) {
    return `<g transform="translate(${n1(x)} ${n1(y)})"><circle r="${n1(r)}" fill="${c}" stroke="${d}" stroke-width=".16"/><circle r="${n1(r * .68)}" fill="none" stroke="${d}" stroke-width=".08"/>` +
      [[-1, -1], [1, -1], [-1, 1], [1, 1]].map(p => `<circle cx="${n1(p[0] * r * .24)}" cy="${n1(p[1] * r * .24)}" r="${n1(r * .13)}" fill="${d}"/>`).join('') + '</g>';
  }

  // ---------- stan ----------
  const KOLORY = { kolor: '#d8567a', kolor2: '#fff4ea', guzKolor: '#fff4ea' };
  const domyslny = () => norm({});
  const clamp = (v, a, b, d) => { v = parseFloat(v); return Number.isFinite(v) ? Math.min(b, Math.max(a, v)) : d; };
  const hex = (v, d) => /^#[0-9a-f]{6}$/i.test(v) ? v.toLowerCase() : d;
  const txt = (v, max) => typeof v === 'string' ? v.slice(0, max) : '';
  let licznik = 0;
  const nid = () => 'e' + Date.now().toString(36) + (licznik++).toString(36);
  const idOk = v => typeof v === 'string' && /^[a-z0-9]{1,40}$/i.test(v) ? v : nid();
  const widok = v => ['front', 'tyl', 'foto'].includes(v) ? v : 'front';
  // Każdy stan (z pamięci, bazy lub od AI) przechodzi tędy, zanim trafi na ekran.
  function norm(o) {
    o = o && typeof o === 'object' ? o : {};
    const s = { nazwa: txt(o.nazwa, 60) || 'Moja bluzka', uwagi: txt(o.uwagi, 1500) };
    for (const k in LIMITY) s[k] = clamp(o[k], LIMITY[k][1], LIMITY[k][2], LIMITY[k][4]);
    for (const k in CIALO) s[k] = clamp(o[k], CIALO[k][1], CIALO[k][2], CIALO[k][3]);
    s.guzIle = Math.round(s.guzIle);
    for (const k in OPCJE) s[k] = OPCJE[k][1].includes(o[k]) ? o[k] : OPCJE[k][1][0];
    for (const k in KOLORY) s[k] = hex(o[k], KOLORY[k]);
    s.miaryWlasne = !!o.miaryWlasne;
    const lista = v => Array.isArray(v) ? v.slice(0, 60).filter(e => e && typeof e === 'object') : [];
    s.dodatki = lista(o.dodatki).filter(e => Object.hasOwn(DODATKI, e.t)).map(e => ({
      id: idOk(e.id), t: e.t, v: e.v === 'tyl' ? 'tyl' : 'front', x: clamp(e.x, -80, 80, 0), y: clamp(e.y, -12, 95, 25),
      w: clamp(e.w, 1, 60, DODATKI[e.t][0]), r: clamp(e.r, -180, 180, 0), m: !!e.m, c: hex(e.c, s.kolor), n: txt(e.n, 200) }));
    s.ciecia = lista(o.ciecia).map(e => ({ id: idOk(e.id), v: e.v === 'tyl' ? 'tyl' : 'front', m: !!e.m, b: !!e.b,
      p: (Array.isArray(e.p) ? e.p : []).slice(0, 200).filter(q => Array.isArray(q) && q.every(Number.isFinite) && q.length === 2) })).filter(e => e.p.length > 2);
    s.uwagiPkt = lista(o.uwagiPkt).map(e => ({ id: idOk(e.id), v: widok(e.v), x: clamp(e.x, -100, 200, 0), y: clamp(e.y, -20, 400, 20), n: txt(e.n, 300) }));
    s.niepewne = (Array.isArray(o.niepewne) ? o.niepewne : []).slice(0, 8).map(e => txt(e, 200)).filter(Boolean);
    return s;
  }

  // ---------- geometria ----------
  const T = 50 * Math.PI / 180, D = [Math.sin(T), Math.cos(T)], NN = [-Math.cos(T), Math.sin(T)];
  const line = (a, b) => [a, b, b];
  const rev = (p0, segs) => segs.map((s, i) => [s[1], s[0], i ? segs[i - 1][2] : p0]).reverse();
  const mir = segs => segs.map(s => s.map(p => [-p[0], p[1]]));
  const dstr = segs => segs.map(s => 'C' + s.map(p => n1(p[0]) + ' ' + n1(p[1])).join(' ')).join('');
  const M = p => `M${n1(p[0])} ${n1(p[1])}`;
  const bez = (a, s, t) => [0, 1].map(i => (1 - t) ** 3 * a[i] + 3 * (1 - t) ** 2 * t * s[0][i] + 3 * (1 - t) * t * t * s[1][i] + t ** 3 * s[2][i]);
  const dlug = (a, segs) => { let L = 0, p = a, st = a; for (const s of segs) { for (let i = 1; i <= 20; i++) { const q = bez(st, s, i / 20); L += Math.hypot(q[0] - p[0], q[1] - p[1]); p = q; } st = s[2]; } return L; };

  function szyja(typ, N, g) {
    const [w, y] = N;
    if (typ === 'V') return [[[w * .72, y + (g - y) * .22], [w * .2, g - (g - y) * .16], [0, g]]];
    if (typ === 'kwadratowy') return [line(N, [w * .94, g]), line([w * .94, g], [0, g])];
    if (typ === 'łódka') return [[[w * .72, y + (g - y) * .75], [w * .35, g], [0, g]]];
    if (typ === 'serce') return [line(N, [w * .92, Math.max(y + 1, g - 4)]), [[w * .88, g + 1.5], [w * .25, g + 2], [0, g - 1.5]]];
    return [[[w * .98, y + (g - y) * .62], [w * .55, g], [0, g]]];
  }

  function geo(s) {
    const sx = s.cRamiona / 2, nw = Math.min(s.dekSzer / 2, sx - 1.5), ny = Math.max(-.3, (nw - 7) * 4.5 / (sx - 7));
    const N = [nw, ny], S = [sx, 4.5], ay = Math.min(30, Math.max(17, 20.5 + (s.biust - 104) * .08)), len = s.dlugosc, wy = s.cPlecy;
    const U = [s.biust / 4, ay], zaok = s.podwiniecie === 'zaokrąglone', hy = zaok ? len - 7 : len - .8;
    const W = len > wy + 7 ? [s.talia / 4, wy] : null, H = [s.dol / 4, hy];
    const A = [line(N, S), [[sx - 2.2, 4.5 + (ay - 4.5) * .5], [sx - 1.5, ay - .5], U]];
    if (W) A.push([[U[0], ay + 6], [W[0], wy - 7], W], [[W[0], wy + (hy - wy) * .4], [H[0], hy - (hy - wy) * .35], H]);
    else A.push([[U[0], ay + (hy - ay) * .35], [H[0], hy - (hy - ay) * .35], H]);
    A.push(zaok ? [[H[0] - 3, len - .5], [H[0] * .6, len], [0, len]] : [[H[0] * .66, len], [H[0] * .33, len], [0, len]]);
    const gp = Math.max(s.dekPrzod, ny + 1), gt = Math.max(s.dekTyl, ny + .8);
    const Bp = szyja(s.dekolt, N, gp), Bt = szyja(s.dekoltT, N, gt);
    // rękaw: P(wzdłuż, w poprzek do środka)
    const P = (a, p) => [S[0] + D[0] * a + NN[0] * p, S[1] + D[1] * a + NN[1] * p];
    const au = (U[0] - S[0]) * D[0] + (U[1] - S[1]) * D[1], pu = (U[0] - S[0]) * NN[0] + (U[1] - S[1]) * NN[1];
    const L = s.rekDl, r = { jest: L >= 3 };
    if (r.jest) {
      const gw = s.rekGora / 2, dw = s.rekDol / 2, luz = dw - pu;
      const wew = luz > 0 ? pu + luz * .4 : Math.max(dw, pu * .55 + dw * .45), zew = wew - dw;
      const zbior = s.mankiet !== 'podwinięcie', mh = { 'mankiet': 5, 'gumka': 2, 'falbanka': 5 }[s.mankiet] || 0;
      const Le = Math.max(2, L - mh), bA = Math.min(au + 2, Le * .6), sk = Math.min(1, Le / (au + 4)), bP = Math.min(0, pu - gw) * sk - s.bufka * .25;
      const lw = Math.max(Le, Math.min(au + 1.5, Le + 8)), sr = (wew + zew) / 2;
      const cw = Math.min(dw, (L > 42 ? s.cNadg + 6 : L > 25 ? s.cNadg * .5 + s.cBiceps * .5 + 5 : s.cBiceps + 4) / 2);
      const B = P(bA, bP), k = (Le - bA) * .4;
      const g1 = [P(Math.min(2, bA * .3), -s.bufka * 1.3 - .4), P(bA * .5, bP - s.bufka * .5), B];
      let e1 = P(Le, zew), e2 = P(lw, wew), seg;
      if (zbior) {
        const z1 = P(Le - 2.2, zew), z2 = P(lw - 2.2, wew); e1 = P(Le, sr - cw / 2); e2 = P(lw, sr + cw / 2);
        seg = [g1, [P(bA + k, bP), P(Le - 2.2 - k, zew), z1], [P(Le - .4, zew), e1, e1], line(e1, e2), [e2, P(lw - .4, wew), z2]];
      } else seg = [g1, [P(bA + k, bP), P(Le - k, zew), e1], line(e1, e2)];
      const ost = seg[seg.length - 1][2];
      seg.push([P((lw + au) / 2, wew), P(au + (lw - au) * .3, pu), U], line(U, [U[0] - 1.5, ay + 2]), line([U[0] - 1.5, ay + 2], [sx - 6, ay + 2]), line([sx - 6, ay + 2], S));
      Object.assign(r, { seg, e1, e2, B, ost, zbior, mh, cw, sr, wew, zew, Le, lw, au, pu, bA, sk,
        m1: P(Le + mh, sr - cw / 2), m2: P(lw + mh, sr + cw / 2), k: P(L, zew), kw: P(lw, wew) });
    }
    return { N, S, U, W, H, A, Bp, Bt, gp, gt, sx, nw, ny, ay, len, wy, P, r };
  }
  const obwodDekoltu = s => { const g = geo(s); return 2 * (dlug(g.N, g.Bp) + dlug(g.N, g.Bt)); };
  const calyKorpus = (g, B) => { const st = g.N; return M(st) + dstr(g.A) + dstr(mir(rev(st, g.A))) + dstr(mir(B)) + dstr(rev(st, B)) + 'Z'; };

  // ---------- kolory i wzory ----------
  const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const mix = (h, z, t) => { const a = rgb(h), b = rgb(z); return '#' + a.map((v, i) => Math.round(v + (b[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
  const jasny = h => { const [r, g, b] = rgb(h); return (r * .3 + g * .59 + b * .11) / 255; };
  const ciemny = h => jasny(h) < .28 ? mix(h, '#ffffff', .5) : mix(h, '#1d0713', .62);
  function wzorDef(id, s, obrot) {
    const a = s.kolor, b = s.kolor2, w = { 'paski pionowe': 3, 'paski poziome': 3, 'kratka': 4, 'kropki': 3, 'kwiatki': 6 }[s.wzor] || 4;
    const kwiat = (x, y, r) => [0, 72, 144, 216, 288].map(o => `<circle cx="${x}" cy="${y - r}" r="${r * .62}" transform="rotate(${o} ${x} ${y})" fill="${b}"/>`).join('') + `<circle cx="${x}" cy="${y}" r="${r * .5}" fill="${mix(b, a, .55)}"/>`;
    const w1 = { 'paski pionowe': `<rect width="1.2" height="3" fill="${b}"/>`, 'paski poziome': `<rect width="3" height="1.2" fill="${b}"/>`,
      'kratka': `<path d="M0 0H1.500V4H0Z M0 0H4V1.500H0Z" fill="${b}" fill-opacity=".5"/>`,
      'kropki': `<circle cx=".75" cy=".75" r=".42" fill="${b}"/><circle cx="2.25" cy="2.25" r=".42" fill="${b}"/>`,
      'kwiatki': kwiat(1.6, 1.7, .75) + kwiat(4.5, 4.5, .55) }[s.wzor] || '';
    const f = { 'len': `<path d="M0 .7H4M0 2.300H4M.9 0V4M3.100 0V4" stroke="#000" stroke-opacity=".09" stroke-width=".12"/>`,
      'dżins': `<path d="M0 4L4 0M-1 1L1 -1M3 5L5 3M0 2L2 0M2 4L4 2" stroke="#fff" stroke-opacity=".2" stroke-width=".16"/>`,
      'dzianina': `<path d="M.5 0V4M1.500 0V4M2.500 0V4M3.500 0V4" stroke="#000" stroke-opacity=".08" stroke-width=".2"/>` }[s.material] || '';
    const tr = obrot ? ` patternTransform="rotate(-50)"` : '';
    return `<pattern id="${id}" width="${w}" height="${w}" patternUnits="userSpaceOnUse"${tr}><rect width="${w}" height="${w}" fill="${a}"/>${w1}</pattern>` +
      `<pattern id="${id}f" width="4" height="4" patternUnits="userSpaceOnUse"${tr}>${f}</pattern>`;
  }

  // ---------- rysunek ----------
  const esc = v => String(v).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  function ramka(s) {
    const g = geo(s); let x = Math.max(g.U[0], g.H[0], 24);
    if (g.r.jest) for (const p of [g.r.e1, g.r.e2, g.r.m1, g.r.B]) x = Math.max(x, p[0]);
    x += 4; return [-x, -13, 2 * x, Math.max(s.dlugosc + 5, 66) + 13];
  }
  function manekin(s) {
    const b = s.cBiust / 4 * .9, t = s.cTalia / 4 * .88, h = s.cBiodra / 4 * .92, sx = s.cRamiona / 2 - .8;
    const pol = [[[5, -6], [5.2, -2], [7, .3]], [[10, 2], [sx - 2, 3.4], [sx, 5]], [[sx + .6, 9], [b - 1, 15], [b, 23]], [[b - .3, 30], [t, 35], [t, s.cPlecy]], [[t, s.cPlecy + 7], [h, 52], [h, 61]], [[h * .6, 63], [h * .3, 63], [0, 63]]];
    const st = [5, -9], d = M(st) + dstr(pol) + dstr(mir(rev(st, pol))) + 'Z';
    return `<path d="M-1 62H1V90H-1Z" fill="#6b4a3a"/><path d="${d}" fill="#e6d3c1"/><path d="M0 -9C2.500 8 2.500 40 0 63" fill="none" stroke="#b79a82" stroke-width=".25"/><path d="M${-t} ${s.cPlecy}Q0 ${s.cPlecy + 2} ${t} ${s.cPlecy}" fill="none" stroke="#b79a82" stroke-width=".25"/><ellipse cy="-9" rx="5" ry="1.300" fill="#6b4a3a"/><circle cy="-11" r="1.200" fill="#6b4a3a"/>`;
  }
  function kolnierzRys(s, g, tyl, fill, d) {
    const [w, y] = g.N, B = tyl ? g.Bt : g.Bp, gl = B[B.length - 1][2][1], st = `fill="${fill}" stroke="${d}" stroke-width=".3" stroke-linejoin="round"`;
    const obie = p => `<path d="${p}" ${st}/><path d="${p}" transform="scale(-1 1)" ${st}/>`;
    const plus = B.map(z => z.map(p => [p[0] * .93, p[1] - 3.4]));
    const pas = obie(M(g.N) + dstr(B) + `L0 ${n1(gl - 3.4)}` + dstr(rev([w * .93, y - 3.4], plus)) + 'Z');
    if (s.kolnierz === 'stójka') return pas;
    if (s.kolnierz === 'kokarda') return pas + (tyl ? '' : `<g transform="translate(0 ${n1(gl - 1)})">${DODATKI.kokarda[2](15, s.kolor, d)}</g>`);
    if (s.kolnierz === 'koszulowy') {
      if (tyl) return `<path d="M${-w - 1.8} ${y + 1.8}C${-w} ${y - 4.5} ${w} ${y - 4.5} ${w + 1.8} ${y + 1.8}Q0 ${gl + 5} ${-w - 1.8} ${y + 1.8}Z" ${st}/>`;
      return obie(`M0 ${n1(gl)}C${n1(w * .5)} ${n1(gl - 1)} ${n1(w * .85)} ${n1(y + 1)} ${n1(w * .84)} ${n1(y - 3.6)}Q${n1(w + 1.5)} ${n1(y - 2.5)} ${n1(w + 2.2)} ${n1(y + 1.8)}L${n1(w * .78)} ${n1(gl + 6)}Z`);
    }
    if (s.kolnierz === 'bebe' || s.kolnierz === 'falbanka') {
      const sz = 6, out = B.map(z => z.map(p => [p[0] === 0 ? .4 : p[0] + sz * .8 * (p[0] / w), p[1] + sz * (tyl ? .7 : 1 - .75 * (p[0] / w) ** 2)]));
      const o0 = [w + sz * .8, y + 2.2], e = out[out.length - 1][2];
      const linie = s.kolnierz === 'falbanka' ? [.08, .24, .4, .56, .72, .88].map(t => { const a = bez(g.N, B[0], t), c = bez(o0, out[0], t), q = `<path d="M${n1(a[0])} ${n1(a[1])}L${n1(a[0] + (c[0] - a[0]) * .75)} ${n1(a[1] + (c[1] - a[1]) * .75)}" stroke="${d}" stroke-width=".2"/>`; return q + `<g transform="scale(-1 1)">${q}</g>`; }).join('') : '';
      return obie(M(g.N) + `L${n1(o0[0])} ${n1(o0[1])}` + dstr(out) + `Q0 ${n1(e[1] - 1)} 0 ${n1(gl)}` + dstr(rev(g.N, B)) + 'Z') + linie;
    }
    return '';
  }
  const poly = p => 'M' + p.map(q => n1(q[0]) + ' ' + n1(q[1])).join('L') + 'Z';

  function rysuj(s, o = {}) {
    const v = o.v || 'front', tyl = v === 'tyl', id = o.id || 'r', g = geo(s), r = g.r, B = tyl ? g.Bt : g.Bp, d = ciemny(s.kolor), gl = B[B.length - 1][2][1];
    const korpus = calyKorpus(g, B), alfa = s.material === 'szyfon' ? .72 : 1, u = o.u || .25;
    const cie = s.ciecia.filter(c => c.v === v || c.b), dziury = cie.map(c => poly(c.p) + (c.m ? poly(c.p.map(p => [-p[0], p[1]])) : '')).join('');
    const rekaw = r.jest ? M(g.S) + dstr(r.seg) + 'Z' : '';
    let out = `<defs>${wzorDef(id + 'k', s)}${wzorDef(id + 'r', s, true)}
      <linearGradient id="${id}c" gradientUnits="userSpaceOnUse" x1="${-Math.max(g.U[0], g.H[0])}" x2="${Math.max(g.U[0], g.H[0])}" y1="0" y2="0"><stop stop-color="#1d0713" stop-opacity=".3"/><stop offset=".24" stop-color="#fff" stop-opacity="${s.material === 'satyna' ? .42 : .1}"/><stop offset=".45" stop-color="#1d0713" stop-opacity=".04"/><stop offset=".72" stop-color="#fff" stop-opacity="${s.material === 'satyna' ? .3 : .05}"/><stop offset="1" stop-color="#1d0713" stop-opacity=".34"/></linearGradient>
      <clipPath id="${id}b"><path d="${korpus}"/></clipPath>
      <clipPath id="${id}s"><path d="${korpus}"/>${rekaw ? `<path d="${rekaw}"/><path d="${rekaw}" transform="scale(-1 1)"/>` : ''}</clipPath>
      <mask id="${id}m" maskUnits="userSpaceOnUse" x="-100" y="-30" width="200" height="160"><rect x="-100" y="-30" width="200" height="160" fill="#fff"/>${dziury ? `<path d="${dziury}" fill="#000"/>` : ''}</mask></defs>`;
    if (!o.bezManekina) out += manekin(s);
    out += `<g mask="url(#${id}m)" stroke-linejoin="round" stroke-linecap="round">`;
    const kontur = `stroke="${d}" stroke-width=".35"`;
    if (!tyl) out += `<path d="${M(g.N)}${dstr(g.Bt)}${dstr(mir(rev(g.N, g.Bt)))}${dstr(mir(g.Bp))}${dstr(rev(g.N, g.Bp))}Z" fill="${mix(s.kolor, '#1d0713', .42)}" fill-opacity="${alfa}" ${kontur}/>`;
    if (rekaw) {
      let w = `<path d="${rekaw}" fill="url(#${id}r)" fill-opacity="${alfa}" ${kontur}/><path d="${rekaw}" fill="url(#${id}rf)"/><path d="${rekaw}" fill="#1d0713" fill-opacity=".07"/>`;
      const ln = (a, b, q) => `<path d="${M(a)}L${n1(b[0])} ${n1(b[1])}" fill="none" stroke="${d}" stroke-width=".2"${q ? ' stroke-dasharray=".7 .45"' : ''}/>`;
      if (s.bufka > 0) for (let i = 0; i < 6; i++) { const t = i / 5, a = g.P(1 + t * 3, t * 9 - 1), b = g.P(4 + s.bufka + t * 4, t * 9.5 - s.bufka * (1 - t) - 1); w += ln(a, b); }
      if (r.zbior) {
        for (let i = 1; i < 8; i++) { const t = i / 8, a = [0, 1].map(j => r.e1[j] + (r.e2[j] - r.e1[j]) * t), pp = r.zew + (r.wew - r.zew) * t; w += ln(a, g.P(r.Le + (r.lw - r.Le) * t - 4 - (i % 2) * 2, pp)); }
        const f = s.mankiet === 'falbanka' ? 2.5 : 0, q1 = [r.m1[0] - NN[0] * f, r.m1[1] - NN[1] * f], q2 = [r.m2[0] + NN[0] * f, r.m2[1] + NN[1] * f];
        w += `<path d="${M(r.e1)}L${q1.map(n1).join(' ')}L${q2.map(n1).join(' ')}L${r.e2.map(n1).join(' ')}Z" fill="url(#${id}r)" ${kontur}/>`;
        if (f) for (let i = 1; i < 6; i++) w += ln([0, 1].map(j => r.e1[j] + (r.e2[j] - r.e1[j]) * i / 6), [0, 1].map(j => q1[j] + (q2[j] - q1[j]) * i / 6 - D[j]));
        if (s.mankiet === 'mankiet') w += guzik((r.e2[0] + r.m2[0]) / 2 - NN[0] * 1.6, (r.e2[1] + r.m2[1]) / 2 - NN[1] * 1.6, .6, s.guzKolor, ciemny(s.guzKolor));
      } else w += ln([r.e1[0] - D[0] * 1.5, r.e1[1] - D[1] * 1.5], [r.e2[0] - D[0] * 1.5, r.e2[1] - D[1] * 1.5], 1);
      out += w + `<g transform="scale(-1 1)">${w}</g>`;
    }
    out += `<path d="${korpus}" fill="url(#${id}k)" fill-opacity="${alfa}" ${kontur}/><path d="${korpus}" fill="url(#${id}kf)"/><path d="${korpus}" fill="url(#${id}c)"/>`;
    // detale korpusu
    let k = '', h = g.len, X = Math.max(g.H[0], g.U[0]) + 2;
    if (s.podwiniecie === 'falbana') { const f = 14; k += `<path d="M${-X} ${h - f - .5}Q0 ${h - f + 1} ${X} ${h - f - .5}" fill="none" stroke="${d}" stroke-width=".35"/><g transform="translate(0 ${h - f + .3})">${kreski(X * 2, 10, 26, d)}</g>`; }
    else if (s.podwiniecie === 'ściągacz') { k += `<path d="M${-X} ${h - 5}Q0 ${h - 4} ${X} ${h - 5}" fill="none" stroke="${d}" stroke-width=".35"/>`; for (let x = -X; x < X; x += 1.1) k += `<path d="M${n1(x)} ${h - 4.6}V${h}" stroke="${d}" stroke-width=".16"/>`; }
    else k += `<path d="${M([g.H[0], g.H[1] - 1.6])}C${g.A[g.A.length - 1].map(p => n1(p[0]) + ' ' + n1(p[1] - 1.6)).join(' ')}M${-g.H[0]} ${n1(g.H[1] - 1.6)}C${mir([g.A[g.A.length - 1]])[0].map(p => n1(p[0]) + ' ' + n1(p[1] - 1.6)).join(' ')}" fill="none" stroke="${d}" stroke-width=".18" stroke-dasharray=".7 .45"/>`;
    const gz = (od, doo) => { let q = `<path d="M-1.600 ${n1(od)}V${n1(doo)}M1.600 ${n1(od)}V${n1(doo)}" stroke="${d}" stroke-width=".22"/>`; const b = od + 1.8, e = doo - (doo === h ? 6 : 1.8), n = s.guzIle; for (let i = 0; i < n; i++) q += guzik(0, n > 1 ? b + (e - b) * i / (n - 1) : b, s.guzRozm / 2, s.guzKolor, ciemny(s.guzKolor)); return q; };
    if (!tyl && s.zapiecie === 'guziki na całości') k += gz(gl - 1, h);
    if (!tyl && s.zapiecie === 'guziki do połowy') { const e = Math.min(h - 8, gl + 20); k += gz(gl - 1, e) + `<path d="M-1.600 ${e}H1.600" stroke="${d}" stroke-width=".22"/>`; }
    if (tyl && s.zapiecie === 'guziki z tyłu') k += gz(gl, h);
    if (tyl && s.zapiecie === 'zamek z tyłu') k += `<path d="M0 ${gl}V${h - 12}" stroke="${d}" stroke-width=".6" stroke-dasharray=".35 .3"/><path d="M-.5 ${gl + .3}h1v1.700l-.5 1l-.5 -1Z" fill="${d}"/>`;
    if (tyl && s.zapiecie === 'łezka z tyłu') k += `<path d="M0 ${gl}C-1 ${gl + 4} -2.500 ${gl + 7} 0 ${gl + 9}C2.500 ${gl + 7} 1 ${gl + 4} 0 ${gl}Z" fill="#e6d3c1" stroke="${d}" stroke-width=".3"/>` + guzik(0, gl + .6, .6, s.guzKolor, ciemny(s.guzKolor));
    out += `<g clip-path="url(#${id}b)">${k}</g>` + kolnierzRys(s, g, tyl, `url(#${id}k)`, d) + '</g>';
    if (dziury) out += `<path d="${dziury}" clip-path="url(#${id}s)" fill="none" stroke="#c4002f" stroke-width=".4" stroke-dasharray="1.200 .7"/>`;
    // dodatki
    let nr = 0;
    s.dodatki.forEach((e, i) => {
      if (e.v !== v) return;
      const c = e.c, dd = ciemny(c), q = DODATKI[e.t][2](e.w, c === s.kolor && ZMAT.includes(e.t) ? `url(#${id}k)` : c, e.t === 'marszczenie' || e.t === 'zaszewka' || e.t === 'zakładki' ? d : dd), wyb = o.sel === e.id;
      out += `<g data-d="${e.id}" style="cursor:move"><g transform="translate(${n1(e.x)} ${n1(e.y)}) rotate(${n1(e.r)})">${q}<circle r="${n1(Math.max(1.6, e.w / 2))}" fill="transparent"/>${wyb ? `<circle r="${n1(Math.max(2, e.w / 2) + 1)}" fill="none" stroke="#1746d1" stroke-width="${n1(2 * u)}" stroke-dasharray="${n1(5 * u)} ${n1(4 * u)}"/>` : ''}</g>` +
        (e.m ? `<g transform="translate(${n1(-e.x)} ${n1(e.y)}) scale(-1 1) rotate(${n1(e.r)})">${q}</g>` : '') + '</g>';
      if (o.numery) out += znak(e.x, e.y + Math.min(e.w * .55, 9) + 2, 'D' + (i + 1), '#1746d1', o.numery);
    });
    if (o.wymiary) out += wymiary(s, g, tyl, o.wymiary);
    out += piny(s, v, u, o);
    return out;
  }
  function znak(x, y, t, k, h) { return `<g transform="translate(${n1(x)} ${n1(y)})"><rect x="${-h * .45 * t.length}" y="${-h * .75}" width="${h * .9 * t.length}" height="${h * 1.5}" rx="${h * .5}" fill="${k}"/><text y="${h * .38}" text-anchor="middle" font-family="Arial,Helvetica,sans-serif" font-weight="700" font-size="${h * 1.15}" fill="#fff">${t}</text></g>`; }
  function piny(s, v, u, o) {
    return s.uwagiPkt.map((p, i) => p.v !== v ? '' : `<g data-u="${p.id}" style="cursor:move" transform="translate(${n1(p.x)} ${n1(p.y)})"><path d="M0 0L${-6 * u} ${-12 * u}H${6 * u}Z" fill="#c4002f"/><circle cy="${-20 * u}" r="${12 * u}" fill="#c4002f" stroke="${o.sel === p.id ? '#ffd23f' : '#fff'}" stroke-width="${(o.sel === p.id ? 4 : 1.5) * u}"/><text y="${-15.5 * u}" text-anchor="middle" font-family="Arial,Helvetica,sans-serif" font-weight="700" font-size="${13 * u}" fill="#fff">${i + 1}</text></g>`).join('');
  }
  function wymiary(s, g, tyl, f) {
    const kr = (a, b, t, tu = .5) => { const x = a[0] + (b[0] - a[0]) * tu, y = a[1] + (b[1] - a[1]) * tu, dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l, nyy = dx / l; return `<path d="${M(a)}L${n1(b[0])} ${n1(b[1])}${[a, b].map(p => M([p[0] + nx, p[1] + nyy]) + `L${n1(p[0] - nx)} ${n1(p[1] - nyy)}`).join('')}" stroke="#fff" stroke-width=".9" fill="none"/><path d="${M(a)}L${n1(b[0])} ${n1(b[1])}${[a, b].map(p => M([p[0] + nx, p[1] + nyy]) + `L${n1(p[0] - nx)} ${n1(p[1] - nyy)}`).join('')}" stroke="#111" stroke-width=".3" fill="none"/>` + znak(x, y, t, '#111', f); };
    let q = '';
    if (tyl) q += kr([4, 0], [4, g.gt], 'G');
    else {
      q += kr([-g.nw, 0], [-g.nw, g.len], 'A', .72) + kr([-g.U[0], g.ay + 1.5], [g.U[0], g.ay + 1.5], 'B', .68) + kr([-g.H[0], g.H[1] - 3], [g.H[0], g.H[1] - 3], 'D', .68);
      if (g.W) q += kr([-g.W[0], g.wy], [g.W[0], g.wy], 'C', .68);
      q += kr([-g.nw, -3], [g.nw, -3], 'E') + kr([1.5, 0], [1.5, g.gp], 'F');
      if (g.r.jest) { const b = g.r.B, bi = [b[0] + NN[0] * s.rekGora / 2, b[1] + NN[1] * s.rekGora / 2]; q += kr([g.S[0] + 1, g.S[1] - 3], [g.r.k[0] - NN[0] * 3, g.r.k[1] - NN[1] * 3], 'H', .6); if (s.rekDl > 12) q += kr(b, bi, 'I') + kr(g.r.zbior ? g.P(g.r.Le - 2.5, g.r.zew) : g.r.e1, g.r.zbior ? g.P(g.r.lw - 2.5, g.r.wew) : g.r.e2, 'J'); }
    }
    return q;
  }

  // Uchwyty do ciągnięcia myszą lub palcem: pozycja + odwzorowanie punktu na parametry
  function uchwyty(s, v) {
    const g = geo(s), tyl = v === 'tyl', r = g.r, h = [];
    h.push({ k: 'dekolt', n: 'głębokość dekoltu', p: [0, tyl ? g.gt : g.gp], f: q => tyl ? { dekTyl: q[1] } : { dekPrzod: q[1] } });
    h.push({ k: 'szer', n: 'szerokość dekoltu', p: g.N, f: q => ({ dekSzer: q[0] * 2 }) });
    h.push({ k: 'biust', n: 'szerokość w biuście', p: g.U, f: q => ({ biust: q[0] * 4 }) });
    if (g.W) h.push({ k: 'talia', n: 'szerokość w talii', p: g.W, f: q => ({ talia: q[0] * 4 }) });
    h.push({ k: 'dol', n: 'szerokość dołu', p: g.H, f: q => ({ dol: q[0] * 4 }) });
    h.push({ k: 'dlugosc', n: 'długość', p: [0, g.len], f: q => ({ dlugosc: q[1] }) });
    const al = q => (q[0] - g.S[0]) * D[0] + (q[1] - g.S[1]) * D[1], pe = q => (q[0] - g.S[0]) * NN[0] + (q[1] - g.S[1]) * NN[1];
    if (r.jest) {
      const sr = g.P(s.rekDl, r.sr);
      h.push({ k: 'rekDl', n: 'długość rękawa', p: sr, f: q => ({ rekDl: al(q) }) });
      if (s.rekDl > 12) h.push({ k: 'rekGora', n: 'szerokość rękawa u góry', p: r.B, f: q => ({ rekGora: 2 * (g.r.pu - (pe(q) + s.bufka * .25) / g.r.sk) }) });
      if (s.rekDl > 6) h.push({ k: 'rekDol', n: 'szerokość rękawa na dole', p: r.zbior ? g.P(r.Le - 2.2, r.zew) : r.e1, f: q => { const z = pe(q); return { rekDol: 2 * (z < 0 ? g.r.pu - z / .6 : Math.max(8, g.r.pu - z / .55)) }; } });
    } else h.push({ k: 'rekDl', n: 'dodaj rękaw', p: g.S, f: q => ({ rekDl: al(q) }) });
    return h;
  }
  return { LIMITY, CIALO, OPCJE, MATERIALY, DODATKI, KOLORY, domyslny, norm, nid, geo, ramka, rysuj, piny, uchwyty, obwodDekoltu, ciemny, esc, n1 };
})();
if (typeof module !== 'undefined') module.exports = Rys;
