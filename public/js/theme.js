// Runs in <head> so the saved theme and phone choice apply before the first paint.
(function () {
  var root = document.documentElement;
  root.classList.add('js');
  try {
    var saved = localStorage.getItem('tt-site-theme');
    if (saved === 'light' || saved === 'dark') root.dataset.theme = saved;
  } catch (e) { /* storage blocked: follow the system */ }

  // iOS or Android: the visitor's own choice first, otherwise the phone they are using.
  var os = null;
  try { os = localStorage.getItem('tt-site-os'); } catch (e) { /* storage blocked */ }
  if (os !== 'ios' && os !== 'android') os = /Android/i.test(navigator.userAgent) ? 'android' : 'ios';
  root.dataset.os = os;

  // What the visitor is holding. Computers are offered both apps; phones only the chosen one.
  var agent = navigator.userAgent;
  root.dataset.device = /Android/i.test(agent) ? 'android' : /iPhone|iPad|iPod/.test(agent) ? 'iphone' : 'desktop';

  // The header menu on narrow screens.
  function setUpMenu() {
    var toggle = document.getElementById('menuButton');
    var menu = document.getElementById('navMenu');
    if (!toggle || !menu) return;
    function set(open) {
      toggle.setAttribute('aria-expanded', String(open));
      menu.classList.toggle('open', open);
    }
    function isOpen() { return menu.classList.contains('open'); }
    function outside(target) { return isOpen() && !menu.contains(target) && !toggle.contains(target); }
    toggle.addEventListener('click', function () { set(!isOpen()); });
    menu.addEventListener('click', function (event) { if (event.target.closest('a')) set(false); });
    document.addEventListener('keydown', function (event) {
      if (event.key !== 'Escape' || !isOpen()) return;
      set(false);
      toggle.focus();
    });
    document.addEventListener('pointerdown', function (event) { if (outside(event.target)) set(false); });
    // Tabbing out of the menu closes it, so it never hides the focused element.
    document.addEventListener('focusin', function (event) { if (outside(event.target)) set(false); });
  }

  document.addEventListener('DOMContentLoaded', function () {
    setUpMenu();
    var button = document.getElementById('themeToggle');
    if (!button) return;
    var system = matchMedia('(prefers-color-scheme: dark)');
    function isDark() { return root.dataset.theme ? root.dataset.theme === 'dark' : system.matches; }
    function label() { button.setAttribute('aria-label', isDark() ? 'Use light theme' : 'Use dark theme'); }
    button.addEventListener('click', function () {
      var next = isDark() ? 'light' : 'dark';
      root.dataset.theme = next;
      try { localStorage.setItem('tt-site-theme', next); } catch (e) { /* not saved */ }
      label();
    });
    system.addEventListener('change', label);
    label();
  });
})();
