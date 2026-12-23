export function nebenkosten(preis: number, makler: number, notar = 1.5, grundbuch = 0.5, steuer = 6) {
  const p = Number.isFinite(preis) ? Math.max(0, preis) : 0, m = Number.isFinite(makler) ? Math.max(0, makler) : 0;
  const anteil = (s: number) => Math.round((p * s) / 100);
  const r = { steuer: anteil(steuer), notar: anteil(notar), grundbuch: anteil(grundbuch), makler: anteil(m) };
  const summe = r.steuer + r.notar + r.grundbuch + r.makler;
  return { ...r, summe, gesamt: p + summe };
}
