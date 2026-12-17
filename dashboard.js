/* Extracted from the original SuluSU Clinic application. */
/* ---------- DASHBOARD ---------- */
VIEWS.dashboard = function() {
  const u = state.user;
  let stats;
  if (isPatient()) {
    const pid = myPatientId();
    const appts = patientAppointments(pid);
    stats = {
      appointments: appts.length,
      pending: appts.filter(function(a){ return a.status === 'Pending'; }).length,
      completed: appts.filter(function(a){ return a.status === 'Completed'; }).length,
      records: patientRecords(pid).length
    };
  } else {
    const t = today();
    stats = {
      patients: DB.patients.length,
      appointments: DB.appointments.filter(function(a){ return a.date === t; }).length,
      pending: DB.appointments.filter(function(a){ return a.status === 'Pending'; }).length,
      completed: DB.appointments.filter(function(a){ return a.status === 'Completed'; }).length
    };
  }

  const ann = DB.announcements.slice(0, 2).map(function(a) {
    const body = String(a.body || '');
    return '<div class="list-item"><div class="li-main">' +
      '<div class="li-title">' + esc(a.title) + '</div>' +
      '<div class="li-sub">' + esc(body.slice(0, 80)) + (body.length > 80 ? '…' : '') + '</div>' +
      '</div></div>';
  }).join('') || '<div class="empty">No announcements</div>';

  return '' +
    '<div class="welcome">' +
      avatarHTML(u, 56) +
      '<div class="welcome-text">' +
        '<b>Hello, ' + esc(String(u.name || '').split(' ')[0]) + ' 👋</b>' +
        '<p>' + new Date().toLocaleDateString('en-PH',{weekday:'long',year:'numeric',month:'long',day:'numeric'}) + '</p>' +
      '</div>' +
    '</div>' +

    '<div class="stat-grid">' +
      (isPatient() ? (
        '<div class="stat" data-nav="appointments"><div class="num">' + stats.appointments + '</div><div class="lbl">My Appointments</div></div>' +
        '<div class="stat" data-nav="records"><div class="num">' + stats.records + '</div><div class="lbl">My Records</div></div>' +
        '<div class="stat"><div class="num">' + stats.pending + '</div><div class="lbl">Pending</div></div>' +
        '<div class="stat"><div class="num">' + stats.completed + '</div><div class="lbl">Completed</div></div>'
      ) : (
        '<div class="stat" data-nav="patients"><div class="num">' + stats.patients + '</div><div class="lbl">Patients</div></div>' +
        '<div class="stat" data-nav="appointments"><div class="num">' + stats.appointments + '</div><div class="lbl">Today\'s Appointments</div></div>' +
        '<div class="stat" data-nav="appointments"><div class="num">' + stats.pending + '</div><div class="lbl">Pending</div></div>' +
        '<div class="stat" data-nav="appointments"><div class="num">' + stats.completed + '</div><div class="lbl">Completed</div></div>'
      )) +
    '</div>' +

    '<div class="card"><div class="card-head"><h3>Quick Actions</h3></div>' +
      '<div style="display:flex;gap:8px;flex-wrap:wrap">' +
        '<button class="btn primary sm" data-quick="appointment">+ Appointment</button>' +
        (isPatient() ? '<a class="btn sm" href="#/profile">Edit Profile</a>' : '<button class="btn sm" data-quick="patient">+ Patient</button><button class="btn sm" data-quick="record">+ Record</button>') +
      '</div></div>' +

    '<div class="card"><div class="card-head"><h3>📢 Announcements</h3><a href="#/announcements" class="small">View all</a></div>' + ann + '</div>';
};

