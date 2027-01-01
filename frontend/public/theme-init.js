// Runs before the first paint so the page never flashes in the wrong theme.
// Keep in step with src/context/ThemeContext.jsx. A separate file, because the
// Content-Security-Policy blocks inline scripts.
(function () {
  var saved = null;
  try {
    saved = localStorage.getItem('portfolio-theme');
  } catch {
    // Storage is blocked: fall back to the system setting.
  }
  var dark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  document.documentElement.setAttribute('data-theme', saved || (dark ? 'dark' : 'light'));
})();
