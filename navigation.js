/* Extracted from the original SuluSU Clinic application. */
/* ---------- nav config ---------- */
const NAV_ITEMS = {
  dashboard:     { label: 'Dashboard',       ic: '🏠' },
  patients:      { label: 'Patients',        ic: '👥' },
  appointments:  { label: 'Appointments',    ic: '📅' },
  records:       { label: 'Medical Records', ic: '📋' },
  prescriptions: { label: 'Prescriptions',   ic: '💊' },
  certificates:  { label: 'Certificates',    ic: '📄' },
  reports:       { label: 'Reports',         ic: '📊' },
  announcements: { label: 'Announcements',   ic: '📢' },
  users:         { label: 'User Accounts',   ic: '👤' },
  logs:          { label: 'Activity Logs',   ic: '🕒' },
  profile:       { label: 'My Profile',      ic: '⚙️' }
};

function allowedNav() {
  const r = state.user && state.user.role;
  if (r === 'admin') return Object.keys(NAV_ITEMS);
  if (r === 'doctor' || r === 'nurse')
    return ['dashboard','patients','appointments','records','prescriptions','certificates','announcements','profile'];
  return ['dashboard','appointments','records','prescriptions','announcements','profile'];
}

function updateDrawerAvatar(u) {
  const el = $('#drawerAvatar');
  if (!el) return;
  const safe = safeImgSrc(u && u.avatar);
  if (safe) el.innerHTML = '<img src="' + safe + '" alt="">';
  else el.textContent = initials(u && u.name || '');
}

function refreshDrawer() {
  const u = state.user;
  if (!u) return;
  updateDrawerAvatar(u);
  $('#drawerName').textContent = u.name || '';
  $('#drawerRole').textContent = u.role || '';
  $('#drawerNav').innerHTML = allowedNav().map(function(k) {
    return '<a href="#/' + k + '" data-nav="' + k + '"><span class="ic">' + NAV_ITEMS[k].ic + '</span>' + NAV_ITEMS[k].label + '</a>';
  }).join('');
  highlightNav();
}

function refreshBottomNav() {
  const allowed = allowedNav();
  const preferred = ['dashboard','appointments','patients','records','announcements','reports']
    .filter(function(k){ return allowed.indexOf(k) !== -1; }).slice(0, 4);
  $('#bottomNav').innerHTML = preferred.map(function(k) {
    return '<a href="#/' + k + '" data-nav="' + k + '"><span class="ic">' + NAV_ITEMS[k].ic + '</span>' + NAV_ITEMS[k].label.split(' ')[0] + '</a>';
  }).join('');
  highlightNav();
}

function highlightNav() {
  $$('[data-nav]').forEach(function(a) {
    if (a.dataset.nav === state.route) a.classList.add('active');
    else a.classList.remove('active');
  });
}

