/* Dreh an der Uhr (ClockPick.astro): Die Sonne lässt sich ziehen. Ein ganzer Kreis sind
   24 Stunden, zwölf steht oben. Ohne Skript tippt man die Zeiten auf dem Rand an. */
for (const day of document.querySelectorAll('[data-day]')) {
  const clock = day.querySelector('.glw-day__clock'), sun = clock.querySelector('.glw-day__sun');
  const inputs = [...clock.querySelectorAll('input')], hours = inputs.map((input) => +input.value);
  let held = false, touched = false;

  const turn = ({ clientX, clientY }) => {
    const { left, top, width, height } = clock.getBoundingClientRect();
    const hour = (Math.atan2(clientY - top - height / 2, clientX - left - width / 2) / Math.PI * 12 + 42) % 24;
    day.style.setProperty('--hour', (Math.round(hour * 12) / 12).toFixed(4));
    /* Es gilt, was zuletzt war. Vor dem ersten am Morgen ist das die Nacht davor. */
    const now = hours.findLastIndex((at) => at <= hour + 0.05);
    inputs.at(now).checked = true;
  };
  const start = (e) => {
    /* Mit dem Finger nur an der Sonne, sonst bliebe die Seite an der Uhr hängen. */
    if (e.button || (e.pointerType !== 'mouse' && e.target !== sun)) return;
    if (e.target !== sun && e.target.closest('label')) return;
    held = touched = true;
    clock.setPointerCapture(e.pointerId);
    day.classList.add('is-turning');
    turn(e);
    e.preventDefault();
  };
  const stop = () => { held = false; day.classList.remove('is-turning'); };

  clock.addEventListener('pointerdown', start);
  clock.addEventListener('pointermove', (e) => { if (held) turn(e); });
  for (const end of ['pointerup', 'pointercancel']) clock.addEventListener(end, stop);
  /* Eine Zeit angetippt oder mit den Pfeiltasten gewählt: Dorthin gleitet die Sonne von allein. */
  for (const input of inputs) input.addEventListener('change', () => { touched = true; day.style.removeProperty('--hour'); });

  /* Bis jemand dreht, richtet sich die Uhr nach der Seite: hell am Morgen, dunkel am Abend. */
  const root = document.documentElement;
  const follow = () => { if (!touched) inputs.at(root.dataset.theme === 'light' ? 0 : Math.max(0, hours.findLastIndex((at) => at < 20))).checked = true; };
  new MutationObserver(follow).observe(root, { attributes: true, attributeFilter: ['data-theme'] });
  follow();
}
