/* Extracted from the original SuluSU Clinic application. */
/* ---------- CERTIFICATES ---------- */
VIEWS.certificates = function() {
  const list = (isPatient()
    ? DB.certificates.filter(function(c){ return c.patientId === myPatientId(); })
    : DB.certificates.slice())
    .sort(function(a,b){ return (b.date||'').localeCompare(a.date||''); });

  const rows = list.length ? list.map(function(c) {
    const p = getPatient(c.patientId);
    return '<div class="list-item">' + (p ? patientAvatarHTML(p) : avatarHTML({name:'?'})) +
      '<div class="li-main"><div class="li-title">' + esc(c.type) + '</div>' +
      '<div class="li-sub">' + esc(p && p.name || '—') + ' · ' + fmtDate(c.date) + '</div></div>' +
      '<button class="btn sm" data-print-cert="' + c.id + '">🖨</button></div>';
  }).join('') : '<div class="empty"><span class="big">📄</span>No certificates</div>';

  return '<div class="card-head" style="margin-bottom:10px"><h3 style="margin:0">Certificates</h3>' +
    (isPatient() ? '' : '<button class="btn primary sm" data-quick="certificate">+ Issue</button>') +
    '</div><div class="card">' + rows + '</div>';
};

VIEWS['certificate-form'] = function(params) {
  const pid = params[1];
  const prefill = pid || (isPatient() ? myPatientId() : '');
  const patientOptions = DB.patients.map(function(x) {
    return '<option value="' + x.id + '"' + (x.id === prefill ? ' selected' : '') + '>' + esc(x.name) + ' — ' + esc(x.studentId) + '</option>';
  }).join('');

  return '' +
    '<form id="certForm" class="card">' +
      '<h3>Issue Certificate</h3>' +
      '<div class="form-row"><label class="field"><span>Patient *</span><select id="cfPatient" required>' + patientOptions + '</select></label></div>' +
      '<div class="grid2">' +
        '<label class="field"><span>Type *</span><select id="cfType"><option>Medical Certificate</option><option>Fit to Return to Class</option><option>Health Clearance</option></select></label>' +
        '<label class="field"><span>Date *</span><input type="date" id="cfDate" value="' + today() + '" required></label>' +
      '</div>' +
      '<label class="field"><span>Purpose</span><input id="cfPurpose" placeholder="e.g. Excuse from class"></label>' +
      '<label class="field"><span>Findings / Body</span><textarea id="cfBody">This is to certify that the above-named patient was examined at the SuluSU Clinic and is fit to return to classes/work.</textarea></label>' +
      '<label class="field"><span>Issued By</span><input id="cfIssued" value="' + esc(state.user.name) + '"></label>' +
      '<div class="form-actions">' +
        '<button type="button" class="btn ghost" data-nav="certificates">Cancel</button>' +
        '<button type="submit" class="btn primary">Issue Certificate</button>' +
      '</div>' +
    '</form>';
};

