/* Extracted from the original SuluSU Clinic application. */
/* ---------- PRESCRIPTIONS ---------- */
VIEWS.prescriptions = function() {
  const list = (isPatient()
    ? DB.prescriptions.filter(function(p){ return p.patientId === myPatientId(); })
    : DB.prescriptions.slice())
    .sort(function(a,b){ return (b.date||'').localeCompare(a.date||''); });

  const rows = list.length ? list.map(function(x) {
    const p = getPatient(x.patientId);
    return '<div class="list-item">' + (p ? patientAvatarHTML(p) : avatarHTML({name:'?'})) +
      '<div class="li-main"><div class="li-title">' + esc(p && p.name || '—') + '</div>' +
      '<div class="li-sub">' + fmtDate(x.date) + ' · ' + (x.items || []).map(function(i){ return esc(i.med); }).join(', ') + '</div></div>' +
      '<a class="btn sm" href="#/prescription-form/' + x.id + '">View</a></div>';
  }).join('') : '<div class="empty"><span class="big">💊</span>No prescriptions</div>';

  return '<div class="card-head" style="margin-bottom:10px"><h3 style="margin:0">Prescriptions</h3>' +
    (isPatient() ? '' : '<button class="btn primary sm" data-quick="prescription">+ New</button>') +
    '</div><div class="card">' + rows + '</div>';
};

VIEWS['prescription-form'] = function(params) {
  const id = params[0];
  const pid = params[1];
  const edit = id && id !== 'new' ? DB.prescriptions.find(function(p){ return p.id === id; }) : null;
  const prefill = pid || (edit && edit.patientId) || (isPatient() ? myPatientId() : '');
  const patientOptions = DB.patients.map(function(x) {
    return '<option value="' + x.id + '"' + (x.id === prefill ? ' selected' : '') + '>' + esc(x.name) + ' — ' + esc(x.studentId) + '</option>';
  }).join('');

  if (edit && isPatient()) {
    const p = getPatient(edit.patientId);
    return '<div class="card"><div class="card-head"><h3>Prescription</h3>' +
      '<button class="btn sm" data-print-prescription="' + edit.id + '">🖨 Print</button></div>' +
      '<div class="print-row"><span>Patient</span><b>' + esc(p && p.name || '—') + '</b></div>' +
      '<div class="print-row"><span>Date</span><b>' + fmtDate(edit.date) + '</b></div>' +
      '<div class="print-row"><span>Doctor</span><b>' + esc(edit.doctor || '—') + '</b></div>' +
      '<h4 style="margin:14px 0 6px">Medicines</h4>' +
      (edit.items || []).map(function(i) {
        return '<div class="print-row"><span>' + esc(i.med) + '</span><b>' + esc(i.dose) + ' · ' + esc(i.freq) + ' · ' + esc(i.duration) + '</b></div>';
      }).join('') +
      (edit.notes ? '<p class="muted small" style="margin-top:10px">' + esc(edit.notes) + '</p>' : '') +
      '</div><a class="btn ghost block" href="#/prescriptions">Back</a>';
  }

  return '' +
    '<form id="presForm" class="card">' +
      '<h3>' + (edit ? 'Edit' : 'New') + ' Prescription</h3>' +
      '<div class="form-row"><label class="field"><span>Patient *</span><select id="pfPatient" required>' + patientOptions + '</select></label></div>' +
      '<div class="grid2">' +
        '<label class="field"><span>Date *</span><input type="date" id="pfDate" value="' + (edit && edit.date || today()) + '" required></label>' +
        '<label class="field"><span>Doctor</span><input id="pfDoctor" value="' + esc(edit && edit.doctor || state.user.name) + '"></label>' +
      '</div>' +
      '<h4 style="margin:14px 0 6px;font-size:13px" class="muted">MEDICINES</h4>' +
      '<div id="presItems"></div>' +
      '<button type="button" class="btn sm block" id="addMedBtn" style="margin-bottom:10px">+ Add Medicine</button>' +
      '<label class="field"><span>Notes</span><textarea id="pfNotes">' + esc(edit && edit.notes || '') + '</textarea></label>' +
      '<div class="form-actions">' +
        '<button type="button" class="btn ghost" data-nav="prescriptions">Cancel</button>' +
        '<button type="submit" class="btn primary">' + (edit ? 'Save' : 'Save Prescription') + '</button>' +
      '</div>' +
    '</form>';
};

function medRowHTML(i) {
  i = i || {};
  return '<div class="med-row" style="border:1px solid var(--line);border-radius:10px;padding:10px;margin-bottom:8px">' +
    '<label class="field"><span>Medicine</span><input class="m-med" value="' + esc(i.med || '') + '" placeholder="Paracetamol"></label>' +
    '<div class="grid2">' +
      '<label class="field"><span>Dose</span><input class="m-dose" value="' + esc(i.dose || '') + '" placeholder="500mg"></label>' +
      '<label class="field"><span>Frequency</span><input class="m-freq" value="' + esc(i.freq || '') + '" placeholder="3x daily"></label>' +
    '</div>' +
    '<label class="field"><span>Duration</span><input class="m-dur" value="' + esc(i.duration || '') + '" placeholder="7 days"></label>' +
    '<button type="button" class="btn sm danger remove-med">Remove</button></div>';
}

