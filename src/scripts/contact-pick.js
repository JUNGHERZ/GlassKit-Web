/* Kurzes Formular (ContactPick.astro): Die Antwort kommt an derselben Stelle,
   Frage und Antwort liegen übereinander. Ohne JavaScript schickt das Formular
   selbst ab. */
for (const form of document.querySelectorAll('[data-last-form]')) {
  const ask = form.querySelector('.glw-last__ask'), answer = form.querySelector('.glw-last__answer');
  const button = form.querySelector('[type="submit"]'), failed = form.querySelector('.glw-last__failed');
  /* Beim Senden ein Ring statt disabled: Einem gesperrten Knopf nimmt der Browser den Fokus. */
  const busy = (on) => { for (const name of ['aria-busy', 'aria-disabled']) { if (on) button.setAttribute(name, 'true'); else button.removeAttribute(name); } };
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (form.elements.botcheck?.value || button.getAttribute('aria-busy') === 'true') return;
    failed.hidden = true;
    const endpoint = form.getAttribute('action');
    if (endpoint) {
      busy(true);
      try {
        const res = await fetch(endpoint, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
      } catch { failed.hidden = false; return; } finally { busy(false); }
    }
    form.classList.add('is-sent');
    ask.inert = true;
    answer.hidden = false;
    answer.focus({ preventScroll: true });
  });
}
