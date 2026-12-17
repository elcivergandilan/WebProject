/* Extracted from the original SuluSU Clinic application. */
/* ---------- appointment actions ---------- */
function apptActions(id) {
  const a = DB.appointments.find(function(x){ return x.id === id; });
  if (!a) return;
  const p = getPatient(a.patientId);
  const canEdit = !isPatient();

  openModal('Appointment',
    '<div class="print-row"><span>Patient</span><b>' + esc(p && p.name || '—') + '</b></div>' +
    '<div class="print-row"><span>Student ID</span><b>' + esc(p && p.studentId || '—') + '</b></div>' +
    '<div class="print-row"><span>Date</span><b>' + fmtDate(a.date) + '</b></div>' +
    '<div class="print-row"><span>Time</span><b>' + esc(a.time) + '</b></div>' +
    '<div class="print-row"><span>Reason</span><b>' + esc(a.reason || '—') + '</b></div>' +
    '<div class="print-row"><span>Doctor</span><b>' + esc(a.doctor || '—') + '</b></div>' +
    '<div class="print-row"><span>Status</span><b>' + esc(a.status) + '</b></div>' +
    (a.notes ? '<p class="muted small">' + esc(a.notes) + '</p>' : ''),
    (canEdit ? (
      '<button class="btn warn" id="mStPending">Pending</button>' +
      '<button class="btn info" id="mStApproved">Approve</button>' +
      '<button class="btn primary" id="mStCompleted">Complete</button>'
    ) : '') +
    '<button class="btn ghost" data-act="modal-close">Close</button>');

  function set(s) {
    a.status = s; saveDB(); logAction('Set appointment ' + s);
    closeModal(); route(); toast('Status: ' + s, 'ok');
  }
  const b1 = $('#mStPending'); if (b1) b1.onclick = function(){ set('Pending'); };
  const b2 = $('#mStApproved'); if (b2) b2.onclick = function(){ set('Approved'); };
  const b3 = $('#mStCompleted'); if (b3) b3.onclick = function(){ set('Completed'); };
}

/* ---------- patient edit modal ---------- */
function editPatientModal(id) {
  const editing = id && id !== 'new' ? getPatient(id) : null;
  const isNew = !editing;
  const p = editing || {};
  openModal(isNew ? 'Add Patient' : 'Edit Patient',
    '<div class="form-row"><label class="field"><span>Full Name *</span><input id="mpName" value="' + esc(p.name || '') + '"></label></div>' +
    '<div class="grid2">' +
      '<label class="field"><span>Student ID *</span><input id="mpSid" value="' + esc(p.studentId || '') + '"></label>' +
      '<label class="field"><span>Sex</span><select id="mpSex">' +
        '<option' + (p.sex === 'Male' ? ' selected' : '') + '>Male</option>' +
        '<option' + (p.sex === 'Female' ? ' selected' : '') + '>Female</option>' +
      '</select></label>' +
    '</div>' +
    '<div class="grid2">' +
      '<label class="field"><span>Date of Birth</span><input type="date" id="mpDob" value="' + esc(p.dob || '') + '"></label>' +
      '<label class="field"><span>Course</span><input id="mpCourse" value="' + esc(p.course || '') + '"></label>' +
    '</div>' +
    '<label class="field"><span>Contact</span><input id="mpContact" value="' + esc(p.contact || '') + '"></label>' +
    '<label class="field"><span>Email</span><input id="mpEmail" value="' + esc(p.email || '') + '"></label>' +
    '<label class="field"><span>Address</span><input id="mpAddress" value="' + esc(p.address || '') + '"></label>' +
    '<div class="grid2">' +
      '<label class="field"><span>Emergency Name</span><input id="mpEmName" value="' + esc(p.emergencyName || '') + '"></label>' +
      '<label class="field"><span>Emergency Number</span><input id="mpEmNum" value="' + esc(p.emergencyContact || '') + '"></label>' +
    '</div>' +
    '<label class="field"><span>Allergies</span><input id="mpAllergies" value="' + esc(p.allergies || '') + '"></label>' +
    '<label class="field"><span>Medical History</span><textarea id="mpHistory">' + esc(p.history || '') + '</textarea></label>' +
    '<label class="field"><span>Current Medications</span><textarea id="mpMeds">' + esc(p.medications || '') + '</textarea></label>' +
    '<label class="field"><span>Blood Type</span><input id="mpBlood" value="' + esc(p.bloodType || '') + '"></label>',
    '<button class="btn ghost" data-act="modal-close">Cancel</button>' +
    '<button class="btn primary" id="mpSave">Save</button>');

  const save = $('#mpSave');
  if (save) save.onclick = function() {
    const data = {
      name: $('#mpName').value.trim(),
      studentId: $('#mpSid').value.trim(),
      sex: $('#mpSex').value,
      dob: $('#mpDob').value,
      course: $('#mpCourse').value.trim(),
      contact: $('#mpContact').value.trim(),
      email: $('#mpEmail').value.trim(),
      address: $('#mpAddress').value.trim(),
      emergencyName: $('#mpEmName').value.trim(),
      emergencyContact: $('#mpEmNum').value.trim(),
      allergies: $('#mpAllergies').value.trim(),
      history: $('#mpHistory').value.trim(),
      medications: $('#mpMeds').value.trim(),
      bloodType: $('#mpBlood').value.trim()
    };
    if (!data.name || !data.studentId) return toast('Name and Student ID required', 'err');
    if (isNew) {
      DB.patients.push({ id: uid(), ...data, createdAt: today() });
      logAction('Added patient');
    } else {
      Object.keys(data).forEach(function(k){ editing[k] = data[k]; });
      logAction('Updated patient');
    }
    saveDB(); closeModal(); toast('Saved', 'ok'); route();
  };
}

/* ---------- new user modal ---------- */
function newUserModal() {
  openModal('New User Account',
    '<label class="field"><span>Full Name</span><input id="nuName" required></label>' +
    '<label class="field"><span>Username</span><input id="nuUser" required></label>' +
    '<label class="field"><span>Password</span><input type="password" id="nuPass" required></label>' +
    '<label class="field"><span>Role</span><select id="nuRole"><option>doctor</option><option>nurse</option><option>admin</option></select></label>',
    '<button class="btn ghost" data-act="modal-close">Cancel</button>' +
    '<button class="btn primary" id="nuSave">Create</button>');
  const save = $('#nuSave');
  if (save) save.onclick = function() {
    const name = $('#nuName').value.trim();
    const username = $('#nuUser').value.trim().toLowerCase();
    const password = $('#nuPass').value;
    const role = $('#nuRole').value;
    if (!name || !username || !password) return toast('All fields required', 'err');
    if (DB.users.some(function(u){ return u.username.toLowerCase() === username; })) return toast('Username taken', 'err');
    DB.users.push({ id: uid(), name: name, username: username, password: password, role: role });
    saveDB(); logAction('Created user ' + username);
    closeModal(); toast('User created', 'ok'); route();
  };
}

