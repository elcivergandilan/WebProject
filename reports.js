/* Extracted from the original SuluSU Clinic application. */
/* ---------- REPORTS ---------- */
VIEWS.reports = function() {
  if (isPatient()) return '<div class="empty">Not available</div>';
  const apptByStatus = {};
  ['Pending','Approved','Confirmed','Completed','Cancelled','No Show'].forEach(function(s) {
    apptByStatus[s] = DB.appointments.filter(function(a){ return a.status === s; }).length;
  });
  const recent = DB.appointments.slice(-5).reverse();

  return '' +
    '<div class="card"><h3>Clinic Summary</h3>' +
      '<div class="print-row"><span>Total Patients</span><b>' + DB.patients.length + '</b></div>' +
      '<div class="print-row"><span>Total Appointments</span><b>' + DB.appointments.length + '</b></div>' +
      '<div class="print-row"><span>Total Records</span><b>' + DB.records.length + '</b></div>' +
      '<div class="print-row"><span>Total Prescriptions</span><b>' + DB.prescriptions.length + '</b></div>' +
      '<div class="print-row"><span>Total Certificates</span><b>' + DB.certificates.length + '</b></div>' +
    '</div>' +
    '<div class="card"><h3>Appointments by Status</h3><div class="table-wrap"><table>' +
      '<thead><tr><th>Status</th><th>Count</th></tr></thead><tbody>' +
      Object.keys(apptByStatus).map(function(k) {
        return '<tr><td><span class="badge ' + statusClass(k) + '">' + k + '</span></td><td><b>' + apptByStatus[k] + '</b></td></tr>';
      }).join('') +
      '</tbody></table></div></div>' +
    '<div class="card"><h3>Recent Appointments</h3>' +
      (recent.length ? recent.map(function(a) {
        const p = getPatient(a.patientId);
        return '<div class="print-row"><span>' + esc(p && p.name || '—') + ' · ' + fmtDate(a.date) + '</span><b>' + esc(a.status) + '</b></div>';
      }).join('') : '<div class="empty">No data</div>') +
    '</div>' +
    '<div class="card"><h3>Data Backup</h3><div style="display:flex;gap:8px;flex-wrap:wrap">' +
      '<button class="btn sm" data-backup="export">📤 Export JSON</button>' +
      '<button class="btn sm" data-backup="import">📥 Import JSON</button>' +
      '<button class="btn sm" data-print-report="1">🖨 Print Report</button>' +
      '<button class="btn sm danger" data-backup="reset">🧹 Reset All</button>' +
    '</div></div>';
};

/* ============================================================
   PRINT
   ============================================================ */
function printHTML(title, body) {
  $('#printArea').innerHTML =
    '<div class="print-head"><h2>' + esc(DB.settings.clinicName) + '</h2>' +
    '<p>Sulu State University · Jolo, Sulu</p>' +
    '<p><b>' + esc(title) + '</b></p></div>' + body +
    '<p style="margin-top:30px;font-size:12px;text-align:right">Printed: ' + new Date().toLocaleString() + '</p>';
  window.print();
}

function printPatient(id) {
  const p = getPatient(id); if (!p) return;
  printHTML('Patient Record',
    '<div class="print-row"><span>Name</span><b>' + esc(p.name) + '</b></div>' +
    '<div class="print-row"><span>Student ID</span><b>' + esc(p.studentId) + '</b></div>' +
    '<div class="print-row"><span>Sex</span><b>' + esc(p.sex || '—') + '</b></div>' +
    '<div class="print-row"><span>Date of Birth</span><b>' + fmtDate(p.dob) + '</b></div>' +
    '<div class="print-row"><span>Course</span><b>' + esc(p.course || '—') + '</b></div>' +
    '<div class="print-row"><span>Contact</span><b>' + esc(p.contact || '—') + '</b></div>' +
    '<div class="print-row"><span>Address</span><b>' + esc(p.address || '—') + '</b></div>' +
    '<div class="print-row"><span>Blood Type</span><b>' + esc(p.bloodType || '—') + '</b></div>' +
    '<div class="print-row"><span>Allergies</span><b>' + esc(p.allergies || 'None') + '</b></div>' +
    '<div class="print-row"><span>Medical History</span><b>' + esc(p.history || 'None') + '</b></div>' +
    '<div class="print-row"><span>Medications</span><b>' + esc(p.medications || 'None') + '</b></div>');
}

