/* Extracted from the original SuluSU Clinic application. */
/* ============================================================
   INIT
   ============================================================ */
(function init() {
  loadDB();
  applyTheme(safeGet(THEME_KEY) || 'light');
  wireEvents();

  const s = (function() {
    try { return JSON.parse(safeGet(SESSION_KEY)); } catch (e) { return null; }
  })();

  if (s && s.username) {
    const live = DB.users.find(function(u){ return u.username === s.username; });
    if (live) {
      state.user = live;
      showApp();
      if (!location.hash) location.hash = '#/dashboard';
    } else {
      safeRemove(SESSION_KEY);
      showAuth();
    }
  } else {
    showAuth();
  }
})();
