/* Fribchol: 3D-Figuren und Szenen. Für ein neues Projekt musst du hier nichts ändern,
   das geht alles in projekte.js. Wer eine eigene 3D-Szene bauen will, ergänzt SZENEN. */
{
const T = THREE, mouse = {x: 0, y: 0, cx: -1, cy: -1};
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches, hover = matchMedia('(hover:hover)').matches;
const rnd = (a, b) => a + Math.random() * (b - a), clamp = T.MathUtils.clamp, ease = (dt, k) => 1 - Math.exp(-dt * k);

/* Lichtkreis unter dem Zeiger: wird in jedes Material eingesetzt */
const U = {old: {value: new T.Vector4(0, 0, -60, 1)}, spot: {value: new T.Vector4(0, 0, 0, 1)}, lift: {value: .4}, tint: {value: new T.Vector3(1, 1, 1)}};   // x, y, Radius, Pixeldichte
const SPOT = `
  float sd = length(gl_FragCoord.xy - spot.xy) / spot.w;
  float on = max(1. - smoothstep(spot.z - 46., spot.z, sd), 1. - smoothstep(old.z - 46., old.z, length(gl_FragCoord.xy - old.xy) / old.w));
  float rim = smoothstep(spot.z - 30., spot.z - 10., sd) * (1. - smoothstep(spot.z - 10., spot.z, sd));
  float lum = dot(gl_FragColor.rgb, vec3(.3, .59, .11));
  vec3 duo = mix(mix(tint * .13, tint, smoothstep(0., .62, lum)), vec3(1.), smoothstep(.6, 1., lum) * .8);
  gl_FragColor.rgb = mix(mix(duo, gl_FragColor.rgb, .12), gl_FragColor.rgb * 1.08, on) + rim * lift;`;
const patch = m => { m.onBeforeCompile = s => { s.uniforms.spot = U.spot; s.uniforms.old = U.old; s.uniforms.lift = U.lift; s.uniforms.tint = U.tint;
  s.fragmentShader = 'uniform vec3 tint; uniform vec4 spot, old; uniform float lift;\n' + s.fragmentShader.replace('#include <dithering_fragment>', '#include <dithering_fragment>' + SPOT); }; return m; };

/* Bausteine */
const mat = (color, rough = .4, metal = 0, more = {}) => patch(new T.MeshStandardMaterial({color, roughness: rough, metalness: metal, ...more}));
const flat = o => patch(new T.MeshBasicMaterial({toneMapped: false, ...o}));
const mesh = (geo, m, x = 0, y = 0, z = 0) => { const o = new T.Mesh(geo, m); o.position.set(x, y, z); if (m.isMeshStandardMaterial && !m.transparent) o.castShadow = o.receiveShadow = true; return o; };
const box = (w, h, d, r, m, x, y, z) => mesh(new T.RoundedBoxGeometry(w, h, d, 4, r), m, x, y, z);
const ball = (r, m, x, y, z, s = 40) => mesh(new T.SphereGeometry(r, s, s / 2), m, x, y, z);
const cyl = (a, b, h, m, x, y, z, s = 36) => mesh(new T.CylinderGeometry(a, b, h, s), m, x, y, z);
const group = (...kids) => { const g = new T.Group(); if (kids.length) g.add(...kids.flat()); return g; };
const extrude = (s, d, b) => new T.ExtrudeGeometry(s, {depth: d, bevelEnabled: true, bevelSize: b, bevelThickness: b, bevelSegments: 5, curveSegments: 32});
function screen(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8;
  t.paint = (...a) => { const g = c.getContext('2d'); g.clearRect(0, 0, w, h); draw(g, w, h, ...a); t.needsUpdate = true; };
  return t;
}
const font = (g, size, weight = 560) => g.font = `${weight} ${size}px Archivo,sans-serif`;
const card = (g, x, y, w, h, r, c) => { g.fillStyle = c; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); };
function phone(tex) {
  const s = new T.Shape(), w = 2.06, h = 4.36, r = .2; s.absarc(w / 2 - r, h / 2 - r, r, 0, Math.PI / 2); s.absarc(r - w / 2, h / 2 - r, r, Math.PI / 2, Math.PI); s.absarc(r - w / 2, r - h / 2, r, Math.PI, Math.PI * 1.5); s.absarc(w / 2 - r, r - h / 2, r, Math.PI * 1.5, Math.PI * 2);
  const geo = new T.ShapeGeometry(s, 10), p = geo.attributes.position, uv = geo.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / w + .5, p.getY(i) / h + .5);
  const steel = mat(0x8c929b, .22, .95);
  return group(box(2.24, 4.54, .2, .1, steel), box(2.17, 4.47, .22, .1, mat(0x060708, .2, .3)), mesh(geo, flat({map: tex}), 0, 0, .1125), box(.03, .5, .07, .012, steel, 1.13, .7), box(.03, .3, .07, .012, steel, 1.13, 1.3));
}
const bars = (g, w, dark = '#fff') => { g.fillStyle = dark; font(g, 21, 600); g.textAlign = 'left'; g.fillText('22:40', 34, 44); g.globalAlpha = .9; for (let i = 0; i < 4; i++) g.fillRect(w - 104 + i * 9, 42 - i * 5 - 5, 6, i * 5 + 5); card(g, w - 62, 26, 30, 16, 4, dark); g.globalAlpha = 1; };
function world(R, setup) {
  const scene = new T.Scene(), root = new T.Group(); scene.add(root);
  const sun = new T.DirectionalLight(0xffffff, 2.5); sun.position.set(-4, 8, 8); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); sun.shadow.radius = 5; sun.shadow.bias = -.0006; sun.shadow.normalBias = .03;
  Object.assign(sun.shadow.camera, {left: -7, right: 7, top: 6, bottom: -6, near: 1, far: 28});
  const back = new T.DirectionalLight(0xffffff, 1.5); back.position.set(6, 3, -5);
  scene.add(sun, back);
  const w = setup(root, scene); return Object.assign(w, {scene, root, R, on: 0, live: false, px: 0, py: 0, tx: 0, ty: 0, tilt: .22, ...w});
}

