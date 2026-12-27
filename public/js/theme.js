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

  document.addEventListener('DOMContentLoaded', function () {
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
