import * as T from 'three';
import daten from '../data/karte.json';

// Grenzen: © GeoBasis-DE / BKG, VG250 (vereinfacht). Einheit in der Datei: 10 Meter, hier Kilometer. Norden liegt bei minus z.
type Ringe = number[][];
interface Gebiet { flaeche: Ringe[]; fluss: Ringe[]; grenzen: number[][]; mitte: number[] }
const RUHE = 1.3, AKTIV = 4.4, TURM: [number, number] = [-19.8, -1.98];
const punkte = (r: number[]) => Array.from({ length: r.length / 2 }, (_, i) => new T.Vector2(r[i * 2] / 100, r[i * 2 + 1] / 100));
const formen = (f: Ringe[]) => f.map(([a, ...l]) => { const s = new T.Shape(punkte(a)); s.holes.push(...l.map((x) => new T.Path(punkte(x)))); return s; });
const flach = <G extends T.BufferGeometry>(g: G) => g.rotateX(-Math.PI / 2) as G;

function starte(karte: HTMLElement) {
  const canvas = karte.querySelector('canvas')!, schild = karte.querySelector<HTMLAnchorElement>('.karte-schild')!, turmschild = karte.querySelector<HTMLElement>('.karte-turm')!;
  const links = [...karte.parentElement!.querySelectorAll<HTMLAnchorElement>('[data-region]')];
  let renderer: T.WebGLRenderer;
  try { renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: true }); } catch { karte.hidden = true; return; }
  const mobil = matchMedia('(max-width:800px)').matches, ruhig = matchMedia('(prefers-reduced-motion: reduce)').matches;
  renderer.setPixelRatio(Math.min(devicePixelRatio, mobil ? 1.75 : 2));
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap;
  const szene = new T.Scene(), kamera = new T.PerspectiveCamera(24, 1, 10, 900);
  szene.add(new T.HemisphereLight('#ffffff', '#dfe6f4', 2.1));
  const sonne = new T.DirectionalLight('#fff6ea', 2.2); sonne.position.set(-63, 90, 10); sonne.target.position.set(-2, 0, -8); sonne.castShadow = true;
  sonne.shadow.mapSize.setScalar(mobil ? 1024 : 2048); sonne.shadow.radius = 6; sonne.shadow.bias = -0.0006; sonne.shadow.normalBias = 0.12;
  Object.assign(sonne.shadow.camera, { left: -72, right: 72, top: 54, bottom: -54, near: 10, far: 220 }); szene.add(sonne, sonne.target);

  // Darunter liegt eine helle Fläche, die weich in das Weiß der Seite ausläuft.
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d')!, v = g.createRadialGradient(128, 128, 50, 128, 128, 128);
  v.addColorStop(0, '#fff'); v.addColorStop(1, '#000'); g.fillStyle = v; g.fillRect(0, 0, 256, 256);
  const blende = new T.CanvasTexture(c); blende.repeat.set(1 / 180, 1 / 112); blende.offset.set(0.5 + 1.8 / 180, 0.5 - 8.4 / 112);
  const umland = new T.Mesh(flach(new T.ShapeGeometry(formen([[[-9180, -4760, 8820, -4760, 8820, 6440, -9180, 6440]]]))), new T.MeshBasicMaterial({ color: '#e7edf7', alphaMap: blende, transparent: true, side: T.DoubleSide }));
  const boden = new T.Mesh(new T.PlaneGeometry(260, 220).rotateX(-Math.PI / 2).translate(-1.8, 0.03, -8.4), new T.ShadowMaterial({ color: '#14234a', opacity: 0.2 })); boden.receiveShadow = true;
  const main = new T.Mesh(flach(new T.ShapeGeometry(formen(daten.fluss))), new T.MeshBasicMaterial({ color: '#a9c3ec', alphaMap: blende, transparent: true })); main.position.y = 0.05;
  szene.add(umland, boden, main);
  const schnitt = [new T.Plane(new T.Vector3(0, 1, 0), 0)]; renderer.localClippingEnabled = true;

  const hell = new T.Color('#b9c8e4'), navy = new T.Color('#1b3270'), linieHell = new T.Color('#e9eff9'), linieDunkel = new T.Color('#4d69ac');
  const gebiete = Object.entries(daten.regionen as Record<string, Gebiet>).map(([slug, d]) => {
    const gruppe = new T.Group(), stoff = new T.MeshLambertMaterial({ color: hell, clippingPlanes: schnitt }), linie = new T.LineBasicMaterial({ color: linieHell });
    const platte = new T.Mesh(flach(new T.ExtrudeGeometry(formen(d.flaeche), { depth: 6, bevelEnabled: true, bevelThickness: 0.14, bevelSize: 0.1, bevelOffset: -0.16, bevelSegments: 2 })), stoff);
    platte.position.y = -6.14; platte.castShadow = platte.receiveShadow = true; platte.userData.slug = slug;
    const wasser = new T.Mesh(flach(new T.ShapeGeometry(formen(d.fluss))), new T.MeshBasicMaterial({ color: '#8fb3ee' })); wasser.position.y = 0.05;
    const ecken = d.grenzen.flatMap((l) => { const p = punkte(l); return p.slice(1).flatMap((q, i) => [p[i].x, 0.06, -p[i].y, q.x, 0.06, -q.y]); });
    const netz = new T.LineSegments(new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(ecken, 3)), linie);
    gruppe.add(platte, wasser, netz); szene.add(gruppe);
    return { slug, gruppe, platte, stoff, linie, mitte: d.mitte, y: 0, an: 0 };
  });
  const frankfurt = gebiete.find((x) => x.slug === 'frankfurt')!;
  const turm = new T.Mesh(new T.BoxGeometry(0.75, 5.2, 0.75).translate(0, 2.6, 0), new T.MeshLambertMaterial({ color: '#c9a45c' })); turm.position.set(TURM[0], 0, -TURM[1]); turm.castShadow = true; frankfurt.gruppe.add(turm);

  const huelle: T.Vector3[] = []; for (let i = 0; i < daten.huelle.length; i += 2) for (const y of [0, AKTIV + 1]) huelle.push(new T.Vector3(daten.huelle[i], y, -daten.huelle[i + 1]));
  const ziel = new T.Vector3(-1.8, 0, -8.4), p = new T.Vector3(), zeiger = new T.Vector2(), strahl = new T.Raycaster();
  let b = 0, h = 0, aktiv = '', sichtbar = false, laeuft = false, letzte = 0, start = 0, drauf = false, wechsel = 0, mx = 0, zx = 0, kipp = 0, gewaehlt = '', art = '', tippzeit = -1e4;
  const waehle = (slug: string) => {
    if (slug === aktiv) return; aktiv = slug; links.forEach((l) => l.classList.toggle('an', l.dataset.region === slug));
    const l = links.find((x) => x.dataset.region === slug)!; schild.textContent = slug === gewaehlt ? `Mehr zu ${l.textContent}` : l.textContent; schild.classList.toggle('gewaehlt', slug === gewaehlt); schild.href = l.getAttribute('href')!; schaerfe();
  };
  // Kamera so weit weg wie nötig, damit alle Gebiete in jedes Format passen.
  function stelle(winkel: number, hoehe: number) {
    const w = T.MathUtils.degToRad(winkel), e = T.MathUtils.degToRad(hoehe); let nah = 60, fern = 800, x0 = 0, y0 = 0;
    kamera.aspect = b / h; kamera.clearViewOffset();
    for (let i = 0; i < 12; i++) {
      const d = (nah + fern) / 2; kamera.position.set(ziel.x + Math.sin(w) * Math.cos(e) * d, Math.sin(e) * d, ziel.z + Math.cos(w) * Math.cos(e) * d); kamera.lookAt(ziel); kamera.updateMatrixWorld();
      let l = 9, r = -9, u = 9, o = -9; for (const q of huelle) { p.copy(q).project(kamera); l = Math.min(l, p.x); r = Math.max(r, p.x); u = Math.min(u, p.y); o = Math.max(o, p.y); }
      x0 = (l + r) / 2; y0 = (u + o) / 2; if (r - l < 1.86 && o - u < 1.72) fern = d; else nah = d;
    }
    kamera.setViewOffset(b, h, (x0 * b) / 2, (-y0 * h) / 2, b, h); kamera.updateMatrixWorld();
  }
  const setze = (el: HTMLElement, x: number, y: number, z: number) => { p.set(x, y, z).project(kamera); const rand = el.offsetWidth / 2 + 8; el.style.transform = `translate(${Math.min(b - rand, Math.max(rand, ((p.x + 1) / 2) * b))}px,${((1 - p.y) / 2) * h}px) translate(-50%,-100%)`; };
  function bild(t: number) {
    laeuft = false; if (!sichtbar || !b || !h) return;
    const dt = Math.min(0.05, (t - letzte) / 1000 || 0.016); letzte = t; if (!start) start = t;
    if (!ruhig && !drauf && !gewaehlt && t - start > 1500 && t > wechsel) { wechsel = t + 3200; waehle(gebiete[(gebiete.findIndex((x) => x.slug === aktiv) + 1) % gebiete.length].slug); }
    const r = karte.getBoundingClientRect(), s = Math.min(1, Math.max(0, (innerHeight - r.top) / (innerHeight * 0.5 + r.height * 0.6))); let unruhe = 0;
    const zug = ruhig ? 1 : 1 - Math.exp(-dt * 6); kipp += (s - kipp) * zug; mx += (zx - mx) * zug * 0.6; unruhe += Math.abs(s - kipp) + Math.abs(zx - mx);
    gebiete.forEach((x, i) => {
      const auf = ruhig ? 1 : 1 - (1 - Math.min(1, Math.max(0, (t - start - i * 130) / 1100))) ** 3, soll = x.slug === aktiv ? 1 : 0; x.an += (soll - x.an) * (ruhig ? 1 : 1 - Math.exp(-dt * 7)); unruhe += Math.abs(soll - x.an) + (1 - auf);
      x.gruppe.position.y = (RUHE + (AKTIV - RUHE) * x.an) * auf + 0.02; x.stoff.color.copy(hell).lerp(navy, x.an); x.linie.color.copy(linieHell).lerp(linieDunkel, x.an);
    });
    const hoch = b < h * 1.15; stelle((hoch ? -42 : -14) + mx * 10 + (1 - kipp) * 14, 74 - kipp * 32);
    renderer.render(szene, kamera); karte.classList.add('bereit');
    const a = gebiete.find((x) => x.slug === aktiv); schild.classList.toggle('an', !!a); if (a) setze(schild, a.mitte[0], a.gruppe.position.y + (gewaehlt ? 6 : a === frankfurt ? 0 : 2), -a.mitte[1]);
    setze(turmschild, TURM[0], frankfurt.gruppe.position.y + 5.8, -TURM[1]); turmschild.classList.toggle('an', aktiv === 'frankfurt' || !aktiv); if (a === frankfurt) (gewaehlt ? turmschild : schild).classList.remove('an');
    if (unruhe > 0.004) schaerfe(); else if (!ruhig && !drauf && !gewaehlt) setTimeout(schaerfe, Math.max(30, wechsel - t));
  }
  function schaerfe() { if (!laeuft) { laeuft = true; requestAnimationFrame(bild); } }
  const triff = (e: PointerEvent) => { const r = canvas.getBoundingClientRect(); zeiger.set(((e.clientX - r.left) / b) * 2 - 1, 1 - ((e.clientY - r.top) / h) * 2); strahl.setFromCamera(zeiger, kamera); return strahl.intersectObjects(gebiete.map((x) => x.platte))[0]?.object.userData.slug as string | undefined; };
  canvas.addEventListener('pointermove', (e) => { if (e.pointerType !== 'mouse') return; zx = e.clientX / innerWidth - 0.5; const s = triff(e); canvas.style.cursor = s ? 'pointer' : ''; drauf = !!s; if (s) waehle(s); else wechsel = performance.now() + 2500; schaerfe(); });
  canvas.addEventListener('pointerleave', () => { drauf = false; zx = 0; wechsel = performance.now() + 2500; schaerfe(); });
  // Mit dem Finger: Der erste Tipp hebt das Gebiet an, erst der zweite öffnet die Seite. Maus und Tastatur öffnen sofort.
  const finger = () => art !== 'mouse' && performance.now() - tippzeit < 1500;
  const tippe = (slug: string) => { gewaehlt = slug; aktiv = ''; waehle(slug); const r = karte.getBoundingClientRect(); if (r.top < 60 || r.bottom > innerHeight) scrollBy({ top: r.top < 60 ? r.top - 72 : Math.min(r.top - 72, r.bottom - innerHeight + 12), behavior: ruhig ? 'auto' : 'smooth' }); };
  karte.parentElement!.addEventListener('pointerdown', (e) => { art = e.pointerType; tippzeit = performance.now(); }, true);
  canvas.addEventListener('click', (e) => { const s = triff(e as PointerEvent); if (!s) return; if (finger() && s !== gewaehlt) tippe(s); else links.find((l) => l.dataset.region === s)!.click(); });
  [...links, schild].forEach((l) => l.addEventListener('click', (e) => { const s = l.dataset.region ?? aktiv; if (!finger() || !s || s === gewaehlt) return; e.preventDefault(); e.stopPropagation(); tippe(s); }));
  links.forEach((l) => { const an = (e: Event) => { if (e.type === 'pointerenter' ? (e as PointerEvent).pointerType !== 'mouse' : finger()) return; drauf = true; waehle(l.dataset.region!); }, aus = () => { drauf = false; wechsel = performance.now() + 2500; schaerfe(); }; l.addEventListener('pointerenter', an); l.addEventListener('focus', an); l.addEventListener('pointerleave', aus); l.addEventListener('blur', aus); });
  addEventListener('scroll', () => { if (sichtbar) schaerfe(); }, { passive: true });
  new ResizeObserver(() => { b = karte.clientWidth; h = karte.clientHeight; if (b && h) { renderer.setSize(b, h, false); schaerfe(); } }).observe(karte);
  new IntersectionObserver(([e]) => { sichtbar = e.isIntersecting; if (!sichtbar && gewaehlt) { gewaehlt = ''; aktiv = ''; } if (sichtbar) { if (ruhig) waehle('frankfurt'); schaerfe(); } }, { rootMargin: '0px 0px -12%' }).observe(karte);
}
document.querySelectorAll<HTMLElement>('.karte3d').forEach(starte);
