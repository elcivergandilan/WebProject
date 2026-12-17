/* Extracted from the original SuluSU Clinic application. */
/* ---------- PATIENTS ---------- */
VIEWS.patients = function() {
  if (isPatient()) return '<div class="empty"><span class="big">🔒</span>Not available</div>';
  return '<div class="search-bar"><input id="pSearch" placeholder="🔎 Search name or student ID…">' +
    '<button class="btn primary" data-quick="patient">+</button></div><div id="patientList"></div>';
};

function renderPatientList() {
  const box = $('#patientList');
  if (!box) return;
  const q = String(($('#pSearch') && $('#pSearch').value) || '').toLowerCase();
  const list = DB.patients
    .filter(function(p){
      return !q || String(p.name||'').toLowerCase().indexOf(q) !== -1 || String(p.studentId||'').toLowerCase().indexOf(q) !== -1;
    })
    .sort(function(a,b){ return String(a.name||'').localeCompare(String(b.name||'')); });
  const html = list.length ? list.map(function(p) {
    return '<div class="list-item">' +
      patientAvatarHTML(p) +
      '<div class="li-main"><div class="li-title">' + esc(p.name) + '</div>' +
      '<div class="li-sub">' + esc(p.studentId) + ' · ' + esc(p.course || '—') + '</div></div>' +
      '<a class="btn sm" href="#/patient/' + p.id + '">Open</a></div>';
  }).join('') : '<div class="empty"><span class="big">👥</span>No patients found</div>';
  box.innerHTML = '<div class="card">' + html + '</div>';
}

/* ---------- PATIENT PROFILE ---------- */
VIEWS.patient = function(params) {
  let id = params[0];
  if (isPatient()) id = myPatientId();
  const p = getPatient(id);
  if (!p) return '<div class="empty">Patient not found</div>';
  const appts = patientAppointments(p.id);
  const recs  = patientRecords(p.id);
  const pres  = patientPrescriptions(p.id);
  const certs = patientCertificates(p.id);

  return '' +
    '<div class="card">' +
      '<div style="display:flex;gap:12px;align-items:center">' +
        patientAvatarHTML(p, 56) +
        '<div style="min-width:0;flex:1"><div style="font-weight:700;font-size:16px">' + esc(p.name) + '</div>' +
        '<div class="muted small">' + esc(p.studentId) + ' · ' + esc(p.course || '—') + '</div></div>' +
      '</div>' +
      '<div class="form-actions">' +
        '<button class="btn sm" data-print-patient="' + p.id + '">🖨 Print</button>' +
        '<button class="btn sm" data-edit-patient="' + p.id + '">✏️ Edit</button>' +
      '</div>' +
    '</div>' +

    '<div class="card"><h3>Patient Information</h3>' +
      '<div class="print-row"><span>Sex</span><b>' + esc(p.sex || '—') + '</b></div>' +
      '<div class="print-row"><span>Date of Birth</span><b>' + fmtDate(p.dob) + '</b></div>' +
      '<div class="print-row"><span>Contact</span><b>' + esc(p.contact || '—') + '</b></div>' +
      '<div class="print-row"><span>Email</span><b>' + esc(p.email || '—') + '</b></div>' +
      '<div class="print-row"><span>Address</span><b>' + esc(p.address || '—') + '</b></div>' +
      '<div class="print-row"><span>Emergency</span><b>' + esc(p.emergencyName || '—') + (p.emergencyContact ? ' · ' + esc(p.emergencyContact) : '') + '</b></div>' +
    '</div>' +

    '<div class="card"><h3>Medical Information</h3>' +
      '<div class="print-row"><span>Blood Type</span><b>' + esc(p.bloodType || '—') + '</b></div>' +
      '<div class="print-row"><span>Allergies</span><b>' + esc(p.allergies || 'None') + '</b></div>' +
      '<div class="print-row"><span>Medical History</span><b>' + esc(p.history || 'None') + '</b></div>' +
      '<div class="print-row"><span>Medications</span><b>' + esc(p.medications || 'None') + '</b></div>' +
    '</div>' +

    '<div class="card"><div class="card-head"><h3>Appointments (' + appts.length + ')</h3>' +
      (isPatient() ? '' : '<button class="btn sm primary" data-quick="appointment" data-patient="' + p.id + '">+ Add</button>') +
      '</div>' +
      (appts.length ? appts.slice(0, 5).map(function(a) {
        return '<div class="list-item"><div class="li-main">' +
          '<div class="li-title">' + fmtDate(a.date) + ' · ' + esc(a.time) + '</div>' +
          '<div class="li-sub">' + esc(a.reason || '—') + '</div></div>' +
          '<span class="badge ' + statusClass(a.status) + '">' + esc(a.status) + '</span></div>';
      }).join('') : '<div class="empty">No appointments</div>') +
    '</div>' +

    '<div class="card"><div class="card-head"><h3>Medical Records (' + recs.length + ')</h3>' +
      (isPatient() ? '' : '<button class="btn sm primary" data-quick="record" data-patient="' + p.id + '">+ Add</button>') +
      '</div>' +
      (recs.length ? recs.slice(0, 5).map(function(r) {
        return '<div class="list-item"><div class="li-main">' +
          '<div class="li-title">' + fmtDate(r.date) + ' — ' + esc(r.diagnosis || 'Consultation') + '</div>' +
          '<div class="li-sub">' + esc(r.doctor || '') + '</div></div>' +
          '<a class="btn sm" href="#/record-form/' + r.id + '">View</a></div>';
      }).join('') : '<div class="empty">No records</div>') +
    '</div>' +

    '<div class="card"><div class="card-head"><h3>Prescriptions (' + pres.length + ')</h3></div>' +
      (pres.length ? pres.slice(0, 5).map(function(x) {
        return '<div class="list-item"><div class="li-main">' +
          '<div class="li-title">' + fmtDate(x.date) + '</div>' +
          '<div class="li-sub">' + (x.items || []).map(function(i){ return esc(i.med); }).join(', ') + '</div></div>' +
          '<a class="btn sm" href="#/prescription-form/' + x.id + '">View</a></div>';
      }).join('') : '<div class="empty">No prescriptions</div>') +
    '</div>' +

    '<div class="card"><div class="card-head"><h3>Certificates (' + certs.length + ')</h3>' +
      (isPatient() ? '' : '<button class="btn sm primary" data-quick="certificate" data-patient="' + p.id + '">+ Issue</button>') +
      '</div>' +
      (certs.length ? certs.slice(0, 5).map(function(c) {
        return '<div class="list-item"><div class="li-main">' +
          '<div class="li-title">' + esc(c.type) + '</div>' +
          '<div class="li-sub">' + fmtDate(c.date) + '</div></div>' +
          '<button class="btn sm" data-print-cert="' + c.id + '">🖨</button></div>';
      }).join('') : '<div class="empty">No certificates</div>') +
    '</div>';
};

