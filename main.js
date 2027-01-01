/* Fribchol: baut die Seite aus projekte.js und zeichnet alle 3D-Szenen auf einem gemeinsamen Canvas.
   Im Ruhezustand sind die Objekte in der Projektfarbe getönt, unter dem Zeiger breiten sich die vollen Farben aus.
   Für neue Projekte musst du hier nichts ändern. */
{
const {T, U, mouse, calm, hover, clamp, ease, group, blob, world, SYMBOLE, SZENEN} = window.BUEHNE;
const $ = id => document.getElementById(id), canvas = $('gl');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);
const mix = (h, to, k) => '#' + rgb(h).map((v, i) => Math.round((v + (rgb(to)[i] - v) * k) * 255).toString(16).padStart(2, '0')).join('');

/* Projekte einlesen, fehlende Töne aus der Grundfarbe berechnen */
const P = (window.PROJEKTE || []).filter(p => p && p.sichtbar !== false).map(p => {
  const f = /^#[0-9a-f]{6}$/i.test(p.farbe) ? p.farbe : '#00a5c8', a = p.toene?.akzent || mix(f, '#ffffff', .5);
  return {...p, kurzname: p.kurzname || p.name, ton: {farbe: f, hell: mix(f, '#000000', .28), dunkel: mix(f, '#000000', .72), figur: mix(f, '#ffffff', .28), ...p.toene, akzent: a, schrift: mix(a, '#000000', .84)}};
});

