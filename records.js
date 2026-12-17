/* Extracted from the original SuluSU Clinic application. */
/* ---------- RECORDS ---------- */
VIEWS.records = function() {
  const list = (isPatient()
    ? DB.records.filter(function(r){ return r.patientId === myPatientId(); })
    : DB.records.slice())
    .sort(function(a,b){ return (b.date||'').localeCompare(a.date||''); });
  return '<div class="search-bar"><input id="rSearch" placeholder="🔎 Search patient / diagnosis…">' +
    (isPatient() ? '' : '<button class="btn primary" data-quick="record">+</button>') +
    '</div><div id="recordList">' + renderRecordsListHTML(list) + '</div>';
};

function renderRecordsListHTML(list) {
  if (!list.length) return '<div class="empty"><span class="big">📋</span>No medical records</div>';
  const rows = list.map(function(r) {
    const p = getPatient(r.patientId);
    return '<div class="list-item">' + (p ? patientAvatarHTML(p) : avatarHTML({name:'?'})) +
      '<div class="li-main"><div class="li-title">' + esc(p && p.name || '—') + ' — ' + esc(r.diagnosis || 'Consultation') + '</div>' +
      '<div class="li-sub">' + fmtDate(r.date) + ' · ' + esc(r.doctor || '') + '</div></div>' +
      '<a class="btn sm" href="#/record-form/' + r.id + '">Open</a></div>';
  }).join('');
  return '<div class="card">' + rows + '</div>';
}

function renderRecordList() {
  const box = $('#recordList'); if (!box) return;
  const q = String(($('#rSearch') && $('#rSearch').value) || '').toLowerCase();
  let list = isPatient()
    ? DB.records.filter(function(r){ return r.patientId === myPatientId(); })
    : DB.records.slice();
  if (q) list = list.filter(function(r) {
    const p = getPatient(r.patientId);
    return (p && String(p.name||'').toLowerCase().indexOf(q) !== -1) ||
           String(r.diagnosis||'').toLowerCase().indexOf(q) !== -1;
  });
  list.sort(function(a,b){ return (b.date||'').localeCompare(a.date||''); });
  box.innerHTML = renderRecordsListHTML(list);
}

/* ---------- RECORD FORM ---------- */
VIEWS['record-form'] = function(params) {
  const id = params[0];
  const pid = params[1];
  const edit = id && id !== 'new' ? DB.records.find(function(r){ return r.id === id; }) : null;
  const prefill = pid || (edit && edit.patientId) || (isPatient() ? myPatientId() : '');
  const patientOptions = DB.patients.map(function(x) {
    return '<option value="' + x.id + '"' + (x.id === prefill ? ' selected' : '') + '>' + esc(x.name) + ' — ' + esc(x.studentId) + '</option>';
  }).join('');

  if (edit && isPatient()) {
    const p = getPatient(edit.patientId);
    return '' +
      '<div class="card"><div class="card-head"><h3>Consultation Record</h3>' +
        '<button class="btn sm" data-print-record="' + edit.id + '">🖨 Print</button></div>' +
        '<div class="print-row"><span>Patient</span><b>' + esc(p && p.name || '—') + '</b></div>' +
        '<div class="print-row"><span>Date</span><b>' + fmtDate(edit.date) + '</b></div>' +
        '<div class="print-row"><span>Doctor</span><b>' + esc(edit.doctor || '—') + '</b></div>' +
        '<div class="print-row"><span>Chief Complaint</span><b>' + esc(edit.complaint || '—') + '</b></div>' +
        '<div class="print-row"><span>BP</span><b>' + esc(edit.bp || '—') + '</b></div>' +
        '<div class="print-row"><span>Temp</span><b>' + esc(edit.temp || '—') + '</b></div>' +
        '<div class="print-row"><span>Pulse</span><b>' + esc(edit.pulse || '—') + '</b></div>' +
        '<div class="print-row"><span>Resp</span><b>' + esc(edit.resp || '—') + '</b></div>' +
        '<div class="print-row"><span>Weight</span><b>' + esc(edit.weight || '—') + '</b></div>' +
        '<div class="print-row"><span>Diagnosis</span><b>' + esc(edit.diagnosis || '—') + '</b></div>' +
        '<div class="print-row"><span>Treatment</span><b>' + esc(edit.treatment || '—') + '</b></div>' +
        '<div class="print-row"><span>Remarks</span><b>' + esc(edit.remarks || '—') + '</b></div>' +
        '<div class="print-row"><span>Follow-up</span><b>' + fmtDate(edit.followUp) + '</b></div>' +
      '</div><a class="btn ghost block" href="#/records">Back</a>';
  }

  return '' +
    '<form id="recordForm" class="card">' +
      '<h3>' + (edit ? 'Edit' : 'New') + ' Consultation Record</h3>' +
      '<div class="form-row"><label class="field"><span>Patient *</span><select id="rfPatient" required>' + patientOptions + '</select></label></div>' +
      '<div class="grid2">' +
        '<label class="field"><span>Date *</span><input type="date" id="rfDate" value="' + (edit && edit.date || today()) + '" required></label>' +
        '<label class="field"><span>Doctor / Staff</span><input id="rfDoctor" value="' + esc(edit && edit.doctor || state.user.name) + '"></label>' +
      '</div>' +
      '<label class="field"><span>Chief Complaint</span><input id="rfComplaint" value="' + esc(edit && edit.complaint || '') + '"></label>' +
      '<h4 style="margin:14px 0 6px;font-size:13px" class="muted">VITAL SIGNS</h4>' +
      '<div class="grid2">' +
        '<label class="field"><span>BP</span><input id="rfBp" value="' + esc(edit && edit.bp || '') + '" placeholder="120/80"></label>' +
        '<label class="field"><span>Temperature</span><input id="rfTemp" value="' + esc(edit && edit.temp || '') + '" placeholder="36.5°C"></label>' +
      '</div>' +
      '<div class="grid2">' +
        '<label class="field"><span>Pulse</span><input id="rfPulse" value="' + esc(edit && edit.pulse || '') + '" placeholder="72"></label>' +
        '<label class="field"><span>Respiration</span><input id="rfResp" value="' + esc(edit && edit.resp || '') + '" placeholder="18"></label>' +
      '</div>' +
      '<label class="field"><span>Weight (kg)</span><input id="rfWeight" value="' + esc(edit && edit.weight || '') + '" placeholder="60"></label>' +
      '<label class="field"><span>Diagnosis</span><input id="rfDiagnosis" value="' + esc(edit && edit.diagnosis || '') + '"></label>' +
      '<label class="field"><span>Treatment</span><textarea id="rfTreatment">' + esc(edit && edit.treatment || '') + '</textarea></label>' +
      '<label class="field"><span>Remarks</span><textarea id="rfRemarks">' + esc(edit && edit.remarks || '') + '</textarea></label>' +
      '<label class="field"><span>Follow-up Date</span><input type="date" id="rfFollow" value="' + (edit && edit.followUp || '') + '"></label>' +
      '<div class="form-actions">' +
        '<button type="button" class="btn ghost" data-nav="records">Cancel</button>' +
        '<button type="submit" class="btn primary">' + (edit ? 'Save' : 'Save Record') + '</button>' +
      '</div>' +
    '</form>';
};

