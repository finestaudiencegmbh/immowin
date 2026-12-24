import * as T from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { baueHaus } from './haus';

/** Eine Station der Kamerafahrt. dx und dy verschieben das Modell im Bild (Anteil der Breite und Höhe). */
interface Station { p: number; winkel: number; hoehe: number; abstand: number; dx: number; dy: number; mdy: number; og: number; dach: number; lage: number; nacht: number }
const S = (p: number, winkel: number, hoehe: number, abstand: number, dx: number, dy: number, mdy: number, og = 0, dach = 0, lage = 0, nacht = 0): Station => ({ p, winkel, hoehe, abstand, dx, dy, mdy, og, dach, lage, nacht });
const fahrt = [
  S(0, 30, 11, 50, 0, -0.275, -0.13), S(0.06, 30, 11, 50, 0, -0.275, -0.13),
  S(0.2, 50, 46, 52, 0.23, 0, -0.11, 0, 0, 1), S(0.28, 58, 46, 52, 0.23, 0, -0.11, 0, 0, 1),
  S(0.42, 24, 24, 48, 0.23, -0.03, -0.11, 0, 3.4), S(0.5, 14, 24, 48, 0.23, -0.03, -0.11, 0, 3.4),
  S(0.64, -28, 34, 60, 0.22, -0.02, -0.13, 4.6, 9.6), S(0.73, -38, 34, 60, 0.22, -0.02, -0.13, 4.6, 9.6),
  S(0.88, 20, 8, 44, 0, -0.24, -0.13, 0, 0, 0, 1), S(1, 32, 8, 42, 0, -0.24, -0.13, 0, 0, 0, 1),
];
const weich = (t: number) => t * t * (3 - 2 * t);
function lage(p: number): Station {
  let i = 0; while (i < fahrt.length - 2 && p > fahrt[i + 1].p) i++;
  const a = fahrt[i], b = fahrt[i + 1], t = weich(Math.min(1, Math.max(0, (p - a.p) / (b.p - a.p)))), r = { ...a };
  for (const k of Object.keys(a) as (keyof Station)[]) r[k] = a[k] + (b[k] - a[k]) * t;
  return r;
}