/* Gegenstände */
const shieldShape = k => { const s = new T.Shape(); s.moveTo(0, 1.3 * k); s.bezierCurveTo(.4 * k, 1.05 * k, .75 * k, .95 * k, 1.05 * k, .95 * k); s.bezierCurveTo(1.1 * k, -.1 * k, .72 * k, -.9 * k, 0, -1.35 * k); s.bezierCurveTo(-.72 * k, -.9 * k, -1.1 * k, -.1 * k, -1.05 * k, .95 * k); s.bezierCurveTo(-.75 * k, .95 * k, -.4 * k, 1.05 * k, 0, 1.3 * k); return s; };
function shieldModel() {
  const rim = shieldShape(1), hole = shieldShape(.84); rim.holes.push(hole);
  const g = group(mesh(extrude(rim, .2, .035), mat(0xc4d2e6, .2, .9)), mesh(extrude(shieldShape(.82), .06, .03), mat(0x1558c9, .28, .45), 0, 0, .05), mesh(extrude(shieldShape(.4), .06, .03), mat(0xdfe9f7, .2, .8), 0, .02, .16));
  g.children.forEach(o => o.position.z -= .1); return g;
}
function padlock() {
  const steel = mat(0xdfe4ea, .16, 1), body = mat(0x12a98c, .28, .45), dark = mat(0x0a0c10, .5, .3);
  const sh = mesh(new T.TorusGeometry(.6, .13, 20, 48, Math.PI), steel, 0, .55); for (const x of [-.6, .6]) sh.add(cyl(.13, .13, .8, steel, x, -.4));
  const key = cyl(.27, .27, .06, steel, 0, -.42, .36); key.rotation.x = Math.PI / 2;
  const g = group(sh, box(1.85, 1.5, .66, .12, body, 0, -.5), key, box(.07, .28, .05, .02, dark, 0, -.42, .39)); g.shackle = sh; return g;
}
const PAL = [['#a9a6a3', '#7f7b78'], ['#d9d5cc', '#aaa498'], ['#d98a5a', '#a9562f'], ['#e6c48a', '#c08f4b'], ['#4f9be0', '#2b62ae'], ['#d8674a', '#983a28'], ['#ecd29a', '#cda264']];
const planetMat = PAL.map(([a, b], i) => {
  const t = screen(512, 256, (g, w, h) => {
    g.fillStyle = a; g.fillRect(0, 0, w, h);
    if (i === 3 || i === 6) for (let y = 0; y < h; y += 3) { g.globalAlpha = .12 + .5 * Math.abs(Math.sin(y * .09) * Math.sin(y * .031 + 1)); g.fillStyle = b; g.beginPath(); g.moveTo(0, y); for (let x = 0; x <= w; x += 16) g.lineTo(x, y + Math.sin(x / w * Math.PI * 6 + y * .08) * 2.4); g.lineTo(w, y + 5); g.lineTo(0, y + 5); g.fill(); }
    else for (let k = 0; k < 260; k++) { const x = rnd(0, w), y = rnd(0, h), r = rnd(3, i < 2 ? 16 : 34); for (const o of [-w, 0, w]) { const q = g.createRadialGradient(x + o, y, 0, x + o, y, r); q.addColorStop(0, k % 4 ? b : a); q.addColorStop(1, b + '00'); g.globalAlpha = .34; g.fillStyle = k % 4 ? q : a + '55'; g.fillRect(x + o - r, y - r, 2 * r, 2 * r); } }
  }); t.paint(); return patch(new T.MeshStandardMaterial({map: t, roughness: .62}));
});
const sphere = new T.SphereGeometry(1, 48, 28), ringGeo = new T.RingGeometry(1.25, 1.95, 96), eyeW = mat(0xf4f5f5, .18), eyeD = mat(0x101216, .12);
{ const p = ringGeo.attributes.position, uv = ringGeo.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, (Math.hypot(p.getX(i), p.getY(i)) - 1.25) / .7, .5); }
const ringTex = screen(256, 4, (g, w, h) => { for (let x = 0; x < w; x++) { const q = x / w, a = q > .62 && q < .69 ? .05 : .45 + .5 * Math.abs(Math.sin(x * .13) * Math.cos(x * .047)); g.fillStyle = `rgba(226,204,160,${a})`; g.fillRect(x, 0, 1, h); } }); ringTex.paint();
const ringMat = patch(new T.MeshStandardMaterial({map: ringTex, transparent: true, side: T.DoubleSide, roughness: .7, depthWrite: false}));
function saturn() { const r = mesh(ringGeo, ringMat); r.rotation.x = -1.2; const g = group(mesh(sphere, planetMat[6]), r); g.rotation.z = -.32; return g; }
function eyed(level) {                                        // Planado-Planet: Augen folgen dem Zeiger
  const g = group(mesh(sphere, planetMat[level])); g.eyes = [];
  for (const x of [-.27, .27]) { const e = group(mesh(sphere, eyeW), mesh(sphere, eyeD)); e.children[0].scale.set(1, 1.1, .45); e.children[1].scale.set(.52, .58, .2); e.children[1].position.z = .32; e.position.set(x, .12, .92); e.scale.setScalar(.17); e.children.forEach(o => o.castShadow = false); g.add(e); g.eyes.push(e); }
  const m = mesh(new T.TorusGeometry(.1, .016, 8, 20, Math.PI), eyeD, 0, -.16, .975); m.rotation.set(.12, 0, Math.PI); m.castShadow = false; g.add(m);
  return g;
}
function wheels(g, xs) {
  const rim = mat(0x24272c, .32, .85), hub = mat(0xd3d8df, .22, .95), out = [];
  for (const x of xs) for (const s of [-1, 1]) { const w = group(cyl(.2, .2, .09, rim), cyl(.12, .12, .11, hub, 0, 0, 0, 6)); w.position.set(x, .2, s * .42); w.rotation.x = Math.PI / 2; g.add(w); out.push(w); }
  return out;
}
const glassM = mat(0x0e1a26, .08, .7), roofM = mat(0x5a6068, .4, .7), chassis = mat(0x191b1f, .45, .6), trim = mat(0xe9e6de, .4);
function loco() {
  const red = mat(0xb01224, .26, .25);
  const g = group(box(2.7, .74, .96, .09, red, 0, .7), box(1.95, .5, .9, .09, red, 0, 1.2), box(2.72, .05, .98, .02, trim, 0, .78), box(2.6, .2, .88, .04, chassis, 0, .27), box(1.7, .07, .66, .03, roofM, 0, 1.47), box(.5, .1, .4, .03, roofM, .5, 1.54));
  for (const s of [-1, 1]) {
    g.add(box(.05, .26, .74, .02, glassM, s * .965, 1.24));
    for (const x of [-.62, 0, .62]) g.add(box(.42, .24, .04, .015, glassM, x, 1.24, s * .445));
    for (let i = 0; i < 7; i++) g.add(box(.05, .26, .02, .008, chassis, -.45 + i * .15, .62, s * .485));
    for (const z of [-.3, .3]) g.add(ball(.065, flat({color: 0xfff3c4}), s * 1.35, .64, z, 14));
  }
  g.wheels = wheels(g, [-.92, -.4, .4, .92]);
  for (const [y, a] of [[1.68, 1.05], [1.98, -1.05]]) for (const z of [-.2, .2]) { const r = cyl(.016, .016, .6, chassis, -.3, y, z, 8); r.rotation.z = a; g.add(r); }
  g.add(box(.05, .03, .8, .012, roofM, -.05, 2.14)); return g;
}
const brickNum = (n, c) => { const t = screen(256, 128, (g, w, h) => { font(g, 74, 640); g.textAlign = 'center'; g.fillStyle = c; g.fillText(n, w / 2, 92); }); t.paint(); return flat({map: t, transparent: true}); };
const blob = (() => { const t = screen(128, 128, (g, w) => { const q = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); q.addColorStop(0, 'rgba(0,0,0,.6)'); q.addColorStop(.45, 'rgba(0,0,0,.26)'); q.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = q; g.fillRect(0, 0, w, w); }); t.paint(); return new T.MeshBasicMaterial({map: t, transparent: true, depthWrite: false, toneMapped: false}); })();

/* Bild in eine Textur laden. Bis es da ist (oder wenn es fehlt), steht der Platzhalter. */
function picture(src, w, h, placeholder) {
  const t = screen(w, h, (g, w, h, img) => { if (!img) return placeholder(g, w, h); const k = Math.max(w / img.width, h / img.height); g.drawImage(img, (w - img.width * k) / 2, 0, img.width * k, img.height * k); });
  t.paint(); t.load = file => { if (!file || location.protocol === 'file:') return; const img = new Image(); img.onload = () => t.paint(img); img.src = file; }; t.load(src); return t;
}

/* Bausteine für Hopnado, Ringnado und Gatenado */
const arcGeo = (r, w, a, len, d) => { const s = new T.Shape(); s.absarc(0, 0, r + w, a, a + len, false); s.absarc(0, 0, r - w, a + len, a, true); const g = new T.ExtrudeGeometry(s, {depth: d, bevelEnabled: true, bevelSize: .015, bevelThickness: .02, bevelSegments: 2, curveSegments: Math.max(4, Math.ceil(len * 14))}); g.translate(0, 0, -d / 2); return g; };
const ringFlat = (a, b) => { const g = new T.RingGeometry(a, b, 48); g.rotateX(-Math.PI / 2); return g; };
function hopBlock(color, w) {
  const top = w * .17, m = mat(color, .3, .1), light = mat(0xf7f9fb, .35), g = group(box(w, w * .32, w, w * .08, m, 0, 0, 0));
  for (const [a, b] of [[.3, .39], [0.001, .15]]) { const r = mesh(ringFlat(a * w, b * w), light, 0, top - w * .008, 0); r.castShadow = false; g.add(r); } g.m = m; return g;
}
const swirl = screen(512, 256, (g, w, h) => { g.fillStyle = '#16c8e6'; g.fillRect(0, 0, w, h); g.lineWidth = 26; for (const [o, c] of [[0, '#f4fbff'], [w / 2, '#7b5cff']]) { g.strokeStyle = c; for (const q of [-w, 0, w]) { g.beginPath(); for (let y = -10; y <= h + 10; y += 8) g.lineTo(o + q + y * 1.5, y); g.stroke(); } } }); swirl.paint();
const swirlMat = patch(new T.MeshStandardMaterial({map: swirl, roughness: .22}));
const hopBall = r => { const b = mesh(sphere, swirlMat); b.scale.setScalar(r); return b; };
function gateModel(color, w, h) {
  const post = mat(color, .3, .3), g = group(box(.09, h, .09, .03, post, -w / 2, 0), box(.09, h, .09, .03, post, w / 2, 0), box(w + .09, .1, .1, .03, post, 0, h / 2)), p = new T.Mesh(new T.PlaneGeometry(w - .08, h - .05), flat({color, transparent: true, opacity: .42, side: T.DoubleSide, depthWrite: false}));
  p.position.y = -.02; g.add(p); return g;
}
const figBody = new T.CapsuleGeometry(.062, .11, 6, 14), figHead = new T.SphereGeometry(.066, 18, 12); figBody.translate(0, .12, 0); figHead.translate(0, .29, 0);
const figure = c => { const m = mat(c, .35, .05); return group(mesh(figBody, m), mesh(figHead, m)); };

