// Überschriften in Trichterform: Jede Zeile ist höchstens so breit wie die Zeile darüber.
// Am Handy kann data-umbruch die Wörter vorgeben, vor denen eine neue Zeile beginnt.
// Passt das in der vorgesehenen Größe nicht, wird die Schrift ein wenig kleiner. Ohne Skript gleicht das CSS die Zeilen aus.
const lose = /^(in|im|am|an|auf|der|die|das|den|dem|ein|eine|und|oder|für|zu|zum|mit|von|vom|ihr|ihre|ihrer|ihren|ihrem|unsere|wie|was|ist|sie|wir|so|beim)$/i;
const mass = document.createElement('div'); mass.setAttribute('aria-hidden', 'true');
mass.style.cssText = 'position:absolute;left:0;top:0;width:0;height:0;overflow:hidden;visibility:hidden;white-space:pre;contain:strict';

export function teile(breiten: number[], luecke: number, platz: number, woerter: string[], spiel = 0.5): number[] | null {
  const n = breiten.length; let ergebnis: number[] | null = null;
  const weite = (a: number, e: number) => { let w = luecke * (e - a - 1); for (let i = a; i < e; i++) w += breiten[i]; return w; };
  const mindestens = (() => { let z = 1, w = 0; for (const b of breiten) { if (w && w + luecke + b > platz) { z++; w = b; } else w += (w ? luecke : 0) + b; } return z; })();
  for (let zeilen = mindestens; zeilen <= Math.min(n, mindestens + 1) && !ergebnis; zeilen++) {
    let best = Infinity;
    const suche = (ab: number, rest: number, vorher: number, summe: number, schnitte: number[]) => {
      if (rest === 1) { const w = weite(ab, n); if (w > platz || w > vorher + spiel) return; const s = summe + w * w; if (s < best) { best = s; ergebnis = schnitte; } return; }
      for (let e = ab + 1; e <= n - rest + 1; e++) { const w = weite(ab, e); if (w > platz || w > vorher + spiel) break; suche(e, rest - 1, w, summe + w * w + (lose.test(woerter[e - 1]) ? platz * platz * 0.12 : 0), [...schnitte, e]); }
    };
    suche(0, zeilen, platz, 0, []);
  }
  return ergebnis;
}

function forme(el: HTMLElement) {
  if (!el.isConnected || !el.offsetParent) return;
  el.querySelectorAll('br.zeile').forEach((b) => b.remove()); el.normalize(); el.style.whiteSpace = el.style.fontSize = '';
  const knoten: { text: Text; von: number; wort: string }[] = [], lauf = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  while (lauf.nextNode()) { const t = lauf.currentNode as Text; if (t.parentElement!.closest('small')) continue; for (const m of t.data.matchAll(/[^ \n\t]+/g)) knoten.push({ text: t, von: m.index!, wort: m[0] }); }
  if (knoten.length < 2) return;
  const stil = getComputedStyle(el), groesse = parseFloat(stil.fontSize); mass.style.font = stil.font; mass.style.letterSpacing = stil.letterSpacing; mass.textContent = '';
  const probe = (t: string) => { const s = document.createElement('span'); s.textContent = t; mass.append(s); return s; };
  const spans = knoten.map((k) => probe(k.wort)), leer = probe(' '), breiten = spans.map((s) => s.getBoundingClientRect().width), luecke = leer.getBoundingClientRect().width;
  const fest = !!el.closest('.glas-halt'), kleinste = el.tagName === 'H3' ? 1 : 0.72;
  for (let f = 1; f >= kleinste - 0.001; f -= 0.04) {
    if (f < 1) el.style.fontSize = `${groesse * f}px`;
    if (!fest) el.style.width = '100%'; const platz = el.clientWidth - 1; el.style.width = '';
    const vorgabe = innerWidth <= 700 && el.dataset.umbruch, schnitte = vorgabe ? vorgabe.split(',').map(Number) : teile(breiten.map((b) => b * f), luecke * f, platz, knoten.map((k) => k.wort)); if (!schnitte) continue;
    for (const i of [...schnitte].reverse()) {
      const br = document.createElement('br'), k = knoten[i]; br.className = 'zeile';
      // Der Umbruch gehört vor das Wort, bei einzeln bewegten Wörtern vor deren Hülle.
      let ziel: Node = k.text; if (k.von) ziel = k.text.splitText(k.von); else while (ziel.parentNode !== el && !ziel.previousSibling) ziel = ziel.parentNode!;
      ziel.parentNode!.insertBefore(br, ziel);
    }
    el.style.whiteSpace = 'nowrap'; return;
  }
  el.style.fontSize = '';
}

const alle = [...document.querySelectorAll<HTMLElement>('main :is(h1,h2,h3)')], stand = new WeakMap<Element, number>();
document.body.append(mass);
const lies = new ResizeObserver((e) => { for (const { target, contentRect } of e) { const w = Math.round(contentRect.width); if (!w || stand.get(target) === w) continue; stand.set(target, w); alle.forEach((h) => { if (h.parentElement === target) forme(h); }); } dispatchEvent(new Event('zeilen')); });
const starte = () => alle.forEach((h) => h.parentElement && lies.observe(h.parentElement));
starte();
document.fonts?.ready.then(() => { alle.forEach(forme); dispatchEvent(new Event('zeilen')); });
