/* Language bootstrap — loaded after i18n.js, before app.js */
(function () {
  "use strict";
  if (!window.AurexI18n) return;

  window.__aurexLangReady = window.AurexI18n.init();
})();