/* 3D-Figuren für den Startbildschirm: rest = Drehung in Ruhe */
const SYMBOLE = {
  schild() { const g = shieldModel(); g.scale.setScalar(.92); return {g, rest: -.42}; },
  schloss() { const g = padlock(); g.scale.setScalar(.84); g.position.y = -.02; return {g, rest: .42}; },
  steine() {
    const g = group(); [[-.53, 0, 0x1f8fd6, 3], [.53, 0, 0x1f8fd6, 5], [-.53, .52, 0x18b368, 8], [.53, .52, 0xe0a51c, 2]].forEach(([x, y, c, n]) => g.add(box(1, .46, .5, .06, mat(c, .3, .1), x, y + .25, 0), mesh(new T.PlaneGeometry(.8, .4), brickNum(n, '#0a1018'), x, y + .25, .256)));
    const bar = mesh(new T.CapsuleGeometry(.11, 1.3, 8, 24), mat(0x18dfe8, .2, .2), 0, -.95, .2); bar.rotation.z = Math.PI / 2; g.add(bar, ball(.17, mat(0xf6f7f8, .12), .38, -.42, .2)); return {g, rest: -.3};
  },
  planet() { const g = saturn(); g.scale.setScalar(.78); return {g, rest: 0}; },
  lok() { const g = loco(); g.scale.setScalar(.78); g.position.y = -.82; return {g: group(g), rest: .62}; },
  huepfball() {
    const g = group(); [[-.72, -1.02, 0x22c3dd], [.02, -.72, 0xff4f93], [.76, -.42, 0xffa52e]].forEach(([x, y, c], i) => { const b = hopBlock(c, .84); b.position.set(x, y, -i * .25 + .2); g.add(b); });
    const b = hopBall(.34); b.position.set(-.02, .42, .1); g.add(b); return {g, rest: -.3};
  },
  ringe() {
    const g = group(), cs = [0x18e6ef, 0x7c6bff, 0xff4f93]; [[.5, .4, 4.6], [.84, 2.3, 4.9], [1.18, 4.1, 5.1]].forEach(([r, a, l], i) => g.add(mesh(arcGeo(r, .09, a, l, .16), mat(cs[i], .25, .15, {emissive: cs[i], emissiveIntensity: .25}))));
    g.add(ball(.17, mat(0xf6f8fa, .12), 0, 0, .1)); return {g, rest: -.45};
  },
  tore() {
    const g = group(gateModel(0x2f8dff, 1.8, 2.1)), l = mesh(new T.PlaneGeometry(2, 1), brickNum('×2', '#ffffff'), 0, .2, .06); g.children[0].position.y = -.05; l.position.y = .48; g.add(l);
    [[-.5, .5], [0, .62], [.5, .5], [-.25, .95], [.25, .95]].forEach(([x, z]) => { const f = figure(0x3d9bff); f.scale.setScalar(2.1); f.position.set(x, -1.02, z); g.add(f); }); return {g, rest: -.4};
  },
  icon(p) {
    const t = picture(p.icon, 512, 512, (g, w, h) => { const q = g.createLinearGradient(0, 0, w, h); q.addColorStop(0, p.ton.akzent); q.addColorStop(1, p.ton.farbe); g.fillStyle = q; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; g.textAlign = 'center'; font(g, 300, 640); g.fillText((p.kurzname || '?')[0], w / 2, 364); });
    const s = new T.Shape(), a = .86, r = .36; s.absarc(a - r, a - r, r, 0, Math.PI / 2); s.absarc(r - a, a - r, r, Math.PI / 2, Math.PI); s.absarc(r - a, r - a, r, Math.PI, Math.PI * 1.5); s.absarc(a - r, r - a, r, Math.PI * 1.5, Math.PI * 2);
    const geo = new T.ShapeGeometry(s, 16), v = geo.attributes.position, uv = geo.attributes.uv; for (let i = 0; i < v.count; i++) uv.setXY(i, v.getX(i) / a / 2 + .5, v.getY(i) / a / 2 + .5);
    const slab = mesh(extrude(s, .22, .06), mat(p.ton.farbe, .3, .5), 0, 0, -.17); return {g: group(slab, mesh(geo, flat({map: t}), 0, 0, .115)), rest: -.38};
  }
};

/* Szenen für die Projektseiten. ui liefert Textzeile, Knöpfe und Regler. */
const SZENEN = {};

/* Handy mit Screenshots: passt für jede neue App */
SZENEN.handy = (ui, p) => world([2.6, 2.7], root => {
  const files = p.bilder || []; let at = 0, turn = 0;
  const tex = picture(files[0], 618, 1308, (g, w, h) => { const q = g.createLinearGradient(0, 0, w, h); q.addColorStop(0, p.ton.hell); q.addColorStop(1, p.ton.dunkel); g.fillStyle = q; g.fillRect(0, 0, w, h); bars(g, w); g.fillStyle = '#fff'; g.textAlign = 'center'; let z = 74; do font(g, z -= 4, 600); while (g.measureText(p.kurzname).width > w - 90 && z > 24); g.fillText(p.kurzname, w / 2, h / 2); });
  const ph = phone(tex); ph.scale.setScalar(1.12); root.add(ph);
  if (files.length > 1) { const next = d => { at = (at + d + files.length) % files.length; tex.load(files[at]); turn = .5 * d; ui.out.textContent = `Bild ${at + 1} von ${files.length}`; }; ui.out.textContent = `Bild 1 von ${files.length}`; ui.button('Zurück', () => next(-1)); ui.button('Weiter', () => next(1)); }
  return {tilt: .4, repaint: () => { if (!files.length || location.protocol === 'file:') tex.paint(); }, tick(t, dt, w) { turn *= Math.exp(-dt * 5); w.base = -.34; ph.rotation.y = turn; root.position.y = calm ? 0 : Math.sin(t * .7) * .04; }};
});

