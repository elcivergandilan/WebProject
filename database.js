/* Extracted from the original SuluSU Clinic application. */
/* ---------- seed / load ---------- */
function seed() {
  const p1 = uid(), p2 = uid(), p3 = uid();
  return {
    version: DB_VERSION,
    users: [
      { id: uid(), username: 'admin',   password: 'admin123',   role: 'admin',   name: 'System Administrator' },
      { id: uid(), username: 'doctor',  password: 'doctor123',  role: 'doctor',  name: 'Dr. Amina Jalil' },
      { id: uid(), username: 'nurse',   password: 'nurse123',   role: 'nurse',   name: 'Nurse Fatima Hasan' },
      { id: uid(), username: 'patient', password: 'patient123', role: 'patient', name: 'Juan P. Dela Cruz', patientId: p1 }
    ],
    patients: [
      { id: p1, studentId: '2021-00123', name: 'Juan P. Dela Cruz', sex: 'Male', dob: '2003-05-14', course: 'BSIT', contact: '0917-111-2233', email: 'juan@ssu.edu.ph', address: 'Jolo, Sulu', emergencyName: 'Maria Dela Cruz', emergencyContact: '0918-222-3344', allergies: 'Penicillin', history: 'Mild asthma', medications: 'Salbutamol inhaler', bloodType: 'O+', createdAt: today() },
      { id: p2, studentId: '2022-00456', name: 'Aisha S. Abdul', sex: 'Female', dob: '2004-02-08', course: 'BSED', contact: '0917-555-6677', email: 'aisha@ssu.edu.ph', address: 'Maimbung, Sulu', emergencyName: 'Omar Abdul', emergencyContact: '0918-666-7788', allergies: 'None', history: 'None', medications: 'None', bloodType: 'A+', createdAt: today() },
      { id: p3, studentId: '2020-00789', name: 'Ramil K. Tahil', sex: 'Male', dob: '2002-11-30', course: 'BSME', contact: '0917-999-0011', email: 'ramil@ssu.edu.ph', address: 'Patikul, Sulu', emergencyName: 'Lina Tahil', emergencyContact: '0918-000-1122', allergies: 'Seafood', history: 'Hypertension', medications: 'Amlodipine 5mg', bloodType: 'B+', createdAt: today() }
    ],
    appointments: [
      { id: uid(), patientId: p1, date: today(), time: '09:00', reason: 'Cough and colds', doctor: 'Dr. Amina Jalil', notes: '', status: 'Pending', createdAt: today() },
      { id: uid(), patientId: p2, date: today(), time: '10:30', reason: 'Medical certificate', doctor: 'Dr. Amina Jalil', notes: '', status: 'Approved', createdAt: today() },
      { id: uid(), patientId: p3, date: today(), time: '14:00', reason: 'Blood pressure check', doctor: 'Dr. Amina Jalil', notes: '', status: 'Completed', createdAt: today() }
    ],
    records: [
      { id: uid(), patientId: p3, date: today(), doctor: 'Dr. Amina Jalil', complaint: 'Headache', bp: '140/90', temp: '36.8', pulse: '82', resp: '18', weight: '68', diagnosis: 'Elevated BP', treatment: 'Rest, low-salt diet', remarks: 'Follow-up in 2 weeks', followUp: '', createdAt: today() }
    ],
    prescriptions: [
      { id: uid(), patientId: p3, date: today(), doctor: 'Dr. Amina Jalil', items: [{ med: 'Amlodipine', dose: '5mg', freq: 'Once daily', duration: '30 days' }], notes: 'Take after breakfast', createdAt: today() }
    ],
    certificates: [],
    announcements: [
      { id: uid(), title: 'Free Medical Check-up', body: 'The SuluSU Clinic offers free check-ups every Monday and Wednesday, 8AM–4PM.', date: today(), author: 'SuluSU Clinic' },
      { id: uid(), title: 'Dengue Prevention', body: 'Please observe 4S against dengue: Search, Secure, Seek, Support.', date: today(), author: 'SuluSU Clinic' }
    ],
    logs: [],
    settings: { clinicName: 'Sulu State University Clinic' }
  };
}

function ensureDemoUsers() {
  const demos = [
    { username: 'admin', password: 'admin123', role: 'admin', name: 'System Administrator' },
    { username: 'doctor', password: 'doctor123', role: 'doctor', name: 'Dr. Amina Jalil' },
    { username: 'nurse', password: 'nurse123', role: 'nurse', name: 'Nurse Fatima Hasan' }
  ];
  demos.forEach(function(d) {
    if (!DB.users.some(function(u){ return u.username === d.username; })) {
      DB.users.push({ id: uid(), username: d.username, password: d.password, role: d.role, name: d.name });
    }
  });
  if (!DB.users.some(function(u){ return u.username === 'patient'; })) {
    let pid = DB.patients[0] && DB.patients[0].id;
    if (!pid) {
      pid = uid();
      DB.patients.push({
        id: pid, studentId: '2021-00123', name: 'Juan P. Dela Cruz', sex: 'Male',
        dob: '2003-05-14', course: 'BSIT', contact: '0917-111-2233',
        email: 'juan@ssu.edu.ph', address: 'Jolo, Sulu',
        emergencyName: 'Maria Dela Cruz', emergencyContact: '0918-222-3344',
        allergies: 'Penicillin', history: 'Mild asthma',
        medications: 'Salbutamol inhaler', bloodType: 'O+', createdAt: today()
      });
    }
    DB.users.push({ id: uid(), username: 'patient', password: 'patient123', role: 'patient', name: 'Juan P. Dela Cruz', patientId: pid });
  }
}

let DB = null;
function loadDB() {
  let raw = null;
  try { raw = JSON.parse(safeGet(DB_KEY)); } catch(e) { raw = null; }
  if (!raw || raw.version !== DB_VERSION || !Array.isArray(raw.users)) {
    DB = seed();
    saveDB();
    return;
  }
  DB = raw;
  ['users','patients','appointments','records','prescriptions','certificates','announcements','logs'].forEach(function(k) {
    if (!Array.isArray(DB[k])) DB[k] = [];
  });
  if (!DB.settings || typeof DB.settings !== 'object') DB.settings = { clinicName: 'Sulu State University Clinic' };
  ensureDemoUsers();
  saveDB();
}
function saveDB() { safeSet(DB_KEY, JSON.stringify(DB)); }

function logAction(action) {
  if (!DB || !Array.isArray(DB.logs)) return;
  DB.logs.unshift({
    id: uid(),
    user: (state.user && state.user.username) || 'system',
    action: action,
    time: new Date().toISOString()
  });
  DB.logs = DB.logs.slice(0, 200);
  saveDB();
}

