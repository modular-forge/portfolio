// Applies the theme the visitor chose with the theme toggle, and a pause chosen with the motion
// toggle, before the first paint, so the page never shows the other theme or a spark first. A
// same-origin file, not an inline script, so a CSP with script-src 'self' allows it. Without a
// stored choice the system preference applies (styles.scss).
(function () {
  var root = document.documentElement;
  root.classList.add('js');
  try {
    var theme = localStorage.getItem('theme');
    if (theme === 'light' || theme === 'dark') root.setAttribute('data-theme', theme);
    if (localStorage.getItem('motion') === 'paused') root.setAttribute('data-motion', 'paused');
  } catch (error) {
    // Storage blocked (private mode, site data disabled): keep the system preference and motion.
  }
})();
