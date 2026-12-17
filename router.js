/* Extracted from the original SuluSU Clinic application. */
/* ---------- router ---------- */
function route() {
  if (!state.user) return;
  try {
    const raw = (location.hash || '').replace(/^#\/?/, '') || 'dashboard';
    const parts = raw.split('/');
    const name = parts[0];
    const params = parts.slice(1);
    state.route = name;
    state.params = params;
    const view = VIEWS[name] || VIEWS.dashboard;
    const html = view(params);
    $('#main').innerHTML = html || '';
    const item = NAV_ITEMS[name] || NAV_ITEMS.dashboard;
    $('#pageTitle').textContent = item.label;
    $('#pageSub').textContent = (state.user.role || 'user').toUpperCase() + ' · SuluSU Clinic';
    highlightNav();
    window.scrollTo(0, 0);
    bindView(name);
  } catch (err) {
    console.error('Route error:', err);
    $('#main').innerHTML =
      '<div class="card"><h3>⚠️ Something went wrong</h3>' +
      '<p class="small">' + esc(err.message) + '</p>' +
      '<p class="muted small">Tap the Reset App Data button on the login screen to fix this.</p>' +
      '<button class="btn danger block" data-act="logout">Return to login</button></div>';
  }
}

/* ---------- modal ---------- */
function openModal(title, bodyHTML, footHTML) {
  $('#modalTitle').textContent = title;
  $('#modalBody').innerHTML = bodyHTML;
  $('#modalFoot').innerHTML = footHTML || '';
  $('#modal').classList.add('show');
}
function closeModal() { $('#modal').classList.remove('show'); }

function confirmModal(title, msg, onYes) {
  openModal(title, '<p>' + esc(msg) + '</p>',
    '<button class="btn ghost" data-act="modal-close">Cancel</button>' +
    '<button class="btn danger" id="modalYes">Confirm</button>');
  const y = $('#modalYes');
  if (y) y.onclick = function(){ closeModal(); onYes(); };
}