function printRecord(id) {
  const r = DB.records.find(function(x){ return x.id === id; }); if (!r) return;
  const p = getPatient(r.patientId);
  printHTML('Consultation Record',
    '<div class="print-row"><span>Patient</span><b>' + esc(p && p.name || '—') + '</b></div>' +
    '<div class="print-row"><span>Student ID</span><b>' + esc(p && p.studentId || '—') + '</b></div>' +
    '<div class="print-row"><span>Date</span><b>' + fmtDate(r.date) + '</b></div>' +
    '<div class="print-row"><span>Doctor</span><b>' + esc(r.doctor || '—') + '</b></div>' +
    '<div class="print-row"><span>Chief Complaint</span><b>' + esc(r.complaint || '—') + '</b></div>' +
    '<div class="print-row"><span>BP</span><b>' + esc(r.bp || '—') + '</b></div>' +
    '<div class="print-row"><span>Temp</span><b>' + esc(r.temp || '—') + '</b></div>' +
    '<div class="print-row"><span>Pulse</span><b>' + esc(r.pulse || '—') + '</b></div>' +
    '<div class="print-row"><span>Resp</span><b>' + esc(r.resp || '—') + '</b></div>' +
    '<div class="print-row"><span>Weight</span><b>' + esc(r.weight || '—') + '</b></div>' +
    '<div class="print-row"><span>Diagnosis</span><b>' + esc(r.diagnosis || '—') + '</b></div>' +
    '<div class="print-row"><span>Treatment</span><b>' + esc(r.treatment || '—') + '</b></div>' +
    '<div class="print-row"><span>Remarks</span><b>' + esc(r.remarks || '—') + '</b></div>' +
    '<div class="print-row"><span>Follow-up</span><b>' + fmtDate(r.followUp) + '</b></div>');
}

function printPrescription(id) {
  const x = DB.prescriptions.find(function(p){ return p.id === id; }); if (!x) return;
  const p = getPatient(x.patientId);
  printHTML('Prescription',
    '<div class="print-row"><span>Patient</span><b>' + esc(p && p.name || '—') + '</b></div>' +
    '<div class="print-row"><span>Date</span><b>' + fmtDate(x.date) + '</b></div>' +
    '<div class="print-row"><span>Doctor</span><b>' + esc(x.doctor || '—') + '</b></div>' +
    '<h4 style="margin-top:14px">Medicines</h4>' +
    (x.items || []).map(function(i) {
      return '<div class="print-row"><span>' + esc(i.med) + '</span><b>' + esc(i.dose) + ' · ' + esc(i.freq) + ' · ' + esc(i.duration) + '</b></div>';
    }).join('') +
    (x.notes ? '<p style="margin-top:10px;font-size:12px">' + esc(x.notes) + '</p>' : ''));
}

function printCertificate(id) {
  const c = DB.certificates.find(function(x){ return x.id === id; }); if (!c) return;
  const p = getPatient(c.patientId);
  printHTML(c.type,
    '<p style="margin:16px 0;font-size:14px;line-height:1.7">' + esc(c.body || '') + '</p>' +
    '<div class="print-row"><span>Patient</span><b>' + esc(p && p.name || '—') + '</b></div>' +
    '<div class="print-row"><span>Student ID</span><b>' + esc(p && p.studentId || '—') + '</b></div>' +
    '<div class="print-row"><span>Purpose</span><b>' + esc(c.purpose || '—') + '</b></div>' +
    '<div class="print-row"><span>Date Issued</span><b>' + fmtDate(c.date) + '</b></div>' +
    '<p style="margin-top:40px;font-size:13px;text-align:right">___________________________<br>' + esc(c.issuedBy || '') + '<br><small>Clinic Staff</small></p>');
}

function printReport() {
  const t = today();
  printHTML('Clinic Report',
    '<div class="print-row"><span>As of</span><b>' + fmtDate(t) + '</b></div>' +
    '<div class="print-row"><span>Total Patients</span><b>' + DB.patients.length + '</b></div>' +
    '<div class="print-row"><span>Total Appointments</span><b>' + DB.appointments.length + '</b></div>' +
    '<div class="print-row"><span>Today\'s Appointments</span><b>' + DB.appointments.filter(function(a){ return a.date === t; }).length + '</b></div>' +
    '<div class="print-row"><span>Pending</span><b>' + DB.appointments.filter(function(a){ return a.status === 'Pending'; }).length + '</b></div>' +
    '<div class="print-row"><span>Completed</span><b>' + DB.appointments.filter(function(a){ return a.status === 'Completed'; }).length + '</b></div>' +
    '<div class="print-row"><span>Total Records</span><b>' + DB.records.length + '</b></div>' +
    '<div class="print-row"><span>Total Prescriptions</span><b>' + DB.prescriptions.length + '</b></div>' +
    '<div class="print-row"><span>Total Certificates</span><b>' + DB.certificates.length + '</b></div>');
}

/* ============================================================
   BACKUP
   ============================================================ */
function exportData() {
  const blob = new Blob([JSON.stringify(DB, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'sulusu-clinic-backup-' + today() + '.json';
  document.body.appendChild(a); a.click(); a.remove();
  URL.revokeObjectURL(url);
  toast('Backup downloaded', 'ok');
}

function importData() {
  const inp = document.createElement('input');
  inp.type = 'file'; inp.accept = '.json,application/json';
  inp.onchange = function() {
    const file = inp.files[0]; if (!file) return;
    const reader = new FileReader();
    reader.onload = function() {
      try {
        const data = JSON.parse(reader.result);
        if (!data.users || !data.patients) throw new Error('bad');
        DB = data;
        DB.version = DB_VERSION;
        ['users','patients','appointments','records','prescriptions','certificates','announcements','logs'].forEach(function(k) {
          if (!Array.isArray(DB[k])) DB[k] = [];
        });
        if (!DB.settings) DB.settings = { clinicName: 'Sulu State University Clinic' };
        ensureDemoUsers();
        saveDB();
        toast('Data imported', 'ok');
        route();
      } catch (e) { toast('Invalid backup file', 'err'); }
    };
    reader.readAsText(file);
  };
  inp.click();
}

