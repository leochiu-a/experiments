// Every route renders the whole roll, so the page asked for is further down it. This runs as soon
// as the roll is parsed, before the page is drawn, and opens the roll there (or at the element the
// address's hash names on that page). The roll (roll.ts) holds it there once the app is running.
const openAt = `(function () {
  try {
    var roll = document.getElementById('stories');
    var at = roll && roll.getAttribute('data-at');
    var views = roll ? roll.querySelectorAll(':scope > [data-taxi-view]') : [];
    for (var i = 0; i < views.length; i++) {
      var view = views[i];
      if (view.getAttribute('data-path') !== at) continue;
      var target = view.querySelector(':scope > .press-margin') || view;
      var named = location.hash.length > 1 ? document.getElementById(decodeURIComponent(location.hash.slice(1))) : null;
      if (named && view.contains(named)) target = named;
      else if (i === 0) return;
      window.scrollTo(0, Math.max(0, Math.round(target.getBoundingClientRect().top + window.scrollY)));
      return;
    }
  } catch (error) {}
})();`;

export function OpenAt() {
  return <script dangerouslySetInnerHTML={{ __html: openAt }} />;
}
