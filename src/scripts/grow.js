/* Von Seite zu Seite: Die angetippte Karte wächst in ihre Seite, beim Zurück faltet
   sie sich wieder ein. Den Übergang macht der Browser (@view-transition in site.css),
   hier bekommen Karte und Seitenkopf nur denselben Namen, und nur solange er läuft:
   Ein Name, der stehen bleibt, schneidet das Glas darin von der Seite ab.

   Karte: [data-grow] mit dem Link darin. Kopf der Seite dahinter: #grown. Das Skript
   steht im <head> (scene/Grow.astro), sonst käme es für das erste Bild zu spät.
   Browser ohne Übergänge zwischen Seiten (Firefox) wechseln wie immer. */
(function () {
  var path = function (url) { return new URL(url, location.href).pathname.replace(/\/*$/, '/'); };
  var card = function (url) {
    return Array.prototype.find.call(document.querySelectorAll('[data-grow]'), function (one) {
      return Array.prototype.some.call(one.querySelectorAll('a[href]'), function (a) { return path(a.href) === path(url); });
    });
  };
  var name = function (box, transition) {
    if (!box) return;
    box.style.viewTransitionName = 'glw-card';
    var off = function () { box.style.viewTransitionName = ''; };
    transition.finished.then(off, off);
  };
  /* Die alte Seite geht: Führt der Weg in eine ihrer Karten, wächst die, sonst faltet sich ihr Kopf. */
  addEventListener('pageswap', function (e) {
    var to = e.activation && e.activation.entry && e.activation.entry.url;
    if (e.viewTransition && to) name(card(to) || document.getElementById('grown'), e.viewTransition);
  });
  /* Die neue kommt: Woher man kommt, sagt, welche Karte es war. */
  addEventListener('pagereveal', function (e) {
    var from = window.navigation && navigation.activation && navigation.activation.from && navigation.activation.from.url;
    if (e.viewTransition && from) name(card(from) || document.getElementById('grown'), e.viewTransition);
  });
})();