/* CallBlocker */
SZENEN.anrufschutz = ui => world([3.1, 2.95], root => {
  let blocked = 0, mode = 'idle', back = 0;
  const tex = screen(618, 1308, (g, w, h) => {
    g.fillStyle = '#0a1120'; g.fillRect(0, 0, w, h); const q = g.createLinearGradient(0, 0, w, 420); q.addColorStop(0, '#1c6fe0'); q.addColorStop(1, '#0a2a66'); g.fillStyle = q; g.fillRect(0, 0, w, 430); bars(g, w);
    g.save(); g.translate(w / 2, 238); g.scale(96, -96); g.beginPath(); const p = shieldShape(1).getPoints(20); p.forEach((v, i) => i ? g.lineTo(v.x, v.y) : g.moveTo(v.x, v.y)); g.fillStyle = '#fff'; g.fill(); g.restore();
    g.strokeStyle = mode === 'no' ? '#e5304a' : '#1558c9'; g.lineWidth = 15; g.lineCap = g.lineJoin = 'round'; g.beginPath(); if (mode === 'no') { g.moveTo(278, 204); g.lineTo(340, 266); g.moveTo(340, 204); g.lineTo(278, 266); } else { g.moveTo(268, 238); g.lineTo(300, 270); g.lineTo(354, 208); } g.stroke();
    g.fillStyle = '#fff'; g.textAlign = 'left'; font(g, 40, 620); g.fillText(mode === 'no' ? 'Anruf blockiert' : mode === 'ok' ? 'Anruf erlaubt' : 'Schutz aktiv', 44, 510);
    g.fillStyle = '#93a3bf'; font(g, 28, 420); g.fillText(mode === 'no' ? 'Unbekannte Nummer' : mode === 'ok' ? 'Aus deinen Kontakten' : 'Unbekannte werden geprüft', 44, 556);
    card(g, 36, 604, 263, 190, 22, '#152038'); card(g, 319, 604, 263, 190, 22, '#152038'); g.fillStyle = '#fff'; font(g, 66, 600); g.fillText(blocked, 62, 696); g.fillText('3', 345, 696); g.fillStyle = '#93a3bf'; font(g, 25, 420); g.fillText('blockiert', 62, 746); g.fillText('Länder gesperrt', 345, 746);
    [['Nur Kontakte', 1], ['Hauptschutz', 1], ['Ländersperre', 1]].forEach(([s, on], i) => { const y = 822 + i * 124; card(g, 36, y, 546, 104, 22, '#152038'); g.fillStyle = '#fff'; font(g, 31, 520); g.fillText(s, 62, y + 63); card(g, 478, y + 30, 78, 44, 22, on ? '#3f8cff' : '#39455e'); g.fillStyle = '#fff'; g.beginPath(); g.arc(534, y + 52, 16, 0, 7); g.fill(); });
  }); tex.paint();
  const ph = phone(tex); ph.scale.setScalar(.9); root.add(ph);
  const hits = Array.from({length: 4}, () => new T.Vector4(0, 1, 0, 9)), pw = {value: 0};
  const shell = new T.ShaderMaterial({transparent: true, depthWrite: false, uniforms: {hits: {value: hits}, pw, spot: U.spot, old: U.old, lift: U.lift, tint: U.tint},
    vertexShader: 'varying vec3 n,v,p;void main(){p=normalize(position);n=normalize(normalMatrix*normal);vec4 q=modelViewMatrix*vec4(position,1.);v=normalize(-q.xyz);gl_Position=projectionMatrix*q;}',
    fragmentShader: `varying vec3 n,v,p;uniform vec3 tint;uniform vec4 hits[4],spot,old;uniform float pw,lift;
      void main(){float f=pow(1.-abs(dot(normalize(n),normalize(v))),3.),w=0.;
      for(int i=0;i<4;i++){float d=acos(clamp(dot(p,hits[i].xyz),-1.,1.)),t=hits[i].w;w+=exp(-pow((d-t*1.5)*7.,2.))*exp(-t*1.9)+exp(-d*7.)*exp(-t*3.);}
      float g=smoothstep(.965,1.,abs(sin(p.y*22.)))*.10*(.4+pw);
      gl_FragColor=vec4(mix(vec3(.3,.62,1.),vec3(1.),min(w,.6)),min(f*(.5+pw*.25)+g*(1.+w*4.)+w*.55,.9));${SPOT}}`});
  const dome = new T.Mesh(new T.SphereGeometry(2.55, 80, 56), shell); dome.renderOrder = 3; root.add(dome);
  const red = flat({color: 0xff4058}), green = flat({color: 0x37e08c}), tailR = flat({color: 0xff4058, transparent: true, opacity: .35, depthWrite: false}), tailG = flat({color: 0x37e08c, transparent: true, opacity: .35, depthWrite: false}), tg = new T.ConeGeometry(.075, 1.1, 14); tg.translate(0, .55, 0);
  const calls = []; let n = 0, next = 1.2; const up = new T.Vector3(0, 1, 0);
  const send = ok => { const q = rnd(0, 6.28), dir = new T.Vector3(Math.cos(q), Math.sin(q) * .8, rnd(.35, .9)).normalize(), g = group(ball(.085, ok ? green : red, 0, 0, 0, 18), mesh(tg, ok ? tailG : tailR)); g.position.copy(dir).multiplyScalar(5.8); g.v = dir.clone().multiplyScalar(-5.2); g.ok = ok; root.add(g); calls.push(g); };
  const show = (m, text) => { mode = m; tex.paint(); ui.out.textContent = text; back = 2; };
  ui.out.textContent = 'Schutz ist aktiv'; ui.button('Spam-Anruf', () => { send(false); next = 5; }); ui.button('Anruf aus Kontakten', () => { send(true); next = 5; });
  return {repaint: () => tex.paint(), tick(t, dt, w) {
    pw.value = w.on; if (!calm && (next -= dt) < 0) { send(Math.random() < .22); next = rnd(1.8, 3.4); }
    if (back > 0 && (back -= dt) <= 0) { mode = 'idle'; tex.paint(); }
    ph.rotation.y = -.42 + (calm ? 0 : Math.sin(t * .4) * .08); ph.rotation.x = .05; hits.forEach(h => h.w += dt);
    for (let i = calls.length; i--;) { const c = calls[i]; c.position.addScaledVector(c.v, dt); c.quaternion.setFromUnitVectors(up, c.v.clone().normalize().negate()); const r = c.position.length();
      if (!c.hit && r < 2.6) { c.hit = true; const l = dome.worldToLocal(root.localToWorld(c.position.clone())).normalize(); hits[n++ % 4].set(l.x, l.y, l.z, 0);
        if (!c.ok) { blocked++; const nn = c.position.clone().normalize(); c.v.reflect(nn.addScalar(rnd(-.25, .25)).normalize()).multiplyScalar(.75); show('no', 'Spam-Anruf blockiert'); } }
      if (c.ok && r < .6) { show('ok', 'Kontakt durchgestellt'); root.remove(c); calls.splice(i, 1); continue; }
      if (c.hit && !c.ok) { c.scale.multiplyScalar(1 - dt * 1.6); if (r > 5 || c.scale.x < .08) { root.remove(c); calls.splice(i, 1); } } }
  }};
});

/* AppBlocker */
SZENEN.zeitlimit = ui => world([2.9, 2.75], root => {
  let left = 40, k = 0;
  const tex = screen(618, 1308, (g, w, h) => {
    g.fillStyle = '#0c1220'; g.fillRect(0, 0, w, h); bars(g, w); g.textAlign = 'left'; g.fillStyle = '#93a3bf'; font(g, 29, 440); g.fillText('Heute verbleibend', 46, 132); g.fillStyle = left ? '#fff' : '#ff6376'; font(g, 96, 580); g.fillText(left ? left + ' min' : 'Gesperrt', 42, 232);
    card(g, 46, 276, w - 92, 14, 7, '#232e47'); if (left) card(g, 46, 276, Math.max(14, (w - 92) * left / 60), 14, 7, '#3fe0c0');
  });
  const ph = phone(tex); ph.scale.setScalar(1.14); root.add(ph);
  const cols = [0x2f6fe4, 0xd93d72, 0x1f9d73, 0x7a55d6, 0xd9922a, 0x2795b8, 0xc9404a, 0x4656c7, 0x2ba38f], off = new T.Color(0x2a3040), white = mat(0xf2f4f7, .3);
  const tri = new T.Shape([new T.Vector2(-.08, -.12), new T.Vector2(.13, 0), new T.Vector2(-.08, .12)]);
  const glyph = [() => group(mesh(new T.TorusGeometry(.115, .022, 10, 32), white), ball(.035, white, 0, 0, 0, 12)), () => group(mesh(extrude(tri, .02, .012), white)), () => group(box(.27, .17, .035, .015, white, 0, .02), box(.07, .1, .035, .01, white, -.06, -.08)), () => group(...[[-.09, .14], [0, .26], [.09, .19]].map(([x, h]) => box(.05, h, .035, .012, white, x, h / 2 - .13)))];
  const tiles = cols.map((c, i) => { const m = mat(c, .32, .15), b = group(box(.58, .58, .16, .075, m), glyph[i % 4]()); b.children[1].position.z = .09; b.m = m; b.c = new T.Color(c); b.position.set((i % 3 - 1) * .74, .62 - Math.floor(i / 3) * .82, .3); root.add(b); return b; });
  const lock = padlock(); root.add(lock);
  const used = ui.range('Genutzte Zeit', 0, 60, 20), set = () => { left = 60 - used.value; tex.paint(); ui.out.textContent = left ? `Noch ${left} Minuten` : 'Limit erreicht, Apps gesperrt'; }; used.oninput = set; set();
  return {repaint: () => tex.paint(), tick(t, dt, w) {
    root.position.y = calm ? 0 : Math.sin(t * .7) * .03; w.base = .38; const on = Math.ceil(left / 60 * 9);
    tiles.forEach((b, i) => { const live = i < on; b.m.color.lerp(live ? b.c : off, ease(dt, 7)); const z = live ? .3 + w.on * (.34 + .1 * Math.sin(t * 1.2 + i * 1.1)) : .17; b.position.z += (z - b.position.z) * ease(dt, 7); });
    k += ((left ? 0 : 1) - k) * ease(dt, 8); lock.visible = k > .02; lock.scale.setScalar(.01 + k * 1.02); lock.position.set(0, -.18, .95 + (1 - k) * 2); lock.shackle.position.y = .55 + (1 - clamp(k * 1.7 - .7, 0, 1)) * .4;
  }};
});