/* Seite aufbauen */
const areas = [...new Set(P.map(p => p.bereich).filter(Boolean))];
$('menue').innerHTML = areas.map(a => `<a href="#${esc(P.find(p => p.bereich === a).id)}">${esc(a)}</a>`).join('') + '<a href="#kontakt">Kontakt</a>';
$('namen').innerHTML = P.map(p => `<a href="#${esc(p.id)}">${esc(p.kurzname)}<span>${esc(p.untertitel)}</span></a>`).join('');
$('start').insertAdjacentHTML('afterbegin', P.map(p => `<i class="pool" style="--c:${p.ton.farbe}"></i>`).join(''));
$('projekte').innerHTML = P.map((p, i) => `<section class="p${i % 2 ? ' flip' : ''}" id="${esc(p.id)}" style="--g1:${p.ton.hell};--g2:${p.ton.dunkel};--hot:${p.ton.akzent};--on:${p.ton.schrift}"><div class="wrap">
  <div class="text on"><h2>${esc(p.name)}</h2><p>${esc(p.text)}</p>
    ${p.punkte?.length ? `<ul>${p.punkte.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}
    ${p.foto || p.hinweis ? `<div class="shot">${p.foto ? `<img src="${esc(p.foto)}" alt="Screenshot von ${esc(p.kurzname)}">` : ''}<p>${p.hinweis || ''}</p></div>` : ''}
    ${p.knopf || p.status ? `<div class="row">${p.knopf ? `<a class="btn" href="${esc(p.knopf.link)}">${esc(p.knopf.text)}</a>` : ''}${p.status ? `<span class="state">${esc(p.status)}</span>` : ''}</div>` : ''}</div>
  <div class="on demo"><div class="stage" data-w="${esc(p.id)}"></div><div class="try"><output></output></div></div>
</div></section>`).join('');
$('kontakt').style.background = P.map((p, i) => `radial-gradient(${Math.max(16, 160 / P.length)}% 66% at ${P.length > 1 ? 6 + i / (P.length - 1) * 88 : 50}% 113%,${p.ton.farbe},transparent)`).concat('#140a12').join(',');

/* Startbildschirm: beliebig viele Projekte, Reihen werden automatisch gebildet */
const wideQ = matchMedia('(min-width:801px)'), perRow = () => wideQ.matches ? (P.length > (innerWidth >= 1100 ? 8 : 5) ? Math.ceil(P.length / 2) : P.length) : Math.min(3, P.length), rows = () => Math.ceil(P.length / perRow());
const heroWorld = () => world([7, 1.75], root => {
  const w = {tilt: 0, hot: -1, items: P.map(p => {
    let m; try { m = (SYMBOLE[p.symbol] || SYMBOLE.icon)(p); } catch (e) { console.error(p.id, e); m = SYMBOLE.icon({...p, icon: null}); }
    const inner = group(m.g), h = group(inner), s = new T.Mesh(new T.PlaneGeometry(2.3, .5), blob); s.position.set(0, -1.52, -.2); h.add(s); h.inner = inner; h.shadow = s; h.k = 0; h.rest = m.rest; root.add(h);
    const c = rgb(p.ton.figur); h.traverse(o => { if (o.isMesh) o.onBeforeRender = () => U.tint.value.fromArray(c); }); return h; })};
  w.place = (hw, hh) => { const n = perRow(), r = rows(), cw = 2 * hw / Math.max(n, wideQ.matches ? 3 : 2), ch = 2 * hh / r; w.col = cw; w.items.forEach((h, i) => { const y = Math.floor(i / n), inRow = Math.min(n, P.length - y * n); h.position.set((i % n - (inRow - 1) / 2) * cw, ((r - 1) / 2 - y) * ch, 0); h.scale.setScalar(Math.min(cw / 2.75, ch / 3.5, wideQ.matches ? 1 : 9)); }); };
  w.tick = (t, dt) => w.items.forEach((h, i) => { const on = w.hot === i; h.k += ((on ? 1 : 0) - h.k) * ease(dt, 6); const e = h.k, idle = calm ? 0 : Math.sin(t * .5 + i * 1.7) * .07;
    h.inner.position.y = e * .22; h.inner.rotation.y = (h.rest + idle) * (1 - e) + e * (mouse.x * .3 + h.rest * .35 + (calm ? 0 : Math.sin(t * .8) * .22)); h.inner.rotation.x = .08 + e * -mouse.y * .12; h.inner.scale.setScalar(1 + e * .1); h.shadow.scale.setScalar(1 - e * .22); h.shadow.position.y = -1.52; });
  return w;
});

/* Zu jeder Projektseite die passende Szene mit ihren Knöpfen und Reglern */
const stages = [...document.querySelectorAll('.stage')].map(el => {
  if (el.id === 'heldenbild') return {el, w: heroWorld(), sec: null, zone: el};
  const p = P.find(q => q.id === el.dataset.w), zone = el.closest('.demo'), bar = zone.querySelector('.try');
  const ui = {out: bar.querySelector('output'),
    button(text, fn) { const b = document.createElement('button'); b.className = 'btn alt'; b.textContent = text; b.onclick = fn; bar.append(b); return b; },
    range(text, min, max, value) { const l = document.createElement('label'), r = document.createElement('input'); Object.assign(r, {type: 'range', min, max, value}); l.append(text, r); bar.append(l); return r; }};
  let w; try { w = (SZENEN[p.szene] || SZENEN.handy)(ui, p); } catch (e) { console.error(p.id, e); bar.querySelectorAll('button,label').forEach(x => x.remove()); w = SZENEN.handy(ui, {...p, bilder: []}); }
  if (ui.cursor === 'pointer') el.style.cursor = 'pointer'; if (!ui.out.textContent) ui.out.remove();
  return {el, w, zone, sec: el.closest('section'), tint: rgb(p.ton.akzent)};
});
const hero = stages[0].w, all = stages.map(s => s.w), links = [...$('namen').children], pools = [...document.querySelectorAll('.pool')];
const fit = () => { $('start').style.setProperty('--n', perRow()); $('start').style.setProperty('--rows', rows()); }; fit(); addEventListener('resize', fit);
if (P.length > 6) for (const e of [$('heldenbild'), $('namen')]) e.style.width = 'min(1560px,100% - 40px)';
if (location.hash.length > 1 && $(location.hash.slice(1))) $(location.hash.slice(1)).scrollIntoView();

/* Darstellung: jede Szene folgt ihrem Platz im Layout */
let gl; try { gl = new T.WebGLRenderer({canvas, alpha: true, antialias: true, powerPreference: 'high-performance'}); } catch (e) { canvas.remove(); }
if (gl) {
  gl.toneMapping = T.NeutralToneMapping; gl.toneMappingExposure = 1; gl.autoClear = false; gl.shadowMap.enabled = true; gl.shadowMap.type = T.PCFSoftShadowMap;
  const env = new T.PMREMGenerator(gl).fromScene(new T.RoomEnvironment(), .03).texture;
  for (const w of all) { w.scene.environment = env; w.scene.environmentIntensity = .55; }
  const cam = new T.PerspectiveCamera(30, 1, .5, 60); cam.position.z = 15; let W, H, dpr;
  const size = () => { W = canvas.clientWidth; H = canvas.clientHeight; dpr = Math.min(devicePixelRatio, W < 800 ? 1.75 : 2); gl.setPixelRatio(dpr); gl.setSize(W, H, false); }; new ResizeObserver(size).observe(canvas); size();
  const ray = new T.Raycaster(), hit = new T.Vector3(), pln = new T.Plane();
  const cast = (x, y) => ray.setFromCamera(new T.Vector2(x / W * 2 - 1, 1 - y / H * 2), cam);
  const onPlane = (w, x, y) => { cast(x, y); pln.set(new T.Vector3(0, 0, 1), 0).applyMatrix4(w.plane.matrixWorld); return ray.ray.intersectPlane(pln, hit) && w.plane.worldToLocal(hit); };
  const aimCam = s => { const b = s.b = s.el.getBoundingClientRect(), w = s.w; if (w === hero) w.R[1] = 1.75 * rows(); if (b.bottom < -120 || b.top > H + 120) return false;
    const u = Math.max(w.R[0] / b.width, w.R[1] / b.height); s.u = u; cam.fov = 2 * Math.atan(u * H / 15) * 180 / Math.PI; cam.aspect = W / H;
    cam.setViewOffset(W, H, W / 2 - (b.left + b.width / 2), H / 2 - (b.top + b.height / 2), W, H); cam.updateMatrixWorld(); if (w.place) w.place(u * b.width, u * b.height); w.away = clamp((b.top + b.height / 2 - H / 2) / H, -1, 1); return true; };
  let last = 0, time = 0, keyed = null;
  const light = (s, dt) => { const w = s.w, b = s.b; let full, x = mouse.cx, y = mouse.cy;
    if (w === hero) {                                        // nur das Objekt unter dem Zeiger
      let hot = -1; const z = links.findIndex(a => a.matches(':hover,:focus-visible')); if (z >= 0) hot = z;
      else if (hover && s.over) { const lx = (x - b.left - b.width / 2) * s.u * 2, ly = (b.top + b.height / 2 - y) * s.u * 2; let best = 1e9; hero.items.forEach((h, i) => { const d = Math.hypot(lx - h.position.x, (ly - h.position.y) * .8); if (d < best) { best = d; hot = i; } }); if (best > hero.col * .52) hot = -1; }
      else if (!hover && !calm) hot = Math.floor(time / 2.2) % P.length;
      if (hot !== hero.hot) { if (hot >= 0) { hero.old = {x: w.px, y: w.py, on: w.on}; w.on = 0; hero.at = hot; } hero.hot = hot; for (const l of [links, pools]) l.forEach((a, i) => a.classList.toggle('lit', i === hot)); }
      const hb = pools[0].parentElement.getBoundingClientRect(), key = [b.width, b.height, b.top - hb.top].join(); if (key !== hero.key) { hero.key = key; hero.items.forEach((o, i) => { const c = pools[i].style; c.left = b.left - hb.left + b.width / 2 + o.position.x / s.u / 2 + 'px'; c.top = b.top - hb.top + b.height / 2 - o.position.y / s.u / 2 + 'px'; c.setProperty('--d', hero.col / s.u / 2 * (wideQ.matches ? 2.1 : 1.9) + 'px'); }); }
      w.live = hot >= 0; const h = hero.items[Math.max(0, hero.at ?? 0)]; w.px = b.left + b.width / 2 + h.position.x / s.u / 2; w.py = b.top + b.height / 2 - h.position.y / s.u / 2; full = hero.col / s.u / 4 + 26;
    } else {
      const live = hover ? s.over || s.zone.matches(':focus-within') : Math.abs(w.away) < .34; if (live && !w.live && w.on < .05) { w.px = s.over ? x : b.left + b.width / 2; w.py = s.over ? y : b.top + b.height / 2; } w.live = live;
      if (live !== s.was) { s.was = live; s.sec.classList.toggle('live', live); } full = Math.hypot(b.width, b.height) * .78 + 60;
      if (w.live && s.over) { w.px += (x - w.px) * ease(dt, 5); w.py += (y - w.py) * ease(dt, 5); }
    }
    w.on += ((w.live ? 1 : 0) - w.on) * ease(dt, w.live ? (w === hero ? 7 : 3.6) : 5);
    U.spot.value.set(w.px * dpr, (H - w.py) * dpr, w.on < .01 ? -60 : w.on * full, dpr); const o = w === hero && w.old; if (o) o.on -= o.on * ease(dt, 6); U.old.value.set(o ? o.x * dpr : 0, o ? (H - o.y) * dpr : 0, o && o.on > .01 ? o.on * full : -60, dpr); U.lift.value = w === hero ? .25 : .4; if (s.tint) U.tint.value.fromArray(s.tint);
    const tx = s.over ? clamp((x - b.left) / b.width * 2 - 1, -1, 1) : 0, ty = s.over ? clamp((y - b.top) / b.height * 2 - 1, -1, 1) : 0; w.tx += (tx - w.tx) * ease(dt, 4); w.ty += (ty - w.ty) * ease(dt, 4);
    if (w !== hero) { w.root.rotation.y = (w.base || 0) + w.tx * w.tilt + (calm ? 0 : w.away * .5); w.root.rotation.x = (w.pitch || 0) + w.ty * w.tilt * .45; }
  };
  const frame = dt => { time += dt; gl.clear();
    for (const s of stages) if (aimCam(s)) { light(s, dt); s.w.scene.updateMatrixWorld(true); if (s.w.plane && s.over) { const p = onPlane(s.w, mouse.cx, mouse.cy); if (p) { s.w.gx = p.x; s.w.gy = p.y; s.w.aim?.(p.x); } } s.w.tick(time, dt, s.w); gl.clearDepth(); gl.render(s.w.scene, cam); } };
  const loop = now => { const dt = Math.min((now - last) / 1000, .04); last = now; frame(dt); requestAnimationFrame(loop); };
  if (location.hash !== '#standbild') requestAnimationFrame(loop); else window.frame = frame;
  document.fonts?.load('560 40px Archivo').then(() => all.forEach(w => w.repaint?.())).catch(() => {});

  const move = e => { mouse.cx = e.clientX; mouse.cy = e.clientY; mouse.x = e.clientX / W * 2 - 1; mouse.y = 1 - e.clientY / H * 2; for (const s of stages) { const z = s.zone.getBoundingClientRect(); if (s.sec) { const q = s.sec.getBoundingClientRect(); s.sec.style.setProperty('--mx', e.clientX - q.left + 'px'); s.sec.style.setProperty('--my', e.clientY - q.top + 'px'); } s.over = e.clientX > z.left && e.clientX < z.right && e.clientY > z.top && e.clientY < z.bottom; } };
  addEventListener('pointermove', move, {passive: true}); addEventListener('pointerdown', move, {passive: true}); document.documentElement.addEventListener('pointerleave', () => stages.forEach(s => s.over = false));
  addEventListener('scroll', () => { if (mouse.cx >= 0 && hover) move({clientX: mouse.cx, clientY: mouse.cy}); }, {passive: true});
  if (!hover) for (const n of ['pointerup', 'pointercancel']) addEventListener(n, () => stages.forEach(s => s.over = false));
  for (const s of stages) {
    if (s.w.press) s.el.addEventListener('click', e => { aimCam(s); const p = onPlane(s.w, e.clientX, e.clientY); if (p) s.w.press(p.x); });
    if (s.w === hero) s.el.addEventListener('click', e => { aimCam(s); const lx = (e.clientX - s.b.left - s.b.width / 2) * s.u * 2, ly = (s.b.top + s.b.height / 2 - e.clientY) * s.u * 2; let i = -1, best = hero.col * .52; hero.items.forEach((h, n) => { const d = Math.hypot(lx - h.position.x, ly - h.position.y); if (d < best) { best = d; i = n; } }); if (i >= 0) links[i].click(); });
  }
}
}
