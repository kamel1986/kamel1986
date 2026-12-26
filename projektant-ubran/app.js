'use strict';
{
  const $ = i => document.getElementById(i), { esc, n1 } = Rys, cm = Karta.cm;
  const LS = { get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } } };
  // Przykład na start, żeby od razu było co zmieniać
  const PRZYKLAD = { nazwa: 'Bluzka z bufkami', dekolt: 'V', dekPrzod: 15, dekSzer: 19, zapiecie: 'guziki na całości', guzIle: 6, rekDl: 34, rekGora: 42, rekDol: 38, mankiet: 'mankiet', bufka: 3, talia: 92, dlugosc: 60, wzor: 'gładki', material: 'wiskoza',
    dodatki: [{ t: 'marszczenie', v: 'front', x: 13, y: 43, w: 10, m: true }] };
  let s, foto, pid, tab = 'foto', widok = 'front', narz = 'wybierz', sel = null, hist = [], fut = [], baza = '', u = .25, rama, gest = null, ai = null, aiFoto = false, db = null, dl = null, aiCtl = null, aiInfo = '', cieciaB = false, cieciaM = true;

  // ---------- pomoc ----------
  let tt; const toast = t => { $('toast').textContent = t; $('toast').classList.add('on'); clearTimeout(tt); tt = setTimeout(() => $('toast').classList.remove('on'), 3200); };
  const szkic = () => LS.set('atelier.szkic', { s, foto, pid }) || LS.set('atelier.szkic', { s, pid });
  function zatwierdz() { const j = JSON.stringify(s); if (j === baza) return; hist.push(baza); if (hist.length > 80) hist.shift(); fut = []; baza = j; szkic(); wszystko(); }
  const zmien = o => { s = Rys.norm({ ...s, ...o }); };
  const krok = (z, na) => { if (!z.length) return; na.push(baza); baza = z.pop(); s = JSON.parse(baza); sel = null; szkic(); wszystko(); };

  // ---------- scena ----------
  function scena() {
    const el = $('rys'), b = el.getBoundingClientRect(), f = widok === 'foto';
    if (!gest) rama = f ? [0, 0, 100, foto ? 100 * foto.h / foto.w : 75] : Rys.ramka(s);
    if (b.width && b.height) u = Math.max(rama[2] / b.width, rama[3] / b.height);
    el.setAttribute('viewBox', rama.join(' ')); el.setAttribute('class', narz === 'tnij' ? 'tnij' : narz === 'uwaga' ? 'uwaga' : '');
    let h;
    if (f) h = foto ? `<image href="${foto.url}" width="100" height="${rama[3]}"/>${Rys.piny(s, 'foto', u, { sel })}` : `<text x="50" y="36" text-anchor="middle" font-size="5" font-weight="700" fill="currentColor">Nie ma jeszcze zdjęcia</text><text x="50" y="43" text-anchor="middle" font-size="3.400" fill="currentColor">Dodaj je w zakładce Zdjęcie</text>`;
    else {
      h = Rys.rysuj(s, { v: widok, id: 'g', u, sel });
      if (narz === 'wybierz') h += Rys.uchwyty(s, widok).map(q => `<circle cx="${n1(q.p[0])}" cy="${n1(q.p[1])}" r="${n1(6.5 * u)}" fill="${gest?.k === q.k ? '#ffd23f' : '#fff'}" stroke="#1746d1" stroke-width="${n1(2.5 * u)}" style="cursor:grab"/>`).join('');
      if (gest?.pts) h += `<path d="M${gest.pts.map(p => n1(p[0]) + ' ' + n1(p[1])).join('L')}" fill="#c4002f22" stroke="#c4002f" stroke-width="${2.5 * u}" stroke-dasharray="${6 * u} ${4 * u}"/>`;
    }
    el.innerHTML = h;
    if (!gest) $('podp').textContent = narz === 'tnij' ? 'Obrysuj palcem lub myszą fragment, który chcesz wyciąć.' : narz === 'uwaga' ? 'Dotknij miejsca, które chcesz opisać krawcowej.' : f ? '' : 'Ciągnij białe punkty, żeby zmienić krój. Dodatki przesuwaj.';
  }
  const pkt = e => { const p = new DOMPoint(e.clientX, e.clientY).matrixTransform($('rys').getScreenCTM().inverse()); return [p.x, p.y]; };
  $('rys').addEventListener('pointerdown', e => {
    if (e.button || gest) return;
    const p = pkt(e), f = widok === 'foto';
    if (f && !foto) return;
    if (narz === 'uwaga') { const n = { id: Rys.nid(), v: widok, x: p[0], y: p[1], n: '' }; zmien({ uwagiPkt: [...s.uwagiPkt, n] }); sel = n.id; tab = f ? 'foto' : 'dodatki'; narz = 'wybierz'; zatwierdz(); setTimeout(() => $('pn')?.focus(), 30); return; }
    if (narz === 'tnij' && !f) gest = { pts: [p] };
    else {
      const d = f ? [] : Rys.uchwyty(s, widok).map(q => ({ ...q, d: Math.hypot(q.p[0] - p[0], q.p[1] - p[1]) / u })).sort((a, b) => a.d - b.d);
      const it = e.target.closest('[data-d],[data-u]'), prog = e.pointerType === 'touch' ? 24 : 14;
      if (d.length && d[0].d < (it ? 9 : prog)) gest = { k: d[0].k, h: d[0], o: [d[0].p[0] - p[0], d[0].p[1] - p[1]] };
      else if (it) {
        const id = it.dataset.d || it.dataset.u, z = it.dataset.d ? 'dodatki' : 'uwagiPkt', q = s[z].find(a => a.id === id);
        // chwycenie lustrzanej kopii przesuwa oryginał w odbiciu
        const l = q.m && Math.hypot(-q.x - p[0], q.y - p[1]) < Math.hypot(q.x - p[0], q.y - p[1]) ? -1 : 1;
        sel = id; tab = f ? 'foto' : 'dodatki'; gest = { z, id, l, o: [q.x - p[0] * l, q.y - p[1]] }; panel();
      } else { if (sel) { sel = null; panel(); } scena(); return; }
    }
    $('rys').setPointerCapture(e.pointerId); e.preventDefault(); scena();
  });
  $('rys').addEventListener('pointermove', e => {
    if (!gest) return; const p = pkt(e);
    if (gest.pts) { const o = gest.pts.at(-1); if (Math.hypot(o[0] - p[0], o[1] - p[1]) > 3 * u && gest.pts.length < 199) gest.pts.push(p.map(n1)); }
    else if (gest.h) {
      const w = gest.h.f([p[0] + gest.o[0], p[1] + gest.o[1]]), k = Object.keys(w)[0], kr = Rys.LIMITY[k][3]; w[k] = Math.round(w[k] / kr) * kr; zmien(w);
      if (k === 'rekDl' && s.rekDl < 3) s.rekDl = 0;
      const ob = ['biust', 'talia', 'dol', 'rekGora', 'rekDol'].includes(k); $('podp').textContent = `${Rys.LIMITY[k][0]}: ${cm(s[k])}${ob ? ` (na płasko ${cm(s[k] / 2)})` : ''}`;
    } else { const q = s[gest.z].find(a => a.id === gest.id); q.x = n1(p[0] * gest.l + gest.o[0]); q.y = n1(p[1] + gest.o[1]); if (Math.abs(q.x) < 1 && !q.m && gest.z === 'dodatki') q.x = 0; }
    scena();
  });
  const koniec = () => {
    if (!gest) return; const g = gest; gest = null;
    if (g.pts) { if (g.pts.length > 5) { zmien({ ciecia: [...s.ciecia, { id: Rys.nid(), v: widok, p: g.pts, m: cieciaM, b: cieciaB }] }); tab = 'dodatki'; } else toast('Obrysuj większy fragment jednym ruchem.'); }
    else zmien({});
    if (JSON.stringify(s) === baza) wszystko(); else zatwierdz();
  };
  $('rys').addEventListener('pointerup', koniec); $('rys').addEventListener('pointercancel', koniec);

  // ---------- panel ----------
  const suwak = k => { const [n, a, b, kr] = Rys.LIMITY[k]; return `<div class="sw"><div><label for="${k}">${n}</label><output id="${k}O">${k === 'guzIle' ? s[k] : cm(s[k])}</output></div><input type="range" id="${k}" data-k="${k}" min="${a}" max="${b}" step="${kr}" value="${s[k]}"></div>`; };
  const wybor = k => `<fieldset><legend>${Rys.OPCJE[k][0]}</legend><div class="chipy">${Rys.OPCJE[k][1].map((o, i) => `<button id="${k}${i}" data-w="${k}" data-o="${o}" aria-pressed="${s[k] === o}">${o}</button>`).join('')}</div></fieldset>`;
  const kolor = (k, n) => `<label><input type="color" id="${k}" data-k="${k}" value="${s[k]}">${n}</label>`;
  const ZAKL = {
    foto: ['Zdjęcie', () => `<h2>Zacznij od zdjęcia</h2><p>Wrzuć zdjęcie lub zrzut ekranu bluzki, która Ci się podoba. Będzie wzorem do projektu i trafi na kartę.</p>
      <div class="rzad"><label class="plik">${foto ? 'Zmień zdjęcie' : 'Dodaj zdjęcie'}<input type="file" id="plik" accept="image/*" class="sr"></label>${foto ? '<button id="usunFoto">Usuń</button>' : ''}</div>
      ${ai ? `${foto && aiFoto ? `<div class="rzad"><button id="czytaj" class="glowny" ${aiCtl ? 'disabled' : ''}>Odczytaj krój ze zdjęcia</button></div>` : ''}
      <h2>Opisz zmianę</h2><textarea id="polecenie" maxlength="600" placeholder="np. stójka zamiast kołnierza, szersze rękawy z gumką, marszczenie na biodrze"></textarea>
      <div class="rzad"><button id="wykonaj" ${aiCtl ? 'disabled' : ''}>Zmień projekt</button>${aiCtl ? '<button id="stop">Przerwij</button>' : ''}</div>` : '<p>Odczyt kroju przez AI działa po otwarciu aplikacji w Claude. Tutaj ustaw krój ręcznie.</p>'}
      <p id="aiInfo" aria-live="polite">${esc(aiInfo)}</p>
      ${s.niepewne.length ? `<h2>Sprawdź po odczycie</h2><ul class="lst">${s.niepewne.map(t => `<li><span>${esc(t)}</span></li>`).join('')}</ul>` : ''}${wybrany()}`],
    kroj: ['Krój', () => `${wybor('dekolt')}${suwak('dekPrzod')}${suwak('dekSzer')}${wybor('dekoltT')}${suwak('dekTyl')}${wybor('kolnierz')}${wybor('zapiecie')}${s.zapiecie.includes('guzik') ? suwak('guzIle') + suwak('guzRozm') + `<div class="kolory">${kolor('guzKolor', 'Kolor guzików')}</div>` : ''}
      <fieldset><legend>Dopasuj do sylwetki</legend><div class="chipy">${[['Dopasowana', 6], ['Swobodna', 14], ['Oversize', 26]].map(([n, l], i) => `<button id="fit${i}" data-fit="${l}">${n}</button>`).join('')}</div></fieldset>
      ${suwak('biust')}${suwak('talia')}${suwak('dol')}${suwak('dlugosc')}${wybor('podwiniecie')}`],
    rekawy: ['Rękawy', () => `<fieldset><legend>Szybki wybór</legend><div class="chipy">${[['Bez rękawów', 0], ['Krótkie', 18], ['Do łokcia', 32], ['3/4', 45], ['Długie', s.cReka]].map(([n, l], i) => `<button id="rk${i}" data-rek="${l}">${n}</button>`).join('')}</div></fieldset>${suwak('rekDl')}${s.rekDl >= 3 ? suwak('rekGora') + suwak('rekDol') + suwak('bufka') + wybor('mankiet') : ''}`],
    tkanina: ['Materiał', () => `${wybor('material')}<p>${Rys.MATERIALY[s.material]}</p>${wybor('wzor')}<div class="kolory">${kolor('kolor', 'Kolor główny')}${s.wzor === 'gładki' ? '' : kolor('kolor2', 'Kolor wzoru')}</div><p>Szacunkowo ${Karta.material(s)} m materiału przy szerokości 140 cm. Potwierdź z krawcową przed zakupem.</p>`],
    dodatki: ['Dodatki', () => `${wybrany()}<h2>Dodaj na ${widok === 'tyl' ? 'tył' : 'przód'}</h2><div class="dod">${Object.keys(Rys.DODATKI).map((t, i) => { const w = Rys.DODATKI[t][0], r = Math.max(w * .75, ['zaszewka', 'zakładki', 'suwak', 'rozcięcie'].includes(t) ? 9 : 2); return `<button id="dd${i}" data-dodaj="${t}"><svg viewBox="${-r} ${-r} ${2 * r} ${2 * r}" aria-hidden="true">${Rys.DODATKI[t][2](w, '#f2a5bd', '#5a1238')}</svg>${t}</button>`; }).join('')}</div>
      <h2>Nożyczki</h2><label class="tak"><input type="checkbox" id="cm" ${cieciaM ? 'checked' : ''}>Tnij symetrycznie po obu stronach</label><label class="tak"><input type="checkbox" id="cb" ${cieciaB ? 'checked' : ''}>Tnij przód i tył naraz</label>
      ${s.ciecia.length ? `<ul class="lst">${s.ciecia.map((c, i) => `<li><span>Wycięcie ${i + 1}, ${c.b ? 'przód i tył' : c.v === 'tyl' ? 'tył' : 'przód'}</span><button data-uc="${c.id}">Usuń</button></li>`).join('')}</ul>` : '<p>Wybierz nożyczki nad rysunkiem i obrysuj fragment do wycięcia.</p>'}
      <h2>Uwagi ogólne dla krawcowej</h2><textarea id="uwagi" data-t="uwagi" maxlength="1500">${esc(s.uwagi)}</textarea>`],
    miary: ['Wymiary', () => `<h2>Wymiary ciała w centymetrach</h2><p>${s.miaryWlasne ? 'Po zmianie wymiarów dopasuj krój przyciskiem poniżej.' : 'To przykładowe liczby. Zmierz się centymetrem krawieckim i wpisz własne.'}</p><div class="miary">${Object.entries(Rys.CIALO).map(([k, [n, a, b]]) => `<label for="${k}">${n}<input type="number" inputmode="decimal" id="${k}" data-m="${k}" min="${a}" max="${b}" step="0.5" value="${s[k]}"></label>`).join('')}</div>
      <label class="tak"><input type="checkbox" id="wlasne" ${s.miaryWlasne ? 'checked' : ''}>To są prawdziwe, zmierzone wymiary</label><div class="rzad"><button data-fit="14" id="fitM">Dopasuj bluzkę do wymiarów</button></div>`],
  };
  function wybrany() {
    const d = s.dodatki.find(e => e.id === sel), p = s.uwagiPkt.find(e => e.id === sel);
    if (d) return `<div class="wyb"><h2>Wybrane: ${d.t}</h2>
      <div class="sw"><div><label for="dw">Szerokość</label><output id="dwO">${cm(d.w)}</output></div><input type="range" id="dw" data-e="w" min="1" max="${Math.max(40, d.w)}" step=".5" value="${d.w}"></div>
      <div class="sw"><div><label for="dr">Obrót</label><output id="drO">${Math.round(d.r)}°</output></div><input type="range" id="dr" data-e="r" min="-180" max="180" step="5" value="${d.r}"></div>
      <div class="kolory"><label><input type="color" id="dc" data-e="c" value="${d.c}">Kolor</label></div>
      <label class="tak"><input type="checkbox" id="dm" ${d.m ? 'checked' : ''}>Symetrycznie po obu stronach</label>
      <label class="et" for="dn">Opis dla krawcowej</label><input id="dn" data-e="n" maxlength="200" value="${esc(d.n)}" placeholder="np. z tego samego materiału">
      <div class="rzad"><button id="dkop">Powiel</button><button id="dus">Usuń</button></div></div>`;
    if (p) return `<div class="wyb"><h2>Uwaga ${s.uwagiPkt.indexOf(p) + 1}</h2><label class="et" for="pn">Co tu zmienić?</label><textarea id="pn" data-p="1" maxlength="300" placeholder="np. stójka zamiast tego kołnierza">${esc(p.n)}</textarea><div class="rzad"><button id="dus">Usuń</button></div></div>`;
    return '';
  }
  function panel() {
    const f = document.activeElement, a = f?.id, poz = f?.selectionStart, pol = $('polecenie')?.value;
    $('zakl').innerHTML = Object.entries(ZAKL).map(([k, [n]]) => `<button role="tab" id="z-${k}" data-tab="${k}" aria-selected="${tab === k}">${n}</button>`).join('');
    $('tresc').innerHTML = ZAKL[tab][1]();
    if (pol && $('polecenie')) $('polecenie').value = pol;
    if (a && $(a) && document.activeElement !== $(a)) { $(a).focus({ preventScroll: true }); if (poz != null && /TEXTAREA/.test($(a).tagName)) $(a).setSelectionRange(poz, poz); }
  }
  function paski() {
    $('widoki').innerHTML = [['foto', 'Zdjęcie'], ['front', 'Przód'], ['tyl', 'Tył']].map(([k, n]) => `<button id="v-${k}" data-v="${k}" aria-pressed="${widok === k}">${n}</button>`).join('');
    $('narzedzia').innerHTML = [['wybierz', 'Zmieniaj'], ['tnij', 'Nożyczki'], ['uwaga', 'Uwaga']].map(([k, n]) => `<button id="n-${k}" data-n="${k}" aria-pressed="${narz === k}" ${k === 'tnij' && widok === 'foto' ? 'disabled' : ''}>${n}</button>`).join('');
    $('cofnij').disabled = !hist.length; $('ponow').disabled = !fut.length; if (document.activeElement !== $('nazwa')) $('nazwa').value = s.nazwa;
    const k = Karta.kontrola(s), b = k.filter(e => e.t === 'blad').length;
    $('kontrola').innerHTML = `<h2>${b ? 'Tego nie da się założyć' : k.length ? 'Do ustalenia z krawcową' : 'Projekt wygląda na wykonalny'}</h2><ul>${k.sort((x, y) => (x.t > y.t) - (x.t < y.t)).map(e => `<li class="${e.t}">${esc(e.x)}</li>`).join('')}</ul>`;
  }
  const wszystko = () => { scena(); panel(); paski(); };

  // ---------- zdarzenia panelu ----------
  const wyb = () => s.dodatki.find(e => e.id === sel) || s.uwagiPkt.find(e => e.id === sel);
  $('tresc').addEventListener('input', e => {
    const d = e.target.dataset, v = e.target.value;
    if (d.k) { zmien({ [d.k]: v }); if ($(d.k + 'O')) $(d.k + 'O').textContent = d.k === 'guzIle' ? s[d.k] : cm(s[d.k]); if (d.k === 'rekDl' && s.rekDl < 3) s.rekDl = 0; }
    else if (d.e) { const q = wyb(); if (!q) return; q[d.e] = 'wr'.includes(d.e) ? +v : v; if (d.e === 'w') $('dwO').textContent = cm(q.w); if (d.e === 'r') $('drO').textContent = v + '°'; }
    else if (d.p) wyb().n = v; else if (d.t) s[d.t] = v; else return;
    scena();
  });
  $('tresc').addEventListener('change', e => {
    const t = e.target, d = t.dataset;
    if (t.id === 'plik') return wczytaj(t.files[0]);
    if (t.id === 'cm') return void (cieciaM = t.checked); if (t.id === 'cb') return void (cieciaB = t.checked);
    if (t.id === 'dm') wyb().m = t.checked;
    else if (t.id === 'wlasne') s.miaryWlasne = t.checked;
    else if (d.m) { const [n, a, b] = Rys.CIALO[d.m], v = parseFloat(t.value.replace(',', '.')); if (!(v >= a && v <= b)) toast(`${n}: wpisz liczbę od ${a} do ${b}.`); zmien({ [d.m]: Number.isFinite(v) ? v : s[d.m] }); t.value = s[d.m]; }
    else if (!(d.k || d.e || d.p || d.t)) return;
    // przebudowa panelu po tej turze, żeby kliknięcie przycisku obok pola nie przepadło
    setTimeout(zatwierdz, 0);
  });
  document.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
    if (d.tab) { tab = d.tab; if (tab === 'foto' && foto) widok = 'foto'; else if (widok === 'foto' && tab !== 'foto') widok = 'front'; sel = null; return wszystko(); }
    if (d.v) { widok = d.v; sel = null; if (widok === 'foto') { tab = 'foto'; if (narz === 'tnij') narz = 'wybierz'; } return wszystko(); }
    if (d.n) { narz = d.n; if (narz === 'tnij') tab = 'dodatki'; return wszystko(); }
    if (d.w) { zmien({ [d.w]: d.o }); if (d.w === 'dekolt' && d.o === 'łódka') zmien({ dekSzer: Math.max(s.dekSzer, 26), dekPrzod: Math.min(s.dekPrzod, 6) }); if (d.w === 'zapiecie' && d.o.includes('z tyłu')) widok = 'tyl'; else if (d.w === 'zapiecie' && d.o !== 'brak') widok = 'front'; return zatwierdz(); }
    if (d.fit) { const l = +d.fit; zmien({ biust: s.cBiust + l, talia: s.cTalia + l + 6, dol: Math.max(s.cBiodra + Math.max(5, l * .6), s.cBiust + l), rekGora: s.cBiceps + 5 + l * .3, rekDl: s.rekDl > 50 ? s.cReka : s.rekDl }); return zatwierdz(); }
    if (d.rek) { const l = +d.rek, o = { rekDl: l }; if (l && s.rekDl < 3) o.rekGora = Math.max(s.rekGora, s.cBiceps + 6); if (l && l < 25) o.rekDol = Math.max(s.rekDol, s.cBiceps + 6); zmien(o); return zatwierdz(); }
    if (d.dodaj) { const [w, m] = Rys.DODATKI[d.dodaj], v = widok === 'tyl' ? 'tyl' : 'front', q = { id: Rys.nid(), t: d.dodaj, v, x: d.dodaj === 'falbanka' || d.dodaj === 'koronka' || d.dodaj === 'suwak' ? 0 : 11, y: 28, w, r: 0, m, c: ['koronka', 'broszka', 'haft kwiatowy'].includes(d.dodaj) ? '#fff4ea' : s.kolor, n: '' }; widok = v; zmien({ dodatki: [...s.dodatki, q] }); sel = q.id; toast('Dodane. Przesuń na rysunku w wybrane miejsce.'); return zatwierdz(); }
    if (d.uc) { zmien({ ciecia: s.ciecia.filter(c => c.id !== d.uc) }); return zatwierdz(); }
    if (d.otworz) return otworz(d.otworz);
    if (d.kasuj) { if (b.dataset.pewne) return usun(d.kasuj); b.dataset.pewne = 1; b.textContent = 'Na pewno?'; return; }
    ({ dus() { zmien({ dodatki: s.dodatki.filter(q => q.id !== sel), uwagiPkt: s.uwagiPkt.filter(q => q.id !== sel) }); sel = null; zatwierdz(); },
      dkop() { const q = { ...wyb(), id: Rys.nid() }; q.x += 3; q.y += 3; zmien({ dodatki: [...s.dodatki, q] }); sel = q.id; zatwierdz(); },
      usunFoto() { foto = null; widok = 'front'; szkic(); wszystko(); }, czytaj: () => zapytaj(true), wykonaj: () => zapytaj(false), stop: () => aiCtl?.abort(),
      cofnij: () => krok(hist, fut), ponow: () => krok(fut, hist), zapisz, projekty: lista, nowy() { ustaw({ s: Rys.norm({ ...PRZYKLAD, nazwa: 'Nowa bluzka', ...Object.fromEntries([...Object.keys(Rys.CIALO), 'miaryWlasne'].map(k => [k, s[k]])) }) }); $('okno').close(); },
      zamknij: () => $('okno').close(), karta: pokazKarte, wroc() { $('podglad').hidden = true; $('edytor').hidden = false; wszystko(); }, pdf: pobierz })[b.id]?.();
  });
  $('nazwa').addEventListener('input', e => { s.nazwa = e.target.value.trim() || 'Moja bluzka'; }); $('nazwa').addEventListener('change', zatwierdz);
  document.addEventListener('keydown', e => {
    if (/INPUT|TEXTAREA/.test(e.target.tagName) && e.target.type !== 'range') return;
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') { e.preventDefault(); e.shiftKey ? krok(fut, hist) : krok(hist, fut); }
    const q = sel && wyb(); if (!q || e.target.type === 'range') return;
    const k = { ArrowLeft: [-.5, 0], ArrowRight: [.5, 0], ArrowUp: [0, -.5], ArrowDown: [0, .5] }[e.key];
    if (k) { e.preventDefault(); q.x += k[0]; q.y += k[1]; zatwierdz(); } else if (e.key === 'Delete') { zmien({ dodatki: s.dodatki.filter(a => a.id !== sel), uwagiPkt: s.uwagiPkt.filter(a => a.id !== sel) }); sel = null; zatwierdz(); }
  });

  // ---------- zdjęcie ----------
  async function wczytaj(f) {
    if (!f) return;
    try {
      const url = URL.createObjectURL(f), im = new Image(); im.src = url; await im.decode();
      const k = Math.min(1, 1100 / Math.max(im.naturalWidth, im.naturalHeight)), c = document.createElement('canvas'); c.width = Math.round(im.naturalWidth * k); c.height = Math.round(im.naturalHeight * k);
      const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(im, 0, 0, c.width, c.height); URL.revokeObjectURL(url);
      foto = { url: c.toDataURL('image/jpeg', .82), w: c.width, h: c.height }; widok = 'foto'; tab = 'foto'; aiInfo = ''; szkic(); wszystko();
    } catch { toast('Nie udało się otworzyć tego pliku. Użyj JPG lub PNG albo zrób zrzut ekranu.'); }
  }
  const fotoOk = f => f && typeof f.url === 'string' && /^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(f.url) && f.w > 0 && f.h > 0 ? { url: f.url, w: +f.w, h: +f.h } : null;

  // ---------- AI ----------
  const BLEDY = { rate_limited: 'Limit zapytań do Claude jest chwilowo wyczerpany. Spróbuj później.', refused: 'Claude nie może przetworzyć tej prośby. Zmień opis lub zdjęcie.', image_rejected: 'To zdjęcie nie przeszło. Spróbuj innego pliku.', invalid_json: 'Odpowiedź była niekompletna. Spróbuj jeszcze raz.', session_expired: 'Zaloguj się ponownie do Claude.', cancelled: 'Przerwano.' };
  async function zapytaj(zeZdjecia) {
    const pol = $('polecenie').value.trim(); if (!zeZdjecia && !pol) return toast('Napisz najpierw, co zmienić.');
    const { dodatki, ciecia, uwagiPkt, uwagi, niepewne, nazwa, miaryWlasne, ...kroj } = s, blob = (zeZdjecia || foto) && foto && aiFoto ? Uint8Array.from(atob(foto.url.split(',')[1]), c => c.charCodeAt(0)) : null;
    const prosba = `Jesteś konstruktorem odzieży. Pracujesz na parametrach bluzki w edytorze. Odpowiedz wyłącznie jednym obiektem JSON.
${zeZdjecia ? 'Na załączonym zdjęciu jest bluzka. Oceń tylko ubranie, nie osobę. Odtwórz jego krój w parametrach. Proporcje przelicz na centymetry względem podanych wymiarów ciała. Czego nie widać (np. tył), nie zgaduj po cichu: zostaw obecną wartość i wpisz do "niepewne".' : 'Wykonaj zmianę opisaną przez użytkowniczkę. Zmień tylko to, o co prosi.' + (blob ? ' Załączone zdjęcie to bluzka, od której zaczął się projekt.' : '')}
Pola liczbowe w cm [min, max]: ${Object.entries(Rys.LIMITY).map(([k, v]) => `${k} (${v[0]}) [${v[1]}, ${v[2]}]`).join('; ')}. biust, talia, dol, rekGora i rekDol to pełne obwody gotowej bluzki. rekDl 0 oznacza brak rękawów.
Pola wyboru: ${Object.entries(Rys.OPCJE).map(([k, v]) => `${k}: ${v[1].join(' | ')}`).join('; ')}.
Kolory #rrggbb: kolor (główny), kolor2 (wzór), guzKolor.
Dodatki: lista obiektów {"t": typ, "v": "front" | "tyl", "x": cm od środka (dodatnie w prawo na rysunku), "y": cm w dół od szwu ramienia przy szyi, "w": szerokość cm, "r": obrót w stopniach, "m": true gdy symetrycznie po obu stronach, "c": kolor, "n": krótki opis}. Typy: ${Object.keys(Rys.DODATKI).join(', ')}. Orientacyjnie: biust y=25, talia y=${s.cPlecy}, biodra y=${s.cPlecy + 18}.
Stan obecny: ${JSON.stringify(kroj)}
Obecne dodatki: ${JSON.stringify(dodatki)}
${pol ? `Prośba użytkowniczki: ${JSON.stringify(pol)}` : ''}
Format: {"zmiany": {tylko pola do zmiany}, "dodatki": [pełna nowa lista; pomiń klucz, jeśli bez zmian], "opis": "1-2 zdania po polsku, co zmieniono i czego edytor nie potrafi pokazać", "niepewne": ["krótkie punkty do sprawdzenia"]}. Nie zmieniaj wymiarów ciała (pola na literę c).`;
    aiCtl = new AbortController(); aiInfo = zeZdjecia ? 'Oglądam zdjęcie. To może potrwać do minuty.' : 'Zmieniam projekt. To może potrwać do minuty.'; panel();
    try {
      const o = await ai.json(prosba, { signal: aiCtl.signal, cache: false, ...(blob ? { images: [new Blob([blob], { type: 'image/jpeg' })] } : {}) });
      const z = {}; for (const k in o?.zmiany || {}) if (k in Rys.LIMITY || k in Rys.OPCJE || k in Rys.KOLORY) z[k] = o.zmiany[k];
      // nieznana wartość z AI nie może skasować obecnej
      for (const k in z) if (k in Rys.OPCJE ? !Rys.OPCJE[k][1].includes(z[k]) : k in Rys.KOLORY ? !/^#[0-9a-f]{6}$/i.test(z[k]) : !Number.isFinite(parseFloat(z[k]))) delete z[k];
      if (Array.isArray(o?.dodatki)) z.dodatki = o.dodatki;
      if (zeZdjecia) z.niepewne = o?.niepewne;
      zmien(z); sel = null; aiInfo = String(o?.opis || 'Gotowe.').slice(0, 500) + ' Jeśli nie pasuje, użyj Cofnij.'; if ($('polecenie') && !zeZdjecia) $('polecenie').value = ''; widok = 'front'; aiCtl = null;
      if (JSON.stringify(s) === baza) wszystko(); else zatwierdz();
    } catch (e) {
      aiCtl = null; aiInfo = BLEDY[e?.code] || 'Nie udało się połączyć z Claude. Spróbuj jeszcze raz.';
      if (['not_granted', 'sampling_disabled', 'not_declared', 'capability_disabled', 'capability_removed'].includes(e?.code)) { ai = null; aiInfo = 'Bez zgody na użycie Claude ustawiasz krój ręcznie. Reszta aplikacji działa.'; }
      if (e?.code === 'images_unavailable') { aiFoto = false; aiInfo = 'W tym widoku Claude nie przyjmuje zdjęć. Opisz krój słowami.'; }
      panel();
    }
  }

  // ---------- projekty: pamięć przeglądarki + wspólna baza, jeśli dostępna ----------
  const lok = () => { const l = LS.get('atelier.projekty'); return l && typeof l === 'object' && !Array.isArray(l) ? l : {}; };
  function ustaw(p) { s = Rys.norm(p.s); foto = fotoOk(p.foto); pid = p.pid || null; hist = []; fut = []; baza = JSON.stringify(s); sel = null; widok = 'front'; tab = foto ? 'kroj' : 'foto'; narz = 'wybierz'; aiInfo = ''; szkic(); wszystko(); }
  async function zapisz() {
    pid = pid || Rys.nid(); const l = lok(), r = { t: Date.now(), s: JSON.parse(JSON.stringify(s)) }; l[pid] = { ...r, foto };
    let ok = LS.set('atelier.projekty', l), bezFoto = false; if (!ok && foto) { l[pid] = r; ok = LS.set('atelier.projekty', l); bezFoto = ok; }
    szkic(); let zd = false;
    if (db) try { await db.doc('projekty/' + pid).set({ t: r.t, nazwa: s.nazwa, json: JSON.stringify(r.s) }); zd = true; } catch { }
    toast(zd ? 'Zapisane. Projekt otworzysz też na innym urządzeniu.' : !ok ? 'Nie udało się zapisać. Pobierz PDF, żeby nie stracić projektu.' : bezFoto ? 'Zapisane bez zdjęcia, bo brakuje miejsca w przeglądarce.' : 'Zapisane w tej przeglądarce.');
  }
  let ostatnie = {};
  async function lista() {
    const l = lok(); let info = 'Projekty są zapisane tylko w tej przeglądarce.';
    if (db) try {
      const q = await Promise.race([db.collection('projekty').get(), new Promise((_, n) => setTimeout(n, 8000))]); info = 'Projekty są wspólne dla wszystkich urządzeń. Zdjęcia zostają tylko tam, gdzie je dodano.';
      for (const d of q.docs) { const v = d.data(); try { if (!l[d.id] || v.t > l[d.id].t) l[d.id] = { t: +v.t, s: JSON.parse(v.json), foto: l[d.id]?.foto }; } catch { } }
    } catch { info = 'Nie udało się pobrać wspólnych projektów. Widzisz te z tej przeglądarki.'; }
    ostatnie = l; const k = Object.keys(l).sort((a, b) => l[b].t - l[a].t);
    $('lista').innerHTML = `<h2>Projekty</h2><p>${info}</p>${k.length ? `<ul class="lst">${k.map(i => `<li><span><b>${esc(l[i].s?.nazwa || 'Bez nazwy')}</b><br>${esc(new Date(l[i].t).toLocaleString('pl-PL', { dateStyle: 'medium', timeStyle: 'short' }))}</span><button data-otworz="${esc(i)}">Otwórz</button><button data-kasuj="${esc(i)}">Usuń</button></li>`).join('')}</ul>` : '<p>Nie ma jeszcze zapisanych projektów.</p>'}<div class="rzad"><button id="nowy" class="glowny">Nowy projekt</button><button id="zamknij">Zamknij</button></div>`;
    if (!$('okno').open) $('okno').showModal();
  }
  const otworz = i => { const p = ostatnie[i]; if (!p) return; ustaw({ ...p, pid: i }); $('okno').close(); };
  async function usun(i) { const l = lok(); delete l[i]; LS.set('atelier.projekty', l); if (db) try { await db.doc('projekty/' + i).delete(); } catch { toast('Nie udało się usunąć ze wspólnej listy.'); } if (pid === i) pid = null; lista(); }

  // ---------- karta ----------
  function pokazKarte() { $('edytor').hidden = true; $('podglad').hidden = false; $('kartki').innerHTML = Karta.strony(s, foto).join(''); $('pdfInfo').textContent = ''; $('podglad').scrollTop = 0; scrollTo(0, 0); }
  let robi = false;
  async function pobierz() {
    if (robi) return; robi = true; $('pdfInfo').textContent = 'Składam PDF...';
    try {
      const b = await Karta.doPdf(s, foto), n = (s.nazwa.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ł/g, 'l').replace(/Ł/g, 'L').replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, '') || 'bluzka') + '-karta.pdf';
      if (dl) await dl.save({ filename: n, data: b });
      else if (window.claude) throw { code: 'unavailable' };
      else { const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = n; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 9000); }
      $('pdfInfo').textContent = 'Gotowe. Możesz wysłać plik krawcowej.';
    } catch (e) { $('pdfInfo').textContent = e?.code === 'declined' ? 'Pobieranie anulowane.' : 'Nie udało się pobrać w tym widoku. Zrób zrzut ekranu karty albo otwórz aplikację w przeglądarce na komputerze.'; }
    robi = false;
  }

  // ---------- start ----------
  const h = window.claude?.hot, start = d => { const z = d?.s ? d : LS.get('atelier.szkic'); ustaw(z?.s ? z : { s: PRZYKLAD }); };
  start(h?.data); h?.ready?.(d => { if (d?.s) start(d); }); h?.snapshot?.(() => ({ s, foto, pid }));
  const ro = new ResizeObserver(() => { if (!gest && !$('edytor').hidden) scena(); }); ro.observe($('rys'));
  if (window.claude?.use) {
    claude.use('sample').then(async a => { if (!a) return; ai = a; const l = await a.limits().catch(() => null); aiFoto = !!l?.images; if (tab === 'foto') panel(); });
    claude.use('db').then(d => { db = d; }); claude.use('downloads').then(d => { dl = d; });
  }
}