export function starte(buehne: HTMLElement) {
  const halt = buehne.querySelector<HTMLElement>('.halt')!, canvas = buehne.querySelector('canvas')!;
  const texte = [...buehne.querySelectorAll<HTMLElement>('[data-von]')], marken = [...buehne.querySelectorAll<HTMLElement>('[data-punkt]')];
  let renderer: T.WebGLRenderer;
  try { renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' }); } catch { buehne.classList.add('ohne3d'); return; }
  const mobil = matchMedia('(max-width:800px)').matches;
  let dichte = Math.min(devicePixelRatio, mobil ? 1.6 : 2), langsam = 0, stand = NaN;
  renderer.setPixelRatio(dichte);
  renderer.shadowMap.enabled = true; renderer.shadowMap.autoUpdate = false; renderer.shadowMap.type = T.PCFSoftShadowMap;
  renderer.toneMapping = T.ACESFilmicToneMapping;
  const szene = new T.Scene(), kamera = new T.PerspectiveCamera(26, 1, 1, 200);
  const pm = new T.PMREMGenerator(renderer); szene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; pm.dispose();
  const sonne = new T.DirectionalLight('#fff3e2', 3); sonne.position.set(-13, 21, 15); sonne.castShadow = true;
  sonne.shadow.mapSize.setScalar(mobil ? 1536 : 3072); sonne.shadow.radius = 5; sonne.shadow.bias = -0.0003; sonne.shadow.normalBias = 0.04;
  Object.assign(sonne.shadow.camera, { left: -20, right: 20, top: 22, bottom: -16, near: 1, far: 70 }); szene.add(sonne);
  const haus = baueHaus(); szene.add(haus.alles);
  const boden = new T.Mesh(new T.PlaneGeometry(90, 90).rotateX(-Math.PI / 2), new T.ShadowMaterial({ opacity: 0.13, color: '#14234a' })); boden.position.y = -0.52; boden.receiveShadow = true; szene.add(boden);

  const weiss = new T.Color('#ffffff'), nachtblau = new T.Color('#0b1632'), f = new T.Color(), rasen = haus.m.rasen.color.clone(), blau = new T.Color('#1b2f63'), v = new T.Vector3();
  const ruhig = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let b = 0, h = 0, ziel = 0, p = 0, mx = 0, my = 0, zx = 0, zy = 0, sichtbar = false, laeuft = false, letzte = 0;
  let anfang = 0;
  const messe = () => { const r = buehne.getBoundingClientRect(); ziel = Math.min(1, Math.max(0, -r.top / Math.max(1, r.height - halt.clientHeight))); };
  const groesse = () => { b = halt.clientWidth; h = halt.clientHeight; if (!b || !h) return; renderer.setSize(b, h, false); messe(); los(); };

  function bild(jetzt: number) {
    laeuft = false; if (!sichtbar || !b || !h) return;
    const luecke = jetzt - letzte, dt = Math.min(0.05, luecke / 1000 || 0.016); letzte = jetzt;
    // Kommt ein Gerät nicht hinterher, wird das Bild etwas gröber gerechnet statt zu ruckeln.
    langsam = luecke > 24 && luecke < 200 ? langsam + 1 : Math.max(0, langsam - 0.5); if (langsam > 14 && dichte > 1) { dichte = Math.max(1, dichte - 0.3); langsam = 0; renderer.setPixelRatio(dichte); renderer.setSize(b, h, false); }
    const zug = ruhig ? 1 : 1 - Math.exp(-dt * 7); p += (ziel - p) * zug; mx += (zx - mx) * zug * 0.5; my += (zy - my) * zug * 0.5;
    const l = lage(p), start = ruhig ? 1 : anfang ? Math.min(1, Math.max(0, jetzt - anfang) / 2100) : 0, bau = (1 - start) ** 3, flach = h <= 520, schmal = !flach && (b <= 800 || b <= h);
    haus.g.og.position.y = haus.ogY + l.og + bau * 6; haus.g.dach.position.y = haus.dachY + l.dach + bau * 13;
    // Schatten nur neu berechnen, wenn sich am Haus wirklich etwas bewegt.
    const neu = haus.g.og.position.y * 31 + haus.g.dach.position.y; if (neu !== stand) { stand = neu; renderer.shadowMap.needsUpdate = true; }
    haus.m.rasen.color.copy(rasen).lerp(blau, l.lage * 0.92);
    const n = l.nacht; szene.environmentIntensity = 0.62 - n * 0.53; sonne.intensity = 2.6 - n * 1.7; sonne.color.set(n > 0.5 ? '#6f8fff' : '#fff3e2');
    haus.lichter.forEach((x) => (x.intensity = n * 34)); haus.m.glas.emissiveIntensity = n * 0.75; haus.m.lampe.emissiveIntensity = n * 3; haus.m.wasser.emissiveIntensity = n * 0.75;
    renderer.toneMappingExposure = 1.02 + n * 0.12; (boden.material as T.ShadowMaterial).opacity = 0.13 + n * 0.25;
    const seite = b / h, faktor = schmal ? Math.max(1.12, 1.02 / seite) * (h < 720 ? 1.07 : 1) : Math.max(1, 1.55 / seite), abstand = l.abstand * faktor * (1 + bau * 0.12);
    const w = T.MathUtils.degToRad(l.winkel + mx * 7 - bau * 40), e = T.MathUtils.degToRad(l.hoehe + my * 3), mitte = 2.6 + (l.og + l.dach) * 0.32;
    kamera.aspect = seite; kamera.position.set(Math.sin(w) * Math.cos(e) * abstand, mitte + Math.sin(e) * abstand, Math.cos(w) * Math.cos(e) * abstand); kamera.lookAt(0, mitte, 0);
    kamera.setViewOffset(b, h, schmal ? 0 : -(flach ? 0.22 : l.dx) * b, (schmal ? l.mdy - (h < 720 ? 0.045 : 0) : flach ? -0.04 : l.dy) * h, b, h); kamera.updateMatrixWorld();
    halt.style.backgroundColor = `#${f.copy(weiss).lerp(nachtblau, n).getHexString()}`; document.documentElement.classList.toggle('nachts', n > 0.45 && halt.getBoundingClientRect().bottom > 40);
    renderer.render(szene, kamera);
    for (const t of texte) { const von = +t.dataset.von!, bis = +t.dataset.bis!, a = von <= 0 ? 1 : Math.min(1, Math.max(0, (p - von) / 0.045)), z = bis >= 1 ? 1 : Math.min(1, Math.max(0, (bis - p) / 0.045)), o = Math.min(a, z); t.style.opacity = String(o); t.style.transform = `translateY(${ruhig ? 0 : (1 - a) * 36 - (1 - z) * 36}px)`; t.style.visibility = o < 0.02 ? 'hidden' : 'visible'; }
    for (const t of marken) { const [von, bis] = t.dataset.zeit!.split(' ').map(Number), an = p > von && p < bis; t.classList.toggle('an', an); if (!an) continue; const [x, y, z] = t.dataset.punkt!.split(' ').map(Number); v.set(x, y, z).applyMatrix4(haus.g[t.dataset.teil as keyof typeof haus.g].matrixWorld).project(kamera); t.style.transform = `translate(${((v.x + 1) / 2) * b}px,${((1 - v.y) / 2) * h}px)`; }
    buehne.classList.add('bereit');
    if ((anfang && start < 1) || Math.abs(ziel - p) > 0.0002 || Math.abs(zx - mx) + Math.abs(zy - my) > 0.003) los();
  }
  function los() { if (!laeuft) { laeuft = true; requestAnimationFrame(bild); } }
  addEventListener('scroll', () => { if (!sichtbar) return; messe(); los(); }, { passive: true });
  if (matchMedia('(hover:hover)').matches && !ruhig) halt.addEventListener('pointermove', (e) => { zx = e.clientX / b - 0.5; zy = e.clientY / h - 0.5; los(); });
  // Das Haus setzt sich erst zusammen, wenn es wirklich zu sehen ist.
  const los1 = new IntersectionObserver(([e]) => { if (e.isIntersecting) { anfang = performance.now(); los1.disconnect(); los(); } }, { rootMargin: '0px 0px -45%' }); los1.observe(buehne);
  new ResizeObserver(groesse).observe(halt);
  // Einmal vorab zeichnen, damit beim Hereinscrollen nichts mehr vorbereitet werden muss.
  setTimeout(() => { if (sichtbar || !b || !h) return; kamera.aspect = b / h; kamera.position.set(20, 12, 40); kamera.lookAt(0, 2.6, 0); kamera.updateProjectionMatrix(); renderer.shadowMap.needsUpdate = true; renderer.render(szene, kamera); }, 900);
  new IntersectionObserver(([e]) => { sichtbar = e.isIntersecting; if (sichtbar) { messe(); los(); } else document.documentElement.classList.remove('nachts'); }).observe(buehne);
}
document.querySelectorAll<HTMLElement>('.buehne').forEach(starte);
