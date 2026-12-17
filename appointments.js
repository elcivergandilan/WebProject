/* Extracted from the original SuluSU Clinic application. */
/* ---------- APPOINTMENTS ---------- */
VIEWS.appointments = function() {
  return '' +
    '<div class="search-bar">' +
      '<input id="aSearch" placeholder="🔎 Search patient / reason…">' +
      '<button class="btn primary" data-quick="appointment">+</button>' +
    '</div>' +
    '<div class="filter-chips" id="apptChips">' +
      ['All','Pending','Approved','Confirmed','Completed','Cancelled','No Show'].map(function(s) {
        return '<div class="chip' + (s === 'All' ? ' active' : '') + '" data-status="' + s + '">' + s + '</div>';
      }).join('') +
    '</div>' +
    '<div id="apptList"></div>';
};

function renderApptList() {
  const box = $('#apptList');
  if (!box) return;
  const q = String(($('#aSearch') && $('#aSearch').value) || '').toLowerCase();
  const activeChip = $('#apptChips .chip.active');
  const filterStatus = activeChip ? activeChip.dataset.status : 'All';

  let list = isPatient()
    ? DB.appointments.filter(function(a){ return a.patientId === myPatientId(); })
    : DB.appointments.slice();

  if (filterStatus !== 'All') list = list.filter(function(a){ return a.status === filterStatus; });
  if (q) list = list.filter(function(a) {
    const p = getPatient(a.patientId);
    return (p && String(p.name||'').toLowerCase().indexOf(q) !== -1) ||
           String(a.reason||'').toLowerCase().indexOf(q) !== -1;
  });
  list.sort(function(a,b){ return (b.date + b.time).localeCompare(a.date + a.time); });

  const html = list.length ? list.map(function(a) {
    const p = getPatient(a.patientId);
    return '<div class="list-item">' +
      (p ? patientAvatarHTML(p) : avatarHTML({ name: '?' })) +
      '<div class="li-main"><div class="li-title">' + esc(p && p.name || 'Unknown') + '</div>' +
      '<div class="li-sub">' + fmtDate(a.date) + ' · ' + esc(a.time) + ' · ' + esc(a.reason || '—') + '</div></div>' +
      '<div style="display:flex;flex-direction:column;gap:4px;align-items:flex-end">' +
      '<span class="badge ' + statusClass(a.status) + '">' + esc(a.status) + '</span>' +
      '<button class="btn sm" data-appt-open="' + a.id + '">Open</button></div></div>';
  }).join('') : '<div class="empty"><span class="big">📅</span>No appointments</div>';

  box.innerHTML = '<div class="card">' + html + '</div>';
}

/* ---------- APPOINTMENT FORM ---------- */
VIEWS['appointment-form'] = function(params) {
  const id = params[0];
  const pid = params[1];
  const edit = id && id !== 'new' ? DB.appointments.find(function(a){ return a.id === id; }) : null;
  const prefill = pid || (edit && edit.patientId) || (isPatient() ? myPatientId() : '');
  const patientOptions = DB.patients.map(function(x) {
    return '<option value="' + x.id + '"' + (x.id === prefill ? ' selected' : '') + '>' + esc(x.name) + ' — ' + esc(x.studentId) + '</option>';
  }).join('');

  return '' +
    '<form id="apptForm" class="card">' +
      '<h3>' + (edit ? 'Edit' : 'Book') + ' Appointment</h3>' +
      (isPatient()
        ? '<div class="form-row"><label class="field"><span>Patient</span><input value="' + esc(state.user.name) + '" disabled></label></div>'
        : '<div class="form-row"><label class="field"><span>Patient *</span><select id="afPatient" required>' + patientOptions + '</select></label></div>'
      ) +
      '<div class="grid2">' +
        '<label class="field"><span>Date *</span><input type="date" id="afDate" value="' + (edit && edit.date || today()) + '" required></label>' +
        '<label class="field"><span>Time *</span><select id="afTime">' +
          ['08:00','08:30','09:00','09:30','10:00','10:30','11:00','11:30','13:00','13:30','14:00','14:30','15:00','15:30','16:00']
            .map(function(t){ return '<option' + (edit && edit.time === t ? ' selected' : '') + '>' + t + '</option>'; }).join('') +
        '</select></label>' +
      '</div>' +
      '<label class="field"><span>Reason for Visit *</span><input id="afReason" value="' + esc(edit && edit.reason || '') + '" placeholder="e.g. Cough and colds" required></label>' +
      '<label class="field"><span>Preferred Doctor</span><select id="afDoctor">' +
        ['Dr. Amina Jalil','Dr. Rashid Usman','Any available']
          .map(function(d){ return '<option' + (edit && edit.doctor === d ? ' selected' : '') + '>' + d + '</option>'; }).join('') +
      '</select></label>' +
      (isPatient() ? '' :
        '<label class="field"><span>Status</span><select id="afStatus">' +
          ['Pending','Approved','Confirmed','Completed','Cancelled','No Show']
            .map(function(s){ return '<option' + (edit && edit.status === s ? ' selected' : '') + '>' + s + '</option>'; }).join('') +
        '</select></label>'
      ) +
      '<label class="field"><span>Additional Notes</span><textarea id="afNotes">' + esc(edit && edit.notes || '') + '</textarea></label>' +
      '<div class="form-actions">' +
        '<button type="button" class="btn ghost" data-nav="appointments">Cancel</button>' +
        '<button type="submit" class="btn primary">' + (edit ? 'Save Changes' : 'Book Appointment') + '</button>' +
      '</div>' +
    '</form>';
};

