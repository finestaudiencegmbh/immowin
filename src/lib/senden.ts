import { sammle } from './anfrage';
// Sendet Formulare ohne Neuladen. Ohne JavaScript übernimmt der normale Formularversand.
document.querySelectorAll<HTMLFormElement>('form.anfrage').forEach((form) => {
  form.addEventListener('submit', async (e) => {
    if (e.defaultPrevented) return;
    e.preventDefault();
    const knopf = form.querySelector<HTMLButtonElement>('button:not([type=button])')!, fehler = form.querySelector('.fehler')!, text = knopf.textContent;
    fehler.textContent = ''; knopf.disabled = true; knopf.textContent = 'Wird gesendet';
    try {
      const daten = sammle(new FormData(form));
      const r = await fetch(form.action, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(daten) });
      if (!r.ok) throw new Error((await r.json().catch(() => null))?.fehler);
      location.href = '/danke';
    } catch (err) {
      fehler.textContent = (err instanceof Error && !(err instanceof TypeError) && err.message) || 'Das hat leider nicht geklappt. Bitte rufen Sie uns an: 069 150 295 59.';
      knopf.disabled = false; knopf.textContent = text;
    }
  });
});
