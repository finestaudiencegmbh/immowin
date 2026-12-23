import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

type Loch = [von: number, bis: number, unten: number, oben: number];
const H = 2.8, D = 0.28;

/** Baut das Architekturmodell. Maße in Metern, Vorderseite zeigt nach +z. */
export function baueHaus() {
  const m = {
    weiss: new T.MeshStandardMaterial({ color: '#fbfbfa', roughness: 0.72 }),
    platte: new T.MeshStandardMaterial({ color: '#eceef1', roughness: 0.9 }),
    rasen: new T.MeshStandardMaterial({ color: '#dfe3e6', roughness: 1 }),
    weg: new T.MeshStandardMaterial({ color: '#f6f6f5', roughness: 0.85 }),
    boden: new T.MeshStandardMaterial({ color: '#d9c7b0', roughness: 0.6 }),
    moebel: new T.MeshStandardMaterial({ color: '#f2f1ee', roughness: 0.8 }),
    blau: new T.MeshStandardMaterial({ color: '#1b2f63', roughness: 0.5 }),
    rahmen: new T.MeshStandardMaterial({ color: '#141c31', roughness: 0.45, metalness: 0.3 }),
    glas: new T.MeshStandardMaterial({ color: '#8fa6c9', roughness: 0.06, metalness: 0.25, transparent: true, opacity: 0.38, emissive: '#ffb765', emissiveIntensity: 0, depthWrite: false }),
    solar: new T.MeshStandardMaterial({ color: '#16254f', roughness: 0.18, metalness: 0.55 }),
    wasser: new T.MeshStandardMaterial({ color: '#365a9b', roughness: 0.05, metalness: 0.2, emissive: '#3f86ff', emissiveIntensity: 0 }),
    baum: new T.MeshStandardMaterial({ color: '#cfd8d2', roughness: 1 }),
    stamm: new T.MeshStandardMaterial({ color: '#b9ab99', roughness: 1 }),
    holz: new T.MeshStandardMaterial({ color: '#c3a27d', roughness: 0.65 }),
    lampe: new T.MeshStandardMaterial({ color: '#fff', emissive: '#ffc27a', emissiveIntensity: 0 }),
  };
  const g = { grund: new T.Group(), eg: new T.Group(), og: new T.Group(), dach: new T.Group() };
  const mesh = (geo: T.BufferGeometry, mat: T.Material, x: number, y: number, z: number, wo: T.Group, schatten = true) => {
    const o = new T.Mesh(geo, mat); o.position.set(x, y, z); o.castShadow = schatten; o.receiveShadow = true; wo.add(o); return o;
  };
  /** Quader, y bezeichnet die Unterkante. */
  const box = (w: number, h: number, d: number, x: number, y: number, z: number, mat: T.Material, wo: T.Group, r = 0) =>
    mesh(r ? new RoundedBoxGeometry(w, h, d, 3, r) : new T.BoxGeometry(w, h, d), mat, x, y + h / 2, z, wo);

  /** Wand mit Fensteröffnungen, Glas und Rahmen. */
  const wand = (laenge: number, x: number, z: number, drehung: number, loecher: Loch[], wo: T.Group) => {
    const w = new T.Group(); w.position.set(x, 0, z); w.rotation.y = drehung; wo.add(w);
    const s = new T.Shape(); s.moveTo(0, 0); s.lineTo(laenge, 0); s.lineTo(laenge, H); s.lineTo(0, H); s.closePath();
    for (const [a, b, u, o] of loecher) { const p = new T.Path(); p.moveTo(a, u); p.lineTo(a, o); p.lineTo(b, o); p.lineTo(b, u); p.closePath(); s.holes.push(p); }
    mesh(new T.ExtrudeGeometry(s, { depth: D, bevelEnabled: false }), m.weiss, 0, 0, -D, w);
    for (const [a, b, u, o] of loecher) {
      const br = b - a, ho = o - u, mz = -D * 0.55, f = 0.07;
      const glas = mesh(new T.PlaneGeometry(br, ho), m.glas, (a + b) / 2, (u + o) / 2, mz, w, false); glas.receiveShadow = false;
      box(br, f, 0.1, (a + b) / 2, u, mz, m.rahmen, w); box(br, f, 0.1, (a + b) / 2, o - f, mz, m.rahmen, w);
      const n = Math.max(1, Math.round(br / 1.5));
      for (let i = 0; i <= n; i++) box(f, ho, 0.1, Math.min(b - f / 2, Math.max(a + f / 2, a + (br * i) / n)), u, mz, m.rahmen, w);
    }
  };

  // Grundstück
  box(24, 0.5, 18, 1, -0.5, 0.6, m.platte, g.grund, 0.18);
  box(23, 0.06, 17, 1, 0, 0.6, m.rasen, g.grund);
  box(7.4, 0.12, 4.6, -3, 0.02, 6.4, m.weg, g.grund);
  box(5.4, 0.1, 2.3, -3, 0.07, 6.9, m.wasser, g.grund);
  box(4, 0.1, 5.2, 8.4, 0.02, 6.4, m.weg, g.grund);
  box(1.5, 0.1, 5, 2, 0.02, 6.5, m.weg, g.grund);
  for (let i = 0; i < 2; i++) { box(0.7, 0.18, 1.7, -7.8 + i * 1.1, 0.12, 6.7, m.moebel, g.grund, 0.06); box(0.7, 0.5, 0.14, -7.8 + i * 1.1, 0.14, 5.9, m.moebel, g.grund, 0.05); }
  const hecke = (w: number, d: number, x: number, z: number) => box(w, 1.15, d, x, 0, z, m.baum, g.grund, 0.16);
  hecke(20, 0.7, 0, -7.2); hecke(0.7, 14, -9.9, 0.4);
  const baum = (x: number, z: number, s: number) => {
    mesh(new T.CylinderGeometry(0.07 * s, 0.1 * s, 2 * s, 8), m.stamm, x, s, z, g.grund);
    mesh(new T.SphereGeometry(1.35 * s, 48, 32), m.baum, x, 2.9 * s, z, g.grund);
  };
  baum(-8.2, 2.6, 1.15); baum(-8, -4.6, 1.5); baum(11.3, -5.6, 1.35); baum(11.6, 1.2, 0.95);
  // Auto
  const auto = new T.Group(); auto.position.set(8.4, 0.1, 6.1); g.grund.add(auto);
  box(1.8, 0.62, 4.3, 0, 0.3, 0, m.blau, auto, 0.24); box(1.55, 0.55, 2.3, 0, 0.82, -0.2, m.rahmen, auto, 0.24);
  for (const x of [-0.82, 0.82]) for (const z of [-1.35, 1.35]) mesh(new T.CylinderGeometry(0.33, 0.33, 0.22, 24).rotateZ(Math.PI / 2), m.rahmen, x, 0.33, z, auto);

  // Erdgeschoss: x -6 bis 6, z -4 bis 4
  const eg = g.eg; eg.position.y = 0.1;
  box(12, 0.12, 8, 0, 0, 0, m.boden, eg);
  wand(12, -6, 4, 0, [[0.6, 6.6, 0.12, 2.6], [7.4, 8.5, 0.12, 2.4], [9.5, 11.3, 0.9, 2.4]], eg);
  wand(12, 6, -4, Math.PI, [[1.2, 3.2, 0.9, 2.4], [6, 10.5, 0.12, 2.6]], eg);
  wand(8, 6, 4, Math.PI / 2, [[2, 3.6, 0.9, 2.4], [5, 6.6, 0.9, 2.4]], eg);
  wand(8, -6, -4, -Math.PI / 2, [[1.2, 6.4, 0.12, 2.6]], eg);
  box(0.16, H, 4.4, 1, 0, -1.6, m.weiss, eg); box(3.4, H, 0.16, 2.8, 0, 0.6, m.weiss, eg); box(0.16, H, 2.6, 3.4, 0, -2.5, m.weiss, eg);
  // Einrichtung Erdgeschoss
  box(3, 0.42, 1.05, -3.6, 0.14, 1.4, m.moebel, eg, 0.12); box(3, 0.5, 0.3, -3.6, 0.42, 0.95, m.moebel, eg, 0.1); box(1.05, 0.42, 1.9, -5, 0.14, 2.3, m.moebel, eg, 0.12);
  box(1.4, 0.28, 0.8, -3.2, 0.14, 2.7, m.holz, eg, 0.05); box(2.6, 0.08, 1.1, -3, 0.86, -1.6, m.holz, eg, 0.03);
  for (const x of [-4, -3, -2]) for (const z of [-2.45, -0.75]) box(0.45, 0.8, 0.45, x, 0.12, z, m.blau, eg, 0.08);
  for (const x of [-4.1, -1.9]) box(0.08, 0.76, 0.8, x, 0.12, -1.6, m.rahmen, eg);
  box(0.65, 0.92, 3, 0.5, 0.12, -2.2, m.moebel, eg, 0.03); box(2, 0.92, 0.8, -0.9, 0.12, 0.4, m.blau, eg, 0.03);
  for (let i = 0; i < 9; i++) box(1.05, 0.17 + i * 0.27, 0.27, 5.1, 0.12, 0.2 - i * 0.28, m.weiss, eg);
  for (let i = 0; i < 7; i++) box(0.07, 2.62, 0.1, 2.72 + i * 0.13, 0.05, 4.05, m.holz, eg);

  // Obergeschoss: x -2.5 bis 8.6, z -3.2 bis 4.9
  const og = g.og; og.position.y = 0.1 + H;
  box(12.5, 0.28, 8.5, 0, 0, 0, m.weiss, og); box(11.9, 0.3, 9.1, 3.05, 0, 0.95, m.weiss, og);
  const o = new T.Group(); o.position.y = 0.3; og.add(o);
  box(11.1, 0.06, 8.1, 3.05, 0, 0.85, m.boden, o);
  wand(11.1, -2.5, 4.9, 0, [[0.6, 5.1, 0.1, 2.55], [6.2, 10.4, 0.1, 2.55]], o);
  wand(11.1, 8.6, -3.2, Math.PI, [[1, 3.4, 0.9, 2.4], [5.6, 8, 0.9, 2.4]], o);
  wand(8.1, 8.6, 4.9, Math.PI / 2, [[1.2, 1.9, 0.3, 2.5], [2.9, 3.6, 0.3, 2.5], [4.6, 5.3, 0.3, 2.5]], o);
  wand(8.1, -2.5, -3.2, -Math.PI / 2, [[1.8, 6, 0.1, 2.55]], o);
  box(0.16, H, 8, 3.1, 0, 0.85, m.weiss, o); box(5.2, H, 0.16, 5.8, 0, 0.2, m.weiss, o); box(3.4, H, 0.16, 1.4, 0, -0.3, m.weiss, o);
  const bett = (x: number, z: number) => { box(1.9, 0.4, 2.2, x, 0.06, z, m.moebel, o, 0.1); box(1.9, 0.95, 0.14, x, 0.06, z - 1.1, m.holz, o, 0.04); box(1.86, 0.12, 1.3, x, 0.42, z + 0.42, m.blau, o, 0.05); for (const a of [-0.45, 0.45]) box(0.7, 0.16, 0.42, x + a, 0.44, z - 0.75, m.weiss, o, 0.07); };
  bett(0.3, 1.7); bett(5.8, 1.8); box(0.6, 2.2, 2.4, 8, 0.06, 2.9, m.moebel, o, 0.03); box(1.7, 0.55, 0.8, 7.4, 0.06, -2.3, m.moebel, o, 0.2); box(1.6, 0.74, 0.7, 0.4, 0.06, -2.4, m.holz, o, 0.03);
  // Dachterrasse und Stütze
  for (const [w, d, x, z] of [[3.5, 0.03, -4.4, 4.1], [0.03, 8.2, -6.1, 0]] as const) { const p = mesh(new T.BoxGeometry(w, 0.95, d), m.glas, x, 0.75, z, og, false); p.receiveShadow = false; }
  box(1.6, 0.4, 0.7, -4.5, 0.28, -2, m.moebel, og, 0.1); box(0.7, 0.4, 1.6, -5.2, 0.28, -0.7, m.moebel, og, 0.1);
  box(0.16, H, 0.16, 8.2, -H, 4.5, m.rahmen, og);

  // Dach
  const da = g.dach; da.position.y = 0.1 + H * 2 + 0.3;
  box(12, 0.36, 9.2, 3.05, 0, 1, m.weiss, da); box(11.4, 0.06, 8.6, 3.05, 0.36, 1, m.platte, da);
  for (let r = 0; r < 2; r++) for (let i = 0; i < 4; i++) { const p = box(1.55, 0.06, 2.3, -1.2 + i * 1.7, 0.62, -1 + r * 2.9, m.solar, da); p.rotation.x = 0.2; }
  box(1.7, 0.3, 1.7, 7, 0.4, 2.6, m.weiss, da); mesh(new T.PlaneGeometry(1.4, 1.4).rotateX(-Math.PI / 2), m.glas, 7, 0.72, 2.6, da, false); box(0.7, 1, 0.7, 7.2, 0.4, -1.4, m.weiss, da);

  // Licht im Haus
  const lichter = [[-3, 2.2, 1, eg], [3.4, 2.2, 2.4, eg], [0.4, 2.3, 2.6, o], [5.8, 2.3, 2.8, o]].map(([x, y, z, wo]) => { const l = new T.PointLight('#ffb566', 0, 11, 1.7); l.position.set(x as number, y as number, z as number); (wo as T.Group).add(l); return l; });
  for (let i = 0; i < 4; i++) box(0.12, 0.4, 0.12, 0.95, 0, 4.9 + i * 1.15, m.lampe, g.grund);
  const alles = new T.Group(); alles.add(g.grund, eg, og, da); alles.position.set(-1, 0, -0.4);
  return { alles, g, m, lichter, ogY: og.position.y, dachY: da.position.y };
}