/* Ballnado: Paddle, Ballstrom, nummerierte Steine */
SZENEN.ballnado = ui => world([3.2, 3.55], root => {
  const W = 2.5, top = 3.7, bot = -3.7, PY = -3.1, r = .105, board = group(); board.rotation.x = -.62; board.position.set(0, .1, 0); root.add(board);
  const frame = mat(0x5a67b8, .35, .2); board.add(box(.13, 7.5, .62, .04, frame, -W - .065, 0, .06), box(.13, 7.5, .62, .04, frame, W + .065, 0, .06), box(5.26, .13, .62, .04, frame, 0, top + .065, .06), box(5.2, 7.5, .1, .03, mat(0x1d2348, .55, .1), 0, 0, -.28));
  const cols = [0x2196dd, 0x18b368, 0xe5a91e, 0xe0525a], mats = cols.map(c => mat(c, .3, .1)), geo = new T.RoundedBoxGeometry(.84, .44, .4, 3, .05), lg = new T.PlaneGeometry(.72, .36), nums = {}, label = n => nums[n] ||= brickNum(n, '#08121c');
  const pad = mesh(new T.CapsuleGeometry(.12, 1.05, 10, 28), mat(0x17e2ea, .18, .15, {emissive: 0x0a7f86, emissiveIntensity: .7}), 0, PY, .02); pad.rotation.z = Math.PI / 2; board.add(pad);
  const bg = new T.SphereGeometry(r, 24, 16), bm = mat(0xf7f8fa, .15), sg = new T.BoxGeometry(.11, .11, .11), balls = [], bricks = [], bits = [];
  const fill = () => { for (let y = 0; y < 5; y++) for (let x = 0; x < 5; x++) { if (y === 2 && x === 2 || y === 4 && (x === 1 || x === 3)) continue; const b = group(mesh(geo, mats[y === 4 ? 3 : Math.floor(y / 2)]), new T.Mesh(lg, label(1))); b.children[1].position.z = .206; b.n = 1 + (x * 2 + y * 3) % 5; b.children[1].material = label(b.n); b.position.set((x - 2) * .95, 3.15 - y * .55, 0); b.scale.setScalar(.01); b.pop = 0; board.add(b); bricks.push(b); } };
  fill(); let queue = 0, gap = 0, idle = .4, score = 0, target = null, px = 0;
  const shoot = () => { queue = Math.min(14, 40 - balls.length); }; ui.button('Neue Bälle', shoot); ui.out.textContent = 'Das Paddle folgt Maus oder Finger'; ui.cursor = 'none';
  const step = dt => { for (const b of balls) { const p = b.position; p.x += b.vx * dt; p.y += b.vy * dt;
    if (Math.abs(p.x) > W - r) { p.x = Math.sign(p.x) * (W - r); b.vx = -Math.sign(p.x) * Math.abs(b.vx); }
    if (p.y > top - r) { p.y = top - r; b.vy = -Math.abs(b.vy); }
    if (b.vy < 0 && p.y < PY + .12 + r && p.y > PY - .1 && Math.abs(p.x - px) < .74) { const a = Math.PI / 2 - clamp((p.x - px) / .74, -1, 1) * .95 + rnd(-.08, .08); b.vx = Math.cos(a) * 5.6; b.vy = Math.sin(a) * 5.6; pad.pop = 1; }
    for (const k of bricks) { const dx = p.x - k.position.x, dy = p.y - k.position.y, ox = .42 + r - Math.abs(dx), oy = .22 + r - Math.abs(dy); if (ox <= 0 || oy <= 0) continue;
      if (ox < oy) { b.vx = Math.sign(dx) * Math.abs(b.vx); p.x += Math.sign(dx) * ox; } else { b.vy = Math.sign(dy) * Math.abs(b.vy); p.y += Math.sign(dy) * oy; }
      k.pop = 1; if (--k.n > 0) k.children[1].material = label(k.n); else { score++; ui.out.textContent = score === 1 ? '1 Stein zerstört' : score + ' Steine zerstört'; for (let i = 0; i < 7; i++) { const s = mesh(sg, k.children[0].material); s.position.copy(k.position); s.v = new T.Vector3(rnd(-1.6, 1.6), rnd(-1.6, 1.6), rnd(1, 3.4)); s.a = 1; board.add(s); bits.push(s); } board.remove(k); bricks.splice(bricks.indexOf(k), 1); }
      break; } } };
  return {tilt: .12, plane: board, aim: x => target = x, tick(t, dt, w) {
    if (!w.live) target = null; let go = target;
    if (go === null) { let low = null; for (const b of balls) if (b.vy < 0 && (!low || b.position.y < low.position.y)) low = b; go = low ? low.position.x + Math.sin(t * 2.3) * .4 : 0; }
    px += (clamp(go, -W + .7, W - .7) - px) * ease(dt, target === null ? 9 : 20); pad.position.x = px; pad.pop = (pad.pop || 0) * Math.exp(-dt * 10); pad.position.y = PY - pad.pop * .06;
    if (!queue && !balls.length && !calm && (idle -= dt) < 0) { shoot(); idle = .8; }
    if (queue && (gap -= dt) < 0) { queue--; gap = .075; const b = mesh(bg, bm, px, PY + .3, 0), a = Math.PI / 2 + .28; b.vx = Math.cos(a) * 5.6; b.vy = Math.sin(a) * 5.6; board.add(b); balls.push(b); }
    for (let i = 0; i < 3; i++) step(dt / 3);
    for (let i = balls.length; i--;) if (balls[i].position.y < bot + .15) { board.remove(balls[i]); balls.splice(i, 1); }
    for (const k of bricks) { k.pop *= Math.exp(-dt * 12); k.scale.setScalar(k.scale.x + (1 - k.scale.x) * ease(dt, 7)); k.position.z = -k.pop * .12; }
    for (let i = bits.length; i--;) { const s = bits[i]; s.v.z -= 7 * dt; s.position.addScaledVector(s.v, dt); s.rotation.x += dt * 6; s.rotation.y += dt * 4; s.scale.setScalar(s.a = Math.max(.01, s.a - dt * 1.3)); if (s.a <= .02) { board.remove(s); bits.splice(i, 1); } }
    if (!bricks.length) fill();
  }};
});

/* Planado: Kraftfeld mit leuchtender Vorderkante, wie in der 3D-Ansicht der App */
SZENEN.planado = ui => world([3.05, 3.4], root => {
  const W = 2.3, F = -2.95, H = 5.7, D = 1.3, R = [.33, .45, .6, .76, .94, 1.12, 1.3], ps = [], waves = []; let score = 0, wait = 0, blink = 2, flash = 0;
  const glow = flat({color: 0x9db4ff}), wall = o => flat({color: 0x5f78ff, transparent: true, opacity: o, side: T.DoubleSide, depthWrite: false}), side = wall(.13);
  const rod = (len, x, y, z, ax) => { const m = mesh(new T.CapsuleGeometry(.028, len, 6, 12), glow, x, y, z); if (ax) m.rotation[ax] = Math.PI / 2; root.add(m); };
  rod(H, -W, F + H / 2, D); rod(H, W, F + H / 2, D); rod(2 * W, 0, F, D, 'z');
  const thin = flat({color: 0x5468c8}); for (const x of [-W, W]) { root.add(cyl(.01, .01, H, thin, x, F + H / 2, -D, 8)); const d = cyl(.01, .01, 2 * D, thin, x, F, 0, 8); d.rotation.x = Math.PI / 2; root.add(d); } const bk = cyl(.01, .01, 2 * W, thin, 0, F, -D, 8); bk.rotation.z = Math.PI / 2; root.add(bk);
  const back = mesh(new T.PlaneGeometry(2 * W, H), mat(0x10163a, .9), 0, F + H / 2, -D), floor = mesh(new T.PlaneGeometry(2 * W, 2 * D), mat(0x18205a, .7), 0, F); floor.rotation.x = -Math.PI / 2; back.castShadow = floor.castShadow = false; root.add(back, floor);
  for (const x of [-W, W]) { const s = new T.Mesh(new T.PlaneGeometry(2 * D, H), side); s.position.set(x, F + H / 2, 0); s.rotation.y = Math.PI / 2; root.add(s); }
  const dash = group(); for (let i = 0; i < 13; i++) dash.add(box(.17, .018, .018, .006, thin, (i - 6) * .35, F + H * .86, D)); root.add(dash);
  const add = (l, x, y) => { const p = eyed(l); Object.assign(p, {l, r: R[l], vx: 0, vy: 0, s: .01, a: 0, age: 0}); p.position.set(x, y, 0); root.add(p); ps.push(p); return p; };
  [[5, -1], [3, .9], [4, 1.2], [2, -.1], [1, 1.9], [0, -1.9], [3, -1.4]].forEach(([l, x], i) => add(l, x, F + 1 + i * .8));
  const drop = x => { if (wait > 0) return; wait = .25; add(Math.floor(rnd(0, 3)), clamp(x ?? rnd(-1.5, 1.5), -W + .6, W - .6), F + H + .5); }; ui.button('Planet fallen lassen', () => drop()); ui.cursor = 'pointer';
  const sub = dt => {
    for (const p of ps) { p.vy -= 13 * dt; p.position.x += p.vx * dt; p.position.y += p.vy * dt; p.age += dt; }
    for (let it = 0; it < 4; it++) {
      for (let i = 0; i < ps.length; i++) for (let j = i + 1; j < ps.length; j++) { const a = ps[i], b = ps[j], dx = b.position.x - a.position.x, dy = b.position.y - a.position.y, d = Math.hypot(dx, dy) || .01, o = a.r + b.r - d; if (o <= 0 || a.dead || b.dead) continue;
        if (a.l === b.l && a.age > .15 && b.age > .15) { a.dead = b.dead = true; const n = add(Math.min(a.l + 1, 6), (a.position.x + b.position.x) / 2, (a.position.y + b.position.y) / 2); n.s = a.r; if (a.l === 6) n.dead = true; score += (a.l + 1) * 10; flash = 1; ui.out.textContent = score + ' Punkte';
          const g = mesh(new T.TorusGeometry(1, .012, 8, 80), flat({color: 0xd7e0ff, transparent: true}), n.position.x, n.position.y, n.r); g.scale.setScalar(a.r); root.add(g); waves.push(g); continue; }
        const nx = dx / d, ny = dy / d, ma = a.r * a.r, mb = b.r * b.r, s = ma + mb, q = o * .6; a.position.x -= nx * q * mb / s; a.position.y -= ny * q * mb / s; b.position.x += nx * q * ma / s; b.position.y += ny * q * ma / s;
        const v = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny; if (v < 0) { const im = -v * 1.08; a.vx -= nx * im * mb / s; a.vy -= ny * im * mb / s; b.vx += nx * im * ma / s; b.vy += ny * im * ma / s; } }
      for (const p of ps) { const q = p.position, m = W - p.r; if (Math.abs(q.x) > m) { q.x = Math.sign(q.x) * m; p.vx *= -.2; } if (q.y < F + p.r) { q.y = F + p.r; if (p.vy < 0) p.vy *= -.15; p.vx *= .985; } }
    }
    for (let i = ps.length; i--;) if (ps[i].dead) { root.remove(ps[i]); ps.splice(i, 1); }
  };
  for (let i = 0; i < 280; i++) sub(1 / 90); score = 0; ui.out.textContent = 'Klick ins Feld lässt einen Planeten fallen'; waves.splice(0).forEach(g => root.remove(g));
  return {plane: root, press: x => drop(x), tick(t, dt, w) {
    wait -= dt; w.base = -.2; w.pitch = .1; for (let i = 0; i < 2; i++) sub(dt / 2); if ((blink -= dt) < -.12) blink = rnd(2, 5);
    flash *= Math.exp(-dt * 4); glow.color.setRGB(.35 + flash * .6, .46 + flash * .5, 1); side.opacity = .07 + w.on * .07 + flash * .12;
    for (const p of ps) { p.vx *= .995; p.a += (clamp(-p.vx * .2, -.35, .35) - p.a) * ease(dt, 6); p.rotation.z = p.a; p.rotation.y = clamp((w.gx ?? 0) - p.position.x, -3, 3) * .13; p.rotation.x = -clamp((w.gy ?? 0) - p.position.y, -3, 3) * .1; p.s += (p.r - p.s) * ease(dt, 11); p.scale.setScalar(p.s); for (const e of p.eyes) e.scale.y = blink < 0 ? .02 : .17; }
    if (ps.some(p => p.age > 2.5 && p.position.y + p.r > F + H)) { ps.sort((a, b) => a.position.y - b.position.y); ps.splice(4).forEach(p => root.remove(p)); ui.out.textContent = 'Feld voll, neue Runde'; score = 0; }
    for (let i = waves.length; i--;) { const g = waves[i]; g.scale.multiplyScalar(1 + dt * 2.4); if ((g.material.opacity -= dt * 2) <= 0) { root.remove(g); waves.splice(i, 1); } }
  }};
});

