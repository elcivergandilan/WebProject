/* Extracted from the original SuluSU Clinic application. */
/* ============================================================
   VIEW BINDINGS
   ============================================================ */
function bindView(name) {
  $$('[data-quick]').forEach(function(b) {
    b.onclick = function(){ quickAction(b.dataset.quick, b.dataset.patient); };
  });

  if (name === 'patients') {
    const inp = $('#pSearch');
    if (inp) inp.oninput = renderPatientList;
    renderPatientList();
  }

  if (name === 'appointments') {
    $$('#apptChips .chip').forEach(function(c) {
      c.onclick = function() {
        $$('#apptChips .chip').forEach(function(x){ x.classList.remove('active'); });
        c.classList.add('active');
        renderApptList();
      };
    });
    const inp = $('#aSearch');
    if (inp) inp.oninput = renderApptList;
    renderApptList();
    $$('[data-appt-open]').forEach(function(b) {
      b.onclick = function(){ apptActions(b.dataset.apptOpen); };
    });
  }

  if (name === 'appointment-form') {
    const f = $('#apptForm');
    if (f) f.addEventListener('submit', submitAppointment);
  }

  if (name === 'records') {
    const inp = $('#rSearch');
    if (inp) inp.oninput = renderRecordList;
  }

  if (name === 'record-form') {
    const f = $('#recordForm');
    if (f) f.addEventListener('submit', submitRecord);
  }

  if (name === 'prescription-form') {
    const edit = state.params[0] && state.params[0] !== 'new'
      ? DB.prescriptions.find(function(p){ return p.id === state.params[0]; }) : null;
    const wrap = $('#presItems');
    if (wrap) {
      const items = edit && edit.items && edit.items.length ? edit.items : [{}];
      wrap.innerHTML = items.map(medRowHTML).join('');
      const addBtn = $('#addMedBtn');
      if (addBtn) addBtn.onclick = function(){ wrap.insertAdjacentHTML('beforeend', medRowHTML()); };
      wrap.addEventListener('click', function(e) {
        if (e.target.classList.contains('remove-med')) {
          if ($$('.med-row', wrap).length > 1) e.target.closest('.med-row').remove();
        }
      });
    }
    const f = $('#presForm');
    if (f) f.addEventListener('submit', submitPrescription);
  }

  if (name === 'certificate-form') {
    const f = $('#certForm');
    if (f) f.addEventListener('submit', submitCertificate);
  }

  $$('[data-edit-patient]').forEach(function(b) {
    b.onclick = function(){ editPatientModal(b.dataset.editPatient); };
  });
  $$('[data-print-patient]').forEach(function(b) {
    b.onclick = function(){ printPatient(b.dataset.printPatient); };
  });
  $$('[data-print-record]').forEach(function(b) {
    b.onclick = function(){ printRecord(b.dataset.printRecord); };
  });
  $$('[data-print-prescription]').forEach(function(b) {
    b.onclick = function(){ printPrescription(b.dataset.printPrescription); };
  });
  $$('[data-print-cert]').forEach(function(b) {
    b.onclick = function(){ printCertificate(b.dataset.printCert); };
  });
  $$('[data-print-report]').forEach(function(b) {
    b.onclick = printReport;
  });

  if (name === 'announcements') {
    const f = $('#annForm');
    if (f) f.addEventListener('submit', function(e) {
      e.preventDefault();
      DB.announcements.unshift({
        id: uid(), title: $('#annTitle').value.trim(), body: $('#annBody').value.trim(),
        date: today(), author: state.user.name
      });
      saveDB(); logAction('Posted announcement');
      toast('Announcement published', 'ok');
      route();
    });
    $$('[data-del-ann]').forEach(function(b) {
      b.onclick = function() {
        confirmModal('Delete', 'Delete this announcement?', function() {
          DB.announcements = DB.announcements.filter(function(a){ return a.id !== b.dataset.delAnn; });
          saveDB(); route();
        });
      };
    });
  }

  $$('[data-del-user]').forEach(function(b) {
    b.onclick = function() {
      confirmModal('Delete user', 'Remove this account?', function() {
        DB.users = DB.users.filter(function(u){ return u.id !== b.dataset.delUser; });
        saveDB(); route();
      });
    };
  });

  if (name === 'profile') {
    /* --- avatar upload --- */
    const fileInput = $('#avatarInput');
    if (fileInput) fileInput.addEventListener('change', function() {
      const file = fileInput.files && fileInput.files[0];
      if (!file) return;
      if (!/^image\//.test(file.type)) return toast('Please select an image file', 'err');
      if (file.size > 8 * 1024 * 1024) return toast('Image too large (max 8MB)', 'err');
      toast('Processing photo…');
      resizeImage(file, 320, function(dataURL) {
        state.user.avatar = dataURL;
        const stored = DB.users.find(function(x){ return x.id === state.user.id; });
        if (stored) stored.avatar = dataURL;
        saveDB();
        safeSet(SESSION_KEY, JSON.stringify(state.user));
        updateDrawerAvatar(state.user);
        logAction('Updated profile photo');
        toast('Profile photo updated', 'ok');
        route();
      });
    });

    const rmBtn = $('#avatarRemove');
    if (rmBtn) rmBtn.onclick = function() {
      confirmModal('Remove photo', 'Remove your profile photo?', function() {
        delete state.user.avatar;
        const stored = DB.users.find(function(x){ return x.id === state.user.id; });
        if (stored) delete stored.avatar;
        saveDB();
        safeSet(SESSION_KEY, JSON.stringify(state.user));
        updateDrawerAvatar(state.user);
        logAction('Removed profile photo');
        toast('Photo removed', 'ok');
        route();
      });
    };

    /* --- profile form save --- */
    const f = $('#profileForm');
    if (f) f.addEventListener('submit', function(e) {
      e.preventDefault();
      const u = state.user;
      u.name = $('#pfName').value.trim();
      const np = $('#pfPass').value;
      if (np) u.password = np;
      const stored = DB.users.find(function(x){ return x.id === u.id; });
      if (stored) { stored.name = u.name; if (np) stored.password = np; }
      if (u.patientId) {
        const p = getPatient(u.patientId);
        if (p) {
          p.contact = $('#pfContact').value.trim();
          p.email = $('#pfEmail').value.trim();
          p.address = $('#pfAddress').value.trim();
          p.emergencyName = $('#pfEmName').value.trim();
          p.emergencyContact = $('#pfEmNum').value.trim();
          p.allergies = $('#pfAllergies').value.trim();
          p.history = $('#pfHistory').value.trim();
          p.medications = $('#pfMeds').value.trim();
          p.bloodType = $('#pfBlood').value.trim();
        }
      }
      saveDB(); safeSet(SESSION_KEY, JSON.stringify(u));
      refreshDrawer(); toast('Profile saved', 'ok'); logAction('Updated profile');
    });

    $$('[data-theme-toggle]').forEach(function(b) {
      b.onclick = function(){ applyTheme(document.body.classList.contains('dark') ? 'light' : 'dark'); };
    });
  }

  $$('[data-backup]').forEach(function(b) {
    b.onclick = function() {
      const a = b.dataset.backup;
      if (a === 'export') exportData();
      if (a === 'import') importData();
      if (a === 'reset') confirmModal('Reset Data', 'This will erase all records. Continue?', function() {
        safeRemove(DB_KEY);
        loadDB();
        toast('Data reset', 'ok');
        location.hash = '#/dashboard';
        route();
      });
    };
  });
}

function quickAction(type, patientId) {
  if (type === 'appointment')  { location.hash = patientId ? '#/appointment-form/new/' + patientId : '#/appointment-form/new'; }
  if (type === 'patient')      editPatientModal(null);
  if (type === 'record')       { location.hash = patientId ? '#/record-form/new/' + patientId : '#/record-form/new'; }
  if (type === 'prescription') { location.hash = patientId ? '#/prescription-form/new/' + patientId : '#/prescription-form/new'; }
  if (type === 'certificate')  { location.hash = patientId ? '#/certificate-form/new/' + patientId : '#/certificate-form/new'; }
  if (type === 'user')         newUserModal();
}

/* ============================================================
   SUBMIT HANDLERS
   ============================================================ */
function submitAppointment(e) {
  e.preventDefault();
  const id = state.params[0];
  const editing = id && id !== 'new' ? DB.appointments.find(function(a){ return a.id === id; }) : null;
  const patientId = isPatient() ? myPatientId() : $('#afPatient').value;
  const data = {
    patientId: patientId,
    date: $('#afDate').value,
    time: $('#afTime').value,
    reason: $('#afReason').value.trim(),
    doctor: $('#afDoctor').value,
    notes: $('#afNotes').value.trim(),
    status: editing ? (isPatient() ? editing.status : (($('#afStatus') && $('#afStatus').value) || 'Pending')) : 'Pending'
  };
  if (editing) {
    Object.keys(data).forEach(function(k){ editing[k] = data[k]; });
  } else {
    DB.appointments.push({ id: uid(), ...data, createdAt: today() });
  }
  saveDB(); logAction(editing ? 'Updated appointment' : 'Booked appointment');
  toast(editing ? 'Appointment updated' : 'Appointment booked', 'ok');
  location.hash = '#/appointments';
}

function submitRecord(e) {
  e.preventDefault();
  const id = state.params[0];
  const editing = id && id !== 'new' ? DB.records.find(function(r){ return r.id === id; }) : null;
  const data = {
    patientId: isPatient() ? myPatientId() : $('#rfPatient').value,
    date: $('#rfDate').value,
    doctor: $('#rfDoctor').value.trim(),
    complaint: $('#rfComplaint').value.trim(),
    bp: $('#rfBp').value.trim(),
    temp: $('#rfTemp').value.trim(),
    pulse: $('#rfPulse').value.trim(),
    resp: $('#rfResp').value.trim(),
    weight: $('#rfWeight').value.trim(),
    diagnosis: $('#rfDiagnosis').value.trim(),
    treatment: $('#rfTreatment').value.trim(),
    remarks: $('#rfRemarks').value.trim(),
    followUp: $('#rfFollow').value
  };
  if (editing) {
    Object.keys(data).forEach(function(k){ editing[k] = data[k]; });
  } else {
    DB.records.push({ id: uid(), ...data, createdAt: today() });
  }
  saveDB(); logAction(editing ? 'Updated record' : 'Created record');
  toast('Record saved', 'ok');
  location.hash = '#/records';
}

function submitPrescription(e) {
  e.preventDefault();
  const id = state.params[0];
  const editing = id && id !== 'new' ? DB.prescriptions.find(function(p){ return p.id === id; }) : null;
  const items = $$('#presItems .med-row').map(function(r) {
    return {
      med: $('.m-med', r).value.trim(),
      dose: $('.m-dose', r).value.trim(),
      freq: $('.m-freq', r).value.trim(),
      duration: $('.m-dur', r).value.trim()
    };
  }).filter(function(i){ return i.med; });
  const data = {
    patientId: isPatient() ? myPatientId() : $('#pfPatient').value,
    date: $('#pfDate').value,
    doctor: $('#pfDoctor').value.trim(),
    items: items,
    notes: $('#pfNotes').value.trim()
  };
  if (editing) {
    Object.keys(data).forEach(function(k){ editing[k] = data[k]; });
  } else {
    DB.prescriptions.push({ id: uid(), ...data, createdAt: today() });
  }
  saveDB(); logAction(editing ? 'Updated prescription' : 'Created prescription');
  toast('Prescription saved', 'ok');
  location.hash = '#/prescriptions';
}

function submitCertificate(e) {
  e.preventDefault();
  const data = {
    patientId: $('#cfPatient').value,
    type: $('#cfType').value,
    date: $('#cfDate').value,
    purpose: $('#cfPurpose').value.trim(),
    body: $('#cfBody').value.trim(),
    issuedBy: $('#cfIssued').value.trim(),
    author: state.user.name
  };
  DB.certificates.push({ id: uid(), ...data, createdAt: today() });
  saveDB(); logAction('Issued certificate');
  toast('Certificate issued', 'ok');
  location.hash = '#/certificates';
}

/* ============================================================
   EVENT WIRING
   ============================================================ */
function wireEvents() {
  /* show register / login */
  const showReg = $('#showRegister');
  if (showReg) showReg.addEventListener('click', function(e){
    e.preventDefault();
    $('#loginForm').classList.add('hidden');
    $('#registerForm').classList.remove('hidden');
  });
  const showLog = $('#showLogin');
  if (showLog) showLog.addEventListener('click', function(e){
    e.preventDefault();
    $('#registerForm').classList.add('hidden');
    $('#loginForm').classList.remove('hidden');
  });

  /* reset app */
  const resetBtn = $('#resetAppBtn');
  if (resetBtn) resetBtn.addEventListener('click', function(e) {
    e.preventDefault();
    if (confirm('Reset all app data? This will erase everything and restore demo accounts.')) {
      safeRemove(DB_KEY);
      safeRemove(SESSION_KEY);
      loadDB();
      toast('App data reset', 'ok');
    }
  });

  /* LOGIN */
  const loginForm = $('#loginForm');
  if (loginForm) loginForm.addEventListener('submit', function(e) {
    e.preventDefault();
    const username = $('#loginUser').value.trim().toLowerCase();
    const password = $('#loginPass').value;
    const user = DB.users.find(function(u) {
      return String(u.username).toLowerCase() === username && u.password === password;
    });
    if (!user) {
      toast('Invalid username or password', 'err');
      return;
    }
    state.user = user;
    safeSet(SESSION_KEY, JSON.stringify(user));
    logAction('Logged in');
    toast('Welcome, ' + String(user.name || '').split(' ')[0] + '!', 'ok');
    showApp();
    if (location.hash !== '#/dashboard') location.hash = '#/dashboard';
    else route();
  });

  /* REGISTER */
  const regForm = $('#registerForm');
  if (regForm) regForm.addEventListener('submit', function(e) {
    e.preventDefault();
    const username = $('#regUser').value.trim().toLowerCase();
    if (DB.users.some(function(u){ return String(u.username).toLowerCase() === username; })) {
      return toast('Username already taken', 'err');
    }
    const studentId = $('#regStudentId').value.trim();
    if (DB.patients.some(function(p){ return p.studentId === studentId; })) {
      return toast('Student ID already registered', 'err');
    }
    const pid = uid();
    DB.patients.push({
      id: pid, studentId: studentId,
      name: $('#regName').value.trim(),
      sex: $('#regSex').value,
      dob: $('#regDob').value,
      course: $('#regCourse').value.trim(),
      contact: $('#regContact').value.trim(),
      email: $('#regEmail').value.trim(),
      address: '', emergencyName: '', emergencyContact: '',
      allergies: '', history: '', medications: '', bloodType: '',
      createdAt: today()
    });
    DB.users.push({
      id: uid(), username: username, password: $('#regPass').value,
      role: 'patient', name: $('#regName').value.trim(), patientId: pid
    });
    saveDB();
    toast('Account created! You may now sign in.', 'ok');
    regForm.reset();
    $('#registerForm').classList.add('hidden');
    $('#loginForm').classList.remove('hidden');
  });

  /* MENU */
  const menuBtn = $('#menuBtn');
  if (menuBtn) menuBtn.addEventListener('click', function() {
    $('#drawer').classList.add('open');
    $('#overlay').classList.add('show');
  });
  const ov = $('#overlay');
  if (ov) ov.addEventListener('click', function() {
    $('#drawer').classList.remove('open');
    $('#overlay').classList.remove('show');
  });

  /* THEME */
  const themeBtn = $('#themeBtn');
  if (themeBtn) themeBtn.addEventListener('click', function() {
    applyTheme(document.body.classList.contains('dark') ? 'light' : 'dark');
  });

  /* GLOBAL CLICK */
  document.body.addEventListener('click', function(e) {
    const nav = e.target.closest('[data-nav]');
    if (nav) {
      $('#drawer').classList.remove('open');
      $('#overlay').classList.remove('show');
    }
    if (e.target.closest('[data-act="logout"]')) logout();
    if (e.target.closest('[data-act="modal-close"]')) closeModal();
  });

  /* HASH ROUTE */
  window.addEventListener('hashchange', route);
}

