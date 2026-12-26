// Kontrola wykonalności, wymiary i karta A4 dla krawcowej.
'use strict';
const Karta = (() => {
  const R = typeof Rys !== 'undefined' ? Rys : require('./rysunek.js');
  const cm = v => String(Math.round(v * 10) / 10).replace('.', ',') + ' cm';
  const guzikowe = s => ['guziki na całości', 'guziki do połowy', 'guziki z tyłu', 'zamek z tyłu'].includes(s.zapiecie);

  // t: 'blad' = tak uszytej rzeczy nie da się założyć lub nosić, 'uwaga' = do rozmowy z krawcową
  function kontrola(s) {
    const w = [], b = t => w.push({ t: 'blad', x: t }), u = t => w.push({ t: 'uwaga', x: t });
    const roz = s.material === 'dzianina', szyja = R.obwodDekoltu(s), pelne = ['guziki na całości', 'guziki z tyłu'].includes(s.zapiecie);
    const luzB = s.biust - s.cBiust, luzT = s.talia - s.cTalia;
    if (!roz && s.zapiecie === 'brak' && szyja < s.cGlowa + 2) b(`Głowa nie przejdzie: otwór dekoltu ma około ${Math.round(szyja)} cm, a obwód głowy to ${s.cGlowa} cm. Dodaj zapięcie albo powiększ dekolt.`);
    if (roz && s.zapiecie === 'brak' && szyja < s.cGlowa * .8) u(`Dekolt ma tylko około ${Math.round(szyja)} cm. Nawet w dzianinie może być za ciasny na głowę.`);
    if (!roz && luzB < 4) b(`Za ciasno w biuście: zapas to ${cm(luzB)}. Nierozciągliwy materiał potrzebuje co najmniej 4-6 cm.`);
    if (roz && luzB < -.12 * s.cBiust) b('Za ciasno w biuście nawet jak na dzianinę.');
    if (s.dlugosc > s.cPlecy + 7) {
      if (!roz && luzT < 3) b(`Za ciasno w talii: zapas to ${cm(luzT)}. Potrzeba co najmniej 3-4 cm.`);
      else if (!roz && !pelne && s.talia < s.cBiust - 2) u('Talia bluzki jest węższa niż biust. Bez zapięcia na całej długości trudno ją będzie włożyć. Zaproponuj krawcowej zamek w szwie bocznym.');
    }
    if (!roz && s.dlugosc > s.cPlecy + 16 && s.dol < s.cBiodra + 3) b(`Dół (${cm(s.dol)}) nie zmieści się na biodrach (${cm(s.cBiodra)}). Poszerz dół, skróć bluzkę albo dodaj rozcięcia.`);
    if (s.rekDl >= 3) {
      if (!roz && s.rekGora - s.cBiceps < 4) b(`Rękaw za wąski w ramieniu: zapas to ${cm(s.rekGora - s.cBiceps)}, potrzeba co najmniej 4 cm.`);
      if (!roz && s.rekDl > 42 && s.mankiet === 'podwinięcie' && s.rekDol < s.cNadg + 6) b(`Dłoń może nie przejść przez rękaw o obwodzie ${cm(s.rekDol)}. Poszerz dół albo dodaj mankiet na guzik.`);
      if (s.rekDl > s.cReka + 3) u(`Rękaw (${cm(s.rekDl)}) jest dłuższy niż ręka (${cm(s.cReka)}). Upewnij się, że to celowe.`);
      if (s.bufka > 0) u(`Bufka: ustal, ile materiału dodać w główce rękawa. Na rysunku ma wysokość ${cm(s.bufka)}.`);
    }
    if (s.material === 'szyfon') u('Szyfon jest przezroczysty. Ustal podszewkę albo top pod spód.');
    if (s.material === 'dżins' && (s.bufka > 0 || s.podwiniecie === 'falbana' || s.dodatki.some(d => d.t === 'marszczenie'))) u('Marszczenia w dżinsie wychodzą grube i sztywne. Rozważ cieńszy denim.');
    if (['kratka', 'paski poziome', 'paski pionowe'].includes(s.wzor)) u('Wzór trzeba spasować na szwach. To więcej materiału i zwykle wyższa cena.');
    if (['stójka', 'koszulowy', 'kokarda'].includes(s.kolnierz) && s.dekPrzod > 15 && s.zapiecie === 'brak') u(`Kołnierz typu ${s.kolnierz} przy tak głębokim dekolcie może odstawać. Zapytaj o konstrukcję.`);
    if (s.ciecia.length) u('Krawędzie wycięć trzeba wykończyć. Ustal, czy lamówką, czy odszyciem.');
    if (!s.miaryWlasne) u('Wymiary ciała są przykładowe. Wpisz prawdziwe, zanim pokażesz kartę krawcowej.');
    return w;
  }

  function wymiary(s) {
    const o = [['A', 'Długość od szwu ramienia przy szyi', s.dlugosc], ['B', 'Biust, na płasko pod pachami', s.biust / 2, s.biust]];
    if (s.dlugosc > s.cPlecy + 7) o.push(['C', 'Talia, na płasko', s.talia / 2, s.talia]);
    o.push(['D', 'Dół, na płasko', s.dol / 2, s.dol], ['E', 'Szerokość dekoltu', R.geo(s).nw * 2], ['F', 'Głębokość dekoltu, przód', R.geo(s).gp], ['G', 'Głębokość dekoltu, tył', R.geo(s).gt]);
    if (s.rekDl >= 3) o.push(['H', 'Długość rękawa od szwu ramienia', s.rekDl]);
    if (s.rekDl > 12) o.push(['I', 'Rękaw w ramieniu, na płasko', s.rekGora / 2, s.rekGora], ['J', s.mankiet === 'podwinięcie' ? 'Rękaw na dole, na płasko' : 'Rękaw przed zebraniem, na płasko', s.rekDol / 2, s.rekDol]);
    return o;
  }
  // Zgrubny szacunek przy belce 140 cm. Zawsze do potwierdzenia.
  function material(s) {
    let d = Math.max(s.biust, s.dol) + 14 <= 140 ? s.dlugosc + 8 : 2 * (s.dlugosc + 8);
    if (s.rekDl >= 3) d += (Math.max(s.rekGora, s.rekDol) + 6) * 2 <= 140 ? s.rekDl + 10 : 2 * (s.rekDl + 10);
    if (s.kolnierz !== 'brak') d += 12;
    if (s.podwiniecie === 'falbana') d += 25;
    if (s.material === 'len' || s.material === 'wiskoza' || s.material === 'bawełna') d *= 1.05;
    if (['kratka', 'paski poziome'].includes(s.wzor)) d *= 1.15;
    return (Math.ceil(d / 10) / 10).toFixed(1).replace('.', ',');
  }
  function konstrukcja(s) {
    const l = [`Dekolt z przodu: ${s.dekolt}. Dekolt z tyłu: ${s.dekoltT}.`, `Kołnierz: ${s.kolnierz}.`,
      `Zapięcie: ${s.zapiecie}${s.zapiecie.includes('guzik') ? `, ${s.guzIle} szt., średnica ${cm(s.guzRozm)}` : ''}.`,
      s.rekDl < 3 ? 'Bez rękawów.' : `Rękaw: ${cm(s.rekDl)}, wykończenie: ${s.mankiet}${s.bufka ? `, bufka ${cm(s.bufka)}` : ''}.`,
      `Dół: ${{ 'proste': 'prosty, podwinięty', 'zaokrąglone': 'zaokrąglony jak w koszuli, boki o 7 cm krótsze', 'falbana': 'falbana 14 cm, wliczona w długość', 'ściągacz': 'ściągacz 5 cm, wliczony w długość' }[s.podwiniecie]}.`];
    return l;
  }
  const strona = (x, v) => Math.abs(x) < .8 ? 'na środku' : `${cm(Math.abs(x))} w ${x > 0 ? 'prawo' : 'lewo'} od środka`;
  const dodatek = (s, e, i) => [`D${i + 1}`, `${e.t}, szer. ${cm(e.w)}, ${e.v === 'tyl' ? 'tył' : 'przód'}: ${strona(e.x)}, ${cm(e.y)} poniżej szwu ramienia przy szyi${e.m ? ', symetrycznie po obu stronach' : ''}${Math.abs(e.r) > 2 ? `, obrót ${Math.round(e.r)}°` : ''}.${e.n ? ' ' + e.n : ''}`];
  function ciecie(s, c, i) {
    const xs = c.p.map(p => p[0]), ys = c.p.map(p => p[1]), a = Math.min(...xs), b = Math.max(...xs), g = Math.min(...ys), h = Math.max(...ys);
    return `Wycięcie ${i + 1} (${c.b ? 'przód i tył' : c.v === 'tyl' ? 'tył' : 'przód'}${c.m ? ', symetrycznie' : ''}): około ${cm(b - a)} x ${cm(h - g)}, środek ${strona((a + b) / 2)}, ${cm((g + h) / 2)} poniżej szwu ramienia przy szyi.`;
  }

  // ---------- skład A4 (jednostki: mm) ----------
  let ctx;
  const szer = (t, f, b) => { if (typeof document === 'undefined') return t.length * f * .5; ctx = ctx || document.createElement('canvas').getContext('2d'); ctx.font = `${b ? 700 : 400} 100px Arial, Helvetica, sans-serif`; return ctx.measureText(t).width * f / 100; };
  function lam(t, w, f, b) {
    const o = [];
    for (const ak of String(t).split('\n')) {
      let l = '';
      for (let sl of ak.split(/\s+/)) {
        while (szer(sl, f, b) > w) { let n = sl.length; while (n > 1 && szer(sl.slice(0, n), f, b) > w) n--; if (l) { o.push(l); l = ''; } o.push(sl.slice(0, n)); sl = sl.slice(n); }
        const p = l ? l + ' ' + sl : sl; if (szer(p, f, b) > w && l) { o.push(l); l = sl; } else l = p;
      }
      o.push(l);
    }
    return o;
  }
  const tekst = (x, y, t, f, o = {}) => `<text x="${x}" y="${R.n1(y)}" font-size="${f}" font-family="Arial, Helvetica, sans-serif"${o.b ? ' font-weight="700"' : ''} fill="${o.k || '#22101a'}"${o.a ? ` text-anchor="${o.a}"` : ''}>${R.esc(t)}</text>`;
  function strony(s, foto) {
    const ps = [], L = 12, W = 186; let q, y;
    const nowa = () => { if (q) ps.push(q); q = `<rect width="210" height="297" fill="#fff"/>`; y = 16; };
    const miejsce = h => { if (y + h > 282) nowa(); };
    const naglowek = t => { miejsce(16); y += 5; q += tekst(L, y, t, 4.6, { b: 1, k: '#5a1238' }); y += 6; };
    const akapit = (t, o = {}) => { const x = L + (o.x || 0), ls = lam(t, W - (o.x || 0), 3.5); miejsce(ls.length * 4.7); if (o.zn) q += tekst(L, y, o.zn, 3.5, { b: 1, k: o.zk || '#1746d1' }); for (const l of ls) { q += tekst(x, y, l, 3.5); y += 4.7; } y += .9; };
    nowa();
    q += `<rect width="210" height="30" fill="#5a1238"/>` + tekst(L, 14, s.nazwa, 7.5, { b: 1, k: '#fff' }) + tekst(L, 22.5, 'Karta projektu dla krawcowej', 4, { k: '#ffd9e6' }) + tekst(198, 22.5, new Date().toLocaleDateString('pl-PL'), 4, { k: '#ffd9e6', a: 'end' });
    // przód duży, bo niesie większość wymiarów; tył mniejszy
    const r = R.ramka(s); let h = 0;
    [['front', 'Przód', 73, 122], ['tyl', 'Tył', 168, 62]].forEach(([v, n, x, w]) => {
      const sk = Math.min(w / r[2], 92 / r[3]), f = (v === 'front' ? 2.5 : 2.2) / sk; h = Math.max(h, r[3] * sk);
      q += tekst(x, 38, n, 4.2, { b: 1, a: 'middle', k: '#5a1238' }) + `<svg x="${x - r[2] * sk / 2}" y="40" width="${r[2] * sk}" height="${r[3] * sk}" viewBox="${r.join(' ')}">${R.rysuj(s, { v, id: 'k' + v, wymiary: f, numery: f, u: .22 / sk, bezManekina: true })}</svg>`;
    });
    y = 40 + h + 5;
    q += tekst(L, y, 'Skala na rysunku jest orientacyjna. Wiążące są liczby w tabeli. Lewo i prawo: jak na rysunku.', 3.1, { k: '#6d5562' }); y += 4;
    // dwie kolumny: wymiary bluzki i ciała
    const y0 = y; naglowek('Wymiary gotowej bluzki');
    const wiersz = (x, w, a, b, c) => { q += `<path d="M${x} ${y + 1.7}H${x + w}" stroke="#e3d3da" stroke-width=".25"/>` + (a ? tekst(x, y, a, 3.5, { b: 1 }) : '') + tekst(x + (a ? 6 : 0), y, b, 3.4) + tekst(x + w, y, c, 3.5, { b: 1, a: 'end' }); y += 6; };
    for (const m of wymiary(s)) wiersz(L, 112, m[0], m[1], cm(m[2]) + (m[3] ? ` (obwód ${cm(m[3])})` : ''));
    const y1 = y; y = y0 + 5; q += tekst(134, y, s.miaryWlasne ? 'Wymiary ciała' : 'Wymiary ciała (przykładowe!)', 4.6, { b: 1, k: s.miaryWlasne ? '#5a1238' : '#c4002f' }); y += 6;
    for (const k in R.CIALO) wiersz(134, 64, '', R.CIALO[k][0], cm(s[k]));
    y = Math.max(y, y1) + 1;
    naglowek('Materiał');
    miejsce(18);
    q += `<svg x="${L}" y="${y - 3}" width="16" height="16" viewBox="-6 24 12 12">${R.rysuj({ ...s, biust: 170, zapiecie: 'brak', dodatki: [], ciecia: [], uwagiPkt: [], dekPrzod: 5 }, { v: 'front', id: 'pr', bezManekina: true })}</svg>`;
    const yy = y; for (const t of [`${s.material}, ${s.wzor}, kolor jak na próbce (${s.kolor}${s.wzor === 'gładki' ? '' : ' i ' + s.kolor2}). ${R.MATERIALY[s.material]}`, `Szacunkowo ${material(s)} m przy szerokości belki 140 cm. Potwierdź z krawcową przed zakupem.`]) akapit(t, { x: 20 });
    y = Math.max(y, yy + 16);
    naglowek('Konstrukcja'); konstrukcja(s).forEach(t => akapit(t));
    if (s.dodatki.length) { naglowek('Dodatki'); s.dodatki.forEach((e, i) => { const [z, t] = dodatek(s, e, i); akapit(t, { zn: z, x: 10 }); }); }
    if (s.ciecia.length) { naglowek('Wycięcia (czerwona linia przerywana)'); s.ciecia.forEach((c, i) => akapit(ciecie(s, c, i))); }
    if (s.uwagiPkt.length || s.uwagi) {
      naglowek('Uwagi'); s.uwagiPkt.forEach((p, i) => akapit(`${{ front: 'Przód', tyl: 'Tył', foto: 'Zdjęcie' }[p.v]}: ${p.n || 'bez opisu'}`, { zn: String(i + 1), zk: '#c4002f', x: 10 }));
      if (s.uwagi) akapit(s.uwagi);
    }
    const k = kontrola(s);
    naglowek('Do ustalenia przed szyciem');
    k.forEach(e => akapit(e.x, { zn: e.t === 'blad' ? '!' : '?', zk: e.t === 'blad' ? '#c4002f' : '#5a1238', x: 6 }));
    s.niepewne.forEach(t => akapit(`Odczyt ze zdjęcia do sprawdzenia: ${t}`, { zn: '?', zk: '#5a1238', x: 6 }));
    akapit('Zapasy na szwy, konstrukcja wykroju i przymiarka po stronie krawcowej. Zalecany model próbny z taniego materiału.', { zn: '?', zk: '#5a1238', x: 6 });
    if (foto) {
      const fw = Math.min(110, 150 * foto.w / foto.h), fh = fw * foto.h / foto.w; miejsce(fh + 16); naglowek('Zdjęcie, od którego zaczął się projekt');
      const sc = fw / 100; q += `<image href="${foto.url}" x="${L}" y="${y - 2}" width="${fw}" height="${fh}"/><g transform="translate(${L} ${y - 2}) scale(${sc})">${R.piny(s, 'foto', .24 / sc, {})}</g>`; y += fh + 4;
    }
    ps.push(q);
    return ps.map((p, i) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 210 297" width="1654" height="2339" role="img" aria-label="Karta projektu, strona ${i + 1}">${p}${tekst(198, 291, `${s.nazwa}, strona ${i + 1} z ${ps.length}`, 3, { a: 'end', k: '#6d5562' })}</svg>`);
  }

  async function jpg(svg) {
    const im = new Image(); im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
    await im.decode(); await new Promise(r => setTimeout(r, 60)); // Safari dokłada osadzone zdjęcie z opóźnieniem
    const c = document.createElement('canvas'); c.width = 1654; c.height = 2339; const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, 1654, 2339); x.drawImage(im, 0, 0, 1654, 2339);
    const b = await new Promise(r => c.toBlob(r, 'image/jpeg', .9)); return new Uint8Array(await b.arrayBuffer());
  }
  // Minimalny PDF: jedna strona A4 = jeden obraz JPEG 200 dpi
  function pdf(obrazy) {
    const e = new TextEncoder(), cz = [], poz = []; let n = 0; const dod = d => { d = typeof d === 'string' ? e.encode(d) : d; cz.push(d); n += d.length; };
    const ob = (i, ...d) => { poz[i] = n; dod(`${i} 0 obj\n`); d.forEach(dod); dod('\nendobj\n'); };
    dod('%PDF-1.4\n'); ob(1, '<</Type/Catalog/Pages 2 0 R>>'); ob(2, `<</Type/Pages/Count ${obrazy.length}/Kids[${obrazy.map((_, i) => `${3 + i * 3} 0 R`).join(' ')}]>>`);
    obrazy.forEach((o, i) => { const a = 3 + i * 3, t = 'q 595.28 0 0 841.89 0 0 cm /I Do Q';
      ob(a, `<</Type/Page/Parent 2 0 R/MediaBox[0 0 595.28 841.89]/Contents ${a + 1} 0 R/Resources<</XObject<</I ${a + 2} 0 R>>>>>>`); ob(a + 1, `<</Length ${t.length}>>stream\n${t}\nendstream`);
      ob(a + 2, `<</Type/XObject/Subtype/Image/Width 1654/Height 2339/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${o.length}>>stream\n`, o, '\nendstream'); });
    const x = n; dod(`xref\n0 ${poz.length}\n0000000000 65535 f \n` + poz.slice(1).map(p => String(p).padStart(10, '0') + ' 00000 n \n').join('') + `trailer<</Size ${poz.length}/Root 1 0 R>>\nstartxref\n${x}\n%%EOF`);
    return new Blob(cz, { type: 'application/pdf' });
  }
  const doPdf = async (s, foto) => { const o = []; for (const p of strony(s, foto)) o.push(await jpg(p)); return pdf(o); };
  return { kontrola, wymiary, material, strony, doPdf, cm };
})();
if (typeof module !== 'undefined') module.exports = Karta;