/* Loksteuerung: Zug auf dem Oval, Tacho in der Mitte */
SZENEN.modellbahn = ui => world([5, 3.1], root => {
  const stageG = group(); stageG.rotation.x = .6; stageG.position.y = -.3; root.add(stageG);
  const A = 2.35, C = 2.05, at = u => { const L = 4 * A - 0 + 2 * Math.PI * C; let s = ((u % 1) + 1) % 1 * L; const st = 2 * A; if (s < st) return [-A + s, C, 0]; s -= st; const h = Math.PI * C; if (s < h) { const q = s / C; return [A + Math.sin(q) * C, Math.cos(q) * C, q]; } s -= h; if (s < st) return [A - s, -C, Math.PI]; s -= st; const q = s / C; return [-A - Math.sin(q) * C, -Math.cos(q) * C, Math.PI + q]; }, L = 4 * A + 2 * Math.PI * C;
  const plan = (k, y, h, m, b = .04) => { const s = new T.Shape(); s.absarc(A, 0, k, -Math.PI / 2, Math.PI / 2); s.absarc(-A, 0, k, Math.PI / 2, Math.PI * 1.5); const o = mesh(extrude(s, h, b), m); o.rotation.x = -Math.PI / 2; o.position.y = y; return o; };
  stageG.add(plan(C + .62, -.5, .26, mat(0x2c3138, .45, .4)));
  for (const d of [-.3, .3]) { const pts = Array.from({length: 180}, (_, i) => { const [x, z, q] = at(i / 180); return new T.Vector3(x + Math.sin(q) * d, 0, z + Math.cos(q) * d); }); stageG.add(mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts, true), 320, .032, 8, true), mat(0xdde2e8, .16, 1), 0, -.05)); }
  const N = 84, ties = new T.InstancedMesh(new T.BoxGeometry(.13, .07, .86), mat(0x4b3a2c, .85), N), o = new T.Object3D(); ties.receiveShadow = ties.castShadow = true;
  for (let i = 0; i < N; i++) { const [x, z, q] = at(i / N); o.position.set(x, -.13, z); o.rotation.y = q; o.updateMatrix(); ties.setMatrixAt(i, o.matrix); } stageG.add(ties);
  const inp = ui.range('Fahrregler', -32, 32, 10); let s = 3.4, v = 0, shown = null;
  const dial = screen(1024, 512, (g, w, h, km = 0) => { const x = w / 2, y = 330, r = 215, a0 = Math.PI * .87, a1 = Math.PI * 2.13, k = Math.abs(km) / 160; g.lineCap = 'round'; g.lineWidth = 30; g.strokeStyle = '#59616a'; g.beginPath(); g.arc(x, y, r, a0, a1); g.stroke(); if (k > .004) { g.strokeStyle = km < 0 ? '#ff9a4d' : '#3ddc97'; g.beginPath(); g.arc(x, y, r, a0, a0 + (a1 - a0) * k); g.stroke(); } g.fillStyle = '#f0f2f2'; g.textAlign = 'center'; font(g, 150, 580); g.fillText(Math.round(Math.abs(km)), x, y + 26); g.fillStyle = '#aeb5ba'; font(g, 44, 460); g.fillText('km/h', x, y + 92); });
  const face = new T.Mesh(new T.PlaneGeometry(5, 2.5), flat({map: dial, transparent: true, depthWrite: false})); face.rotation.x = -Math.PI / 2; face.position.set(0, -.19, -.5); stageG.add(face);
  const eng = loco(), wag = [0, 1].map(() => { const g = group(box(2, .84, .92, .08, mat(0x274d86, .3, .2), 0, .74), box(2.02, .05, .94, .02, trim, 0, .56), box(1.9, .1, .8, .04, roofM, 0, 1.2), box(1.8, .16, .8, .03, chassis, 0, .28)); for (const x of [-.66, -.22, .22, .66]) for (const q of [-1, 1]) g.add(box(.34, .26, .03, .012, glassM, x, .88, q * .458)); g.wheels = wheels(g, [-.65, .65]); return g; });
  const train = [eng, ...wag]; train.forEach(g => { g.scale.setScalar(.72); stageG.add(g); });
  const show = () => { const n = +inp.value; ui.out.textContent = n ? `Stufe ${Math.abs(n)} ${n > 0 ? 'vorwärts' : 'rückwärts'}` : 'Lok steht'; }; inp.oninput = show; ui.button('Stopp', () => { inp.value = 0; v = 0; show(); }); show();
  return {tilt: .3, repaint: () => shown = null, tick(t, dt) {
    v += (inp.value / 32 * 5 - v) * ease(dt, 2.4); s += v * dt; const km = Math.round(v / 5 * 160); if (km !== shown) dial.paint(shown = km);
    train.forEach((g, i) => { const u = (s - (i ? .2 + i * 1.72 : 0)) / L, [x, z, q] = at(u); g.position.set(x, -.02, z); g.rotation.y = q; g.wheels.forEach(w => w.rotation.y -= v * dt * 5); });
  }};
});

