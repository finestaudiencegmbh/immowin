// Überschriften sauber umbrechen: wenige, ausgewogene Zeilen ohne einzelnes Wort am Ende. Ohne Skript gleicht das CSS die Zeilen aus.
// data-umbruch (Handy) und data-umbruch-breit (größere Bildschirme) geben vor, nach wie vielen Wörtern eine neue Zeile beginnt.
const lose = /^(in|im|am|an|auf|der|die|das|den|dem|ein|eine|und|oder|für|zu|zum|mit|von|vom|ihr|ihre|ihrer|ihren|ihrem|unsere|wie|was|ist|sie|wir|so|beim)$/i;
const mass = document.createElement('div'); mass.setAttribute('aria-hidden', 'true');
mass.style.cssText = 'position:absolute;left:0;top:0;width:0;height:0;overflow:hidden;visibility:hidden;white-space:pre;contain:strict';

// So wenige Zeilen wie möglich, möglichst gleich breit. Bei gleichwertigen Umbrüchen gewinnt der, der nach unten schmaler wird.
export function zeilenzahl(breiten: number[], luecke: number, platz: number) {
  let z = 1, w = 0; for (const b of breiten) { if (b > platz) return Infinity; if (w && w + luecke + b > platz) { z++; w = b; } else w += (w ? luecke : 0) + b; } return z;
}
export function teile(breiten: number[], luecke: number, platz: number, woerter: string[]): number[] {
  const n = breiten.length, zeilen = zeilenzahl(breiten, luecke, platz); let ergebnis: number[] = [], best = Infinity;
  const suche = (ab: number, rest: number, vorher: number, kosten: number, schnitte: number[]) => {
    let w = -luecke;
    for (let e = ab + 1; e <= n - rest + 1; e++) {
      w += luecke + breiten[e - 1]; if (w > platz) break; if (rest === 1 && e < n) continue;
      const k = kosten + (w / platz) ** 2 + (rest > 1 && lose.test(woerter[e - 1]) ? 0.05 : 0) + Math.max(0, w - vorher) / platz * 0.25;
      if (rest > 1) suche(e, rest - 1, w, k, [...schnitte, e]); else if (k < best) { best = k; ergebnis = schnitte; }
    }
  };
  suche(0, zeilen, Infinity, 0, []); return ergebnis;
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
  const fest = !!el.closest('.glas-halt'), worte = knoten.map((k) => k.wort), wunsch = innerWidth <= 700 ? el.dataset.umbruch : el.dataset.umbruchBreit;
  const miss = (f: number) => { el.style.fontSize = f < 1 ? `${groesse * f}px` : ''; if (!fest) el.style.width = '100%'; const platz = el.clientWidth - 1; el.style.width = ''; return { f, platz, z: zeilenzahl(breiten.map((b) => b * f), luecke * f, platz) }; };
  // Spart eine etwas kleinere Schrift eine ganze Zeile, wird sie genommen. Sonst bleibt die Größe, wie sie ist.
  const voll = miss(1); let wahl = voll;
  if (!wunsch && el.tagName !== 'H3') for (const f of el.tagName === 'H1' ? [0.97, 0.94, 0.91, 0.88] : [0.97]) { const m = miss(f); if (m.z < voll.z) { wahl = m; break; } }
  miss(wahl.f); if (wahl.z === Infinity) { el.style.fontSize = ''; return; }
  const vorgabe = wunsch?.split(',').map(Number), passt = vorgabe && [...vorgabe, worte.length].every((e, i) => { const a = i ? vorgabe[i - 1] : 0; return breiten.slice(a, e).reduce((x, y) => x + y + luecke, -luecke) <= wahl.platz + 1; });
  const schnitte = passt ? vorgabe! : teile(breiten.map((b) => b * wahl.f), luecke * wahl.f, wahl.platz, worte);
  for (const i of [...schnitte].reverse()) {
    const br = document.createElement('br'), k = knoten[i]; br.className = 'zeile';
    // Der Umbruch gehört vor das Wort, bei einzeln bewegten Wörtern vor deren Hülle.
    let ziel: Node = k.text; if (k.von) ziel = k.text.splitText(k.von); else while (ziel.parentNode !== el && !ziel.previousSibling) ziel = ziel.parentNode!;
    ziel.parentNode!.insertBefore(br, ziel);
  }
  el.style.whiteSpace = 'nowrap';
}

const alle = [...document.querySelectorAll<HTMLElement>('main :is(h1,h2,h3)')], stand = new WeakMap<Element, number>();
document.body.append(mass);
const lies = new ResizeObserver((e) => { for (const { target, contentRect } of e) { const w = Math.round(contentRect.width); if (!w || stand.get(target) === w) continue; stand.set(target, w); alle.forEach((h) => { if (h.parentElement === target) forme(h); }); } dispatchEvent(new Event('zeilen')); });
const starte = () => alle.forEach((h) => h.parentElement && lies.observe(h.parentElement));
starte();
document.fonts?.ready.then(() => { alle.forEach(forme); dispatchEvent(new Event('zeilen')); });
