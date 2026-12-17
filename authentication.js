/* Extracted from the original SuluSU Clinic application. */
/* ---------- theme ---------- */
function applyTheme(t) {
  if (t === 'dark') document.body.classList.add('dark');
  else document.body.classList.remove('dark');
  const btn = $('#themeBtn');
  if (btn) btn.textContent = t === 'dark' ? '☀️' : '🌙';
  safeSet(THEME_KEY, t);
}

/* ---------- auth ---------- */
function showAuth() {
  const a = $('#authScreen'); if (a) a.classList.remove('hidden');
  const b = $('#appScreen'); if (b) b.classList.add('hidden');
  const d = $('#drawer'); if (d) d.classList.remove('open');
  const o = $('#overlay'); if (o) o.classList.remove('show');
}

function showApp() {
  const a = $('#authScreen'); if (a) a.classList.add('hidden');
  const b = $('#appScreen'); if (b) b.classList.remove('hidden');
  refreshDrawer();
  refreshBottomNav();
  route();
}

function logout() {
  logAction('Logged out');
  state.user = null;
  safeRemove(SESSION_KEY);
  showAuth();
  toast('Signed out');
}