/* Hopnado: der Ball hüpft im Takt von Block zu Block */
SZENEN.hopnado = ui => world([2.9, 3.1], root => {
  const path = group(), N = 9, SP = 1.72, Z0 = 2.3, cols = [0x22c3dd, 0xff4f93, 0xffa52e, 0x7c6bff], blocks = [], waves = []; path.rotation.x = .5; path.position.set(0, -.35, 0); root.add(path);
  const at = k => k < 2 ? 0 : Math.sin(k * 2.39) * .85 + Math.sin(k * 1.13) * .45, lively = k => k > 4 && k % 5 === 0;
  for (let i = 0; i < N; i++) { const b = hopBlock(cols[i % 4], 1.02); b.k = i; b.pop = 0; path.add(b); blocks.push(b); }
  const bl = hopBall(.3), trail = Array.from({length: 9}, (_, i) => { const t = new T.Mesh(sphere, flat({color: [0x22e3ef, 0x9a7bff][i % 2], transparent: true, opacity: .4 * (1 - i / 9), depthWrite: false})); path.add(t); return t; }), past = []; path.add(bl);
  let from = 0, hop = 0, len = 1, streak = 0, x = 0, want = null, boost = false, fall = 0, clock = 0; const TOP = .17;
  const bx = (k, t) => at(k) + (lively(k) ? Math.sin(t * 1.6 + k) * .28 : 0);
  const mark = (x, z, big) => { const m = mesh(ringFlat(.9, 1), flat({color: big ? 0xfff2c9 : 0xffffff, transparent: true, side: T.DoubleSide, depthWrite: false}), x, TOP + .03, z); m.s = .3; path.add(m); waves.push(m); };
  ui.button('Supersprung', () => { boost = true; }); ui.out.textContent = 'Der Ball folgt Maus oder Finger';
  return {plane: root, aim: v => want = v, tick(t, dt, w) {
    clock += dt; if (!w.live || calm) want = null; w.pitch = .04;
    if (fall > 0) { fall -= dt; bl.position.y -= 7 * dt; bl.visible = bl.position.y > -1.1; if (fall <= 0) { from = Math.max(0, from); x = bx(from, clock); hop = 0; len = 1; past.length = 0; bl.visible = true; } }
    else if (!calm) {
      hop += dt / (.62 * (len > 1 ? 1.75 : 1)); const goal = want === null ? bx(from + len, clock) : clamp(want * 1.12, -1.9, 1.9); x += (goal - x) * ease(dt, want === null ? 7 : 14);
      if (hop >= 1) { from += len; hop = 0; const d = Math.abs(x - bx(from, clock)), b = blocks.find(q => q.k === from);
        if (d > .66) { streak = 0; fall = .7; ui.out.textContent = 'Daneben, nächster Versuch'; }
        else { const good = d < .2; streak = good ? streak + 1 : 0; if (b) b.pop = 1; mark(x, 0, good); b && (waves[waves.length - 1].k = from); ui.out.textContent = good ? `Perfekt, Serie ${streak}` : 'Gelandet'; }
        len = boost ? 3 : 1; boost = false; }
    }
    const prog = from + hop * len, zOf = k => Z0 - (k - prog) * SP;
    for (const b of blocks) { while (zOf(b.k) > Z0 + SP * 1.25) { b.k += N; b.m.color.setHex(cols[b.k % 4]); } while (b.k - N > prog - 1.2) b.k -= N; const gone = clamp((zOf(b.k) - Z0) / SP / .7, 0, 1), f = Math.max(.01, Math.min(clamp((zOf(b.k) + 12) / 2.5, .01, 1), 1 - gone)); b.pop *= Math.exp(-dt * 7); b.position.set(bx(b.k, clock), -b.pop * .16 - (1 - f) * 1.2, zOf(b.k)); b.scale.setScalar(f); }
    if (fall <= 0) bl.position.set(x, TOP + .3 + 4 * hop * (1 - hop) * (len > 1 ? 2.3 : 1.25), Z0); else bl.position.x = x; bl.rotation.x -= dt * 5;
    past.unshift([bl.position.x, bl.position.y, prog]); past.length = Math.min(past.length, 30); trail.forEach((q, i) => { const p = past[(i + 1) * 3]; q.visible = !!p && fall <= 0; if (p) { q.position.set(p[0], p[1], Z0 + (prog - p[2]) * SP); q.scale.setScalar(.22 * (1 - i / 10)); } });
    for (let i = waves.length; i--;) { const m = waves[i]; m.s += dt * 2.6; m.scale.setScalar(m.s); m.position.z = Math.min(Z0 + .35, zOf(m.k ?? from)); if ((m.material.opacity -= dt * 1.9) <= 0) { path.remove(m); m.geometry.dispose(); waves.splice(i, 1); } }
  }};
});

/* Ringnado: durch die Lücken schießen, der Schwarm wächst */
SZENEN.ringnado = ui => world([3.55, 3.55], root => {
  const disc = group(), SEG = 24, SA = Math.PI * 2 / SEG, cols = [0x18e6ef, 0x7c6bff, 0xff4f93, 0xffb02e], mats = cols.map(c => mat(c, .25, .15, {emissive: c, emissiveIntensity: .28})), rings = [], bits = []; disc.rotation.x = -.5; root.add(disc);
  const Rr = s => 1.15 + s * .43, SHOW = 6, norm = a => (a % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2);
  disc.add(mesh(new T.CircleGeometry(3.6, 96), mat(0x0c1638, .6, .2), 0, 0, -.3)); disc.children[0].castShadow = false;
  const num = screen(256, 256, (g, w, h, n = 1) => { g.fillStyle = '#fff'; g.textAlign = 'center'; font(g, n > 99 ? 112 : 140, 640); g.fillText(n, w / 2, 176); }); num.paint(1);
  const core = cyl(.5, .5, .22, mat(0x16224f, .3, .4), 0, 0, 0, 48); core.rotation.x = Math.PI / 2; const face = new T.Mesh(new T.PlaneGeometry(.86, .86), flat({map: num, transparent: true})); face.position.z = .13; const rim = mesh(new T.TorusGeometry(.5, .03, 10, 64), flat({color: 0xffc63d}), 0, 0, .1); disc.add(core, face, rim);
  const build = (r, s) => { if (r.g) { disc.remove(r.g); r.g.children.forEach(m => m.geometry.dispose()); } r.g = group(); let i = 0; while (i < SEG) { if (!r.seg[i]) { i++; continue; } let j = i; while (j < SEG && r.seg[j]) j++; r.g.add(mesh(arcGeo(Rr(s), .1, i * SA + .03, (j - i) * SA - .06, .2), r.m)); i = j; } disc.add(r.g); };
  let n = 0; const make = () => { const seg = Array(SEG).fill(1), gap = 5 + Math.floor(rnd(0, 3)); for (let i = 0; i < gap; i++) seg[i] = 0; if (Math.random() < .35) for (let i = 12; i < 16; i++) seg[i] = 0; return {seg, m: mats[n % 4], a: rnd(0, 6.28), w: (n++ % 2 ? 1 : -1) * rnd(.45, .85), k: 1}; };
  for (let s = 0; s < SHOW; s++) { const r = make(); rings.push(r); build(r, s); }
  const MAX = 90, swarm = new T.InstancedMesh(new T.SphereGeometry(1, 16, 10), mat(0xf7f9fb, .15, 0, {emissive: 0x2a8fa0, emissiveIntensity: .5}), MAX); swarm.frustumCulled = false; swarm.castShadow = true; disc.add(swarm); const o = new T.Object3D();
  const beam = mesh(new T.PlaneGeometry(1, .05), flat({color: 0xffffff, transparent: true, opacity: .85, depthWrite: false})), ray = group(beam); beam.position.x = .5; ray.position.z = .05; disc.add(ray);
  let count = 1, lead = 1.2, fly = 0, k = 0, rings0 = 0, best = 0, rest = 1, slide = 0, want = false, shown = 1, pulse = 0;
  const reach = () => { let q = 0; while (q < SHOW && !rings[q].seg[Math.floor(norm(lead - rings[q].a) / SA) % SEG]) q++; return q; };
  const fire = () => { if (fly || slide > .3) { want = true; return; } want = false; k = reach(); fly = .001; };
  const bg = new T.BoxGeometry(.09, .09, .09);
  ui.button('Schießen', fire); ui.cursor = 'pointer'; ui.out.textContent = 'Klick, wenn der Strahl durch eine Lücke zeigt';
  return {plane: disc, press: fire, tilt: .16, tick(t, dt, w) {
    if (calm && !w.live) dt *= .15; for (const r of rings) { r.a += r.w * dt; r.k += (1 - r.k) * ease(dt, 8); r.g.rotation.z = r.a; r.g.scale.set(r.k, r.k, 1); } slide *= Math.exp(-dt * 8); pulse *= Math.exp(-dt * 6);
    const now = reach(); if (!fly) { lead += dt * 1.0; if (want && slide <= .3) fire(); else if (!w.live && !calm && (rest -= dt) < 0 && now >= 2) { fire(); rest = rnd(.7, 1.5); } }
    const far = k ? (k >= SHOW ? Rr(SHOW) + .4 : Rr(k) - .22) : Rr(0) - .2, r0 = .86; let rad = r0;
    if (fly) { fly += dt * 7; rad = Math.min(far, r0 + fly); if (rad >= far) { fly = 0;
      if (!k) { count = Math.max(1, Math.floor(count * .6)); ui.out.textContent = 'Daneben, der Schwarm schrumpft'; }
      else { rings0 += k; count = Math.min(MAX, Math.round(count + 1 + k * (1.4 + count * .18))); best = Math.max(best, k); ui.out.textContent = k > 1 ? `Kette ×${k}, Schwarm ${count}` : `${rings0} ${rings0 === 1 ? 'Ring' : 'Ringe'} geschafft, Schwarm ${count}`;
        for (let i = 0; i < k; i++) { const r = rings.shift(); for (let j = 0; j < SEG; j += 2) if (r.seg[j]) { const a = r.a + j * SA, b = mesh(bg, r.m, Math.cos(a) * Rr(i), Math.sin(a) * Rr(i), 0), v = rnd(1, 2.6); b.v = new T.Vector3(Math.cos(a) * v, Math.sin(a) * v, rnd(1, 3)); b.life = 1; disc.add(b); bits.push(b); } disc.remove(r.g); r.g.children.forEach(m => m.geometry.dispose()); rings.push(make()); }
        rings.forEach((r, s) => { build(r, s); r.k = Rr(s + k) / Rr(s); }); slide = 1; }
      num.paint(count); pulse = 1; } }
    shown += (count - shown) * ease(dt, 6); const vis = Math.max(1, Math.round(shown)); swarm.count = vis;
    for (let i = 0; i < vis; i++) { const row = Math.floor(i / 11), c = i % 11, off = (c % 2 ? 1 : -1) * Math.ceil(c / 2) * .15, a = lead + off * (fly ? .55 : 1), rr = (fly ? Math.max(.6, rad - row * .1 - Math.abs(off) * .25) : r0 - row * .045), s = i ? .05 : .1; o.position.set(Math.cos(a) * rr, Math.sin(a) * rr, .12 + row * .05); o.scale.setScalar(s); o.updateMatrix(); swarm.setMatrixAt(i, o.matrix); } swarm.instanceMatrix.needsUpdate = true;
    const end = now ? (now >= SHOW ? Rr(SHOW - 1) + .3 : Rr(now) - .14) : Rr(0) - .14; ray.visible = !fly; ray.rotation.z = lead; beam.scale.x = end - .95; beam.position.x = .95 + (end - .95) / 2; beam.material.color.setHex(now > 2 ? 0xffc63d : now ? 0xffffff : 0xff4f78); core.scale.setScalar(1 + pulse * .12);
    for (let i = bits.length; i--;) { const b = bits[i]; b.position.addScaledVector(b.v, dt); b.v.z -= 5 * dt; b.rotation.x += dt * 6; b.scale.setScalar(Math.max(.01, b.life -= dt * 1.5)); if (b.life <= 0) { disc.remove(b); bits.splice(i, 1); } }
  }};
});

