/* Fragen durchsuchen (FaqSearch.astro). Groß, klein und Akzente sind egal: „prufung“
   findet „Prüfung“. Gesucht wird nur in dem, was die gewählte Zielgruppe liest. */
const root = document.documentElement;
const plain = (text) => text.toLowerCase().replace(/[\u00c0-\u024f]/g, (c) => c.normalize('NFD')[0]);

/** Streicht die Wörter in einem Textknoten an, von hinten, damit die Stellen davor gültig bleiben. */
const paint = (node, words) => {
  const text = plain(node.data), at = [];
  for (const word of words) for (let i = text.indexOf(word); i >= 0; i = text.indexOf(word, i + word.length)) at.push([i, i + word.length]);
  let before = Infinity;
  for (const [from, to] of at.sort((a, b) => b[0] - a[0])) {
    if (to > before) continue;
    const range = document.createRange();
    range.setStart(node, from); range.setEnd(node, to);
    range.surroundContents(document.createElement('mark'));
    before = from;
  }
  return at.length > 0;
};

for (const ask of document.querySelectorAll('[data-ask]')) {
  const field = ask.querySelector('[type="search"]'), items = [...ask.querySelectorAll('.glass-accordion__item')];
  const list = ask.querySelector('.glw-ask__list'), count = ask.querySelector('[role="status"]'), none = ask.querySelector('.glw-ask__none');
  const open = (item, on) => { item.classList.toggle('is-open', on); item.querySelector('.glass-accordion__trigger').setAttribute('aria-expanded', String(on)); };
  let searching = false;

  const run = () => {
    const words = plain(field.value).split(/\s+/).filter((word) => word.length > 1), other = root.dataset.audience === 'b2b' ? '.only-b2c' : '.only-b2b';
    /* Solange gesucht wird, behält die Liste ihre Höhe. Sonst spränge, was darunter steht. */
    if (words.length && !searching) list.style.minHeight = `${list.offsetHeight}px`;
    let hits = 0;
    for (const item of items) {
      for (const mark of item.querySelectorAll('mark')) mark.replaceWith(mark.textContent);
      item.normalize();
      if (item.matches(other)) continue;
      const nodes = [], walk = document.createTreeWalker(item, NodeFilter.SHOW_TEXT);
      while (walk.nextNode()) if (!walk.currentNode.parentElement.closest(other)) nodes.push(walk.currentNode);
      const text = plain(`${nodes.map((node) => node.data).join(' ')} ${item.dataset.also ?? ''}`);
      const hit = words.every((word) => text.includes(word));
      item.classList.toggle('is-out', !hit);
      if (hit) hits += 1;
      if (words.length) { if (hit) nodes.forEach((node) => paint(node, words)); open(item, hit); }
    }
    /* Feld wieder leer: Es steht da wie am Anfang. */
    if (searching && !words.length) { items.forEach((item, i) => open(item, !i)); list.style.minHeight = ''; }
    searching = words.length > 0;
    count.textContent = !searching ? '' : hits === 1 ? count.dataset.one : count.dataset.many.replace('#', hits);
    none.hidden = hits > 0;
  };

  field.addEventListener('input', run);
  for (const one of ask.querySelectorAll('[data-try]')) one.addEventListener('click', () => { field.value = one.dataset.try; run(); field.focus({ preventScroll: true }); });
  /* Die Zielgruppe wechselt site.js beim Klick, danach gilt die Suche für die andere. */
  for (const button of document.querySelectorAll('[data-audience-btn]')) button.addEventListener('click', () => queueMicrotask(() => { if (searching) run(); }));
}