/* Gatenado: Tore wählen, Trupp vergrößern, Gegner überrennen */
SZENEN.gatenado = ui => world([3.2, 3.4], root => {
  const g = group(), HW = 1.7, ZS = 2.6, FAR = -8.5; g.rotation.x = .48; g.position.y = -.42; root.add(g);
  g.add(box(6.2, .3, 12.5, .08, mat(0x3f9a3a, .8), 0, -.2, -2.75), box(HW * 2 + .5, .06, 12.52, .02, mat(0x474e5c, .75), 0, -.03, -2.75));
  for (const s of [-1, 1]) g.add(box(.1, .14, 12.52, .03, mat(0xe9edf2, .5), s * (HW + .25), .02, -2.75));
  const wrap = (z, off) => FAR - .2 + ((z + off - FAR) % 11.9 + 11.9) % 11.9, dashes = [], trees = [], white = mat(0xdfe5ec, .6), leaf = mat(0x1f7a3a, .8), wood = mat(0x6a4526, .8);
  for (let i = 0; i < 9; i++) { const d = box(.08, .02, .55, .008, white, 0, .012, 0); d.z0 = i * 11.9 / 9; g.add(d); dashes.push(d); }
  for (let i = 0; i < 10; i++) { const t = group(cyl(.05, .07, .3, wood, 0, .1, 0, 10), mesh(new T.ConeGeometry(.3, .62, 12), leaf, 0, .5), mesh(new T.ConeGeometry(.22, .48, 12), leaf, 0, .84)); t.position.x = (i % 2 ? 1 : -1) * rnd(2.3, 2.8); t.scale.setScalar(rnd(.8, 1.25)); t.z0 = i * 1.19; g.add(t); trees.push(t); }
  const MAX = 70, army = c => { const m = mat(c, .35, .05), a = [figBody, figHead].map(q => { const i = new T.InstancedMesh(q, m, MAX); i.frustumCulled = false; i.castShadow = true; i.receiveShadow = true; g.add(i); return i; }); return a; }, blue = army(0x2f8dff), red = army(0xe8384a), o = new T.Object3D();
  const spot = i => { const r = .125 * Math.sqrt(i), a = i * 2.39996; return [Math.cos(a) * r, Math.sin(a) * r]; }, radius = n => .125 * Math.sqrt(Math.min(MAX, n));
  const place = (set, n, x, z, t, push) => { const c = Math.min(MAX, Math.max(0, n)); set.forEach(m => m.count = c); for (let i = 0; i < c; i++) { const [a, b] = spot(i); o.position.set(x + a, Math.abs(Math.sin(t * 9 + i * 1.7)) * .05, z + b + push * Math.max(0, Math.sin(t * 16 + i)) * .12); o.updateMatrix(); set.forEach(m => m.setMatrixAt(i, o.matrix)); } set.forEach(m => m.instanceMatrix.needsUpdate = true); };
  const tag = bg => { const t = screen(256, 128, (q, w, h, n) => { card(q, 38, 14, w - 76, 100, 50, bg); q.fillStyle = '#fff'; q.textAlign = 'center'; font(q, 70, 640); q.fillText(n, w / 2, 89); }), m = new T.Mesh(new T.PlaneGeometry(.9, .45), flat({map: t, transparent: true})); m.set = n => { if (n !== m.n) t.paint(m.n = n); }; m.rotation.x = -.48; g.add(m); return m; }, tb = tag('#1464d2'), tr = tag('#b81f32');
  const OPS = [['+5', n => n + 5, 1], ['+10', n => n + 10, 1], ['×2', n => n * 2, 1], ['+15', n => n + 15, 1], ['−4', n => n - 4, 0], ['÷2', n => Math.ceil(n / 2), 0], ['−8', n => n - 8, 0]], labels = {};
  const gate = () => { const good = OPS[Math.floor(rnd(0, 4))], bad = Math.random() < .7 ? OPS[4 + Math.floor(rnd(0, 3))] : OPS[0], pair = Math.random() < .5 ? [good, bad] : [bad, good], h = group(); pair.forEach((p, i) => { const m = gateModel(p[2] ? 0x2f8dff : 0xe8384a, HW - .08, 1.15); m.position.set((i ? 1 : -1) * HW / 2, .58, 0); const l = new T.Mesh(new T.PlaneGeometry(1.3, .65), labels[p[0]] ||= brickNum(p[0], '#ffffff')); l.position.z = .07; m.add(l); h.add(m); }); g.add(h); return {h, pair}; };
  const things = []; let n = 6, x = 0, want = null, travel = 0, wave = 0, fight = null, beat = 0, sx = 0;
  const spawn = z => { wave++; if (wave % 3 === 0) things.push({z, foe: Math.max(3, Math.min(60, Math.round(n * rnd(.45, .8))))}); else things.push({z, ...gate()}); };
  spawn(-1.2); spawn(-4.4); spawn(-7.6); const say = s => ui.out.textContent = s; say('Lenk deinen Trupp mit Maus oder Finger');
  return {plane: root, aim: v => want = v, tilt: .16, tick(t, dt, w) {
    if (!w.live) want = null; if (calm && !w.live) dt = 0; const v = fight ? 0 : 2.1; travel += v * dt; dashes.forEach(d => d.position.z = wrap(d.z0, travel)); trees.forEach(d => d.position.z = wrap(d.z0, travel));
    const next = things.find(q => q.z < ZS + .1), lim = Math.max(.35, HW - radius(n)), goal = want !== null ? want * 1.1 : next?.pair ? (next.pair[0][1](n) >= next.pair[1][1](n) ? -.85 : .85) : 0; x += (clamp(goal, -lim, lim) - x) * ease(dt, want === null ? 4 : 11);
    for (const q of things) { q.z += v * dt; if (q.h) { q.h.position.z = q.z; if (q.done) { q.h.scale.y = Math.max(.01, q.h.scale.y - dt * 5); q.h.visible = q.h.scale.y > .02; } }
      if (q.pair && !q.done && q.z > ZS) { q.done = true; const p = q.pair[x < 0 ? 0 : 1]; n = clamp(p[1](n), 1, 99); say(`Tor ${p[0]}, Trupp ${n}`); }
      if (q.foe && !fight && q.z > ZS - radius(n) - radius(q.foe) - .12) { fight = q; say('Kampf'); } }
    if (fight && (beat -= dt) < 0) { beat = .07; fight.foe--; n--; if (fight.foe <= 0) { things.splice(things.indexOf(fight), 1); fight = null; say(`Gewonnen, Trupp ${n}`); } if (n <= 0) { n = 6; if (fight) { things.splice(things.indexOf(fight), 1); fight = null; } say('Neue Runde'); } }
    for (let i = things.length; i--;) if (things[i].z > 3.3) { if (things[i].h) g.remove(things[i].h); things.splice(i, 1); } const last = Math.min(...things.map(q => q.z), 0); if (last > FAR + 3.2) spawn(FAR);
    sx += ((n ? x : 0) - sx) * 1; place(blue, n, x, ZS, t, fight ? -1 : 0); const f = things.find(q => q.foe); place(red, f ? f.foe : 0, 0, f ? f.z : 0, t + 1, fight ? 1 : 0);
    tb.set(n); tb.position.set(x, .78, ZS + .1); tr.visible = !!f; if (f) { tr.set(f.foe); tr.position.set(0, .78, f.z + .1); }
  }};
});

window.BUEHNE = {T, U, mouse, calm, hover, clamp, ease, mesh, group, blob, world, SYMBOLE, SZENEN};
}
