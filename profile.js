/* Extracted from the original SuluSU Clinic application. */
/* ---------- LOGS ---------- */
VIEWS.logs = function() {
  if (state.user.role !== 'admin') return '<div class="empty">Not available</div>';
  return '<div class="card"><h3>🕒 Activity Logs</h3>' +
    (DB.logs.length ? DB.logs.slice(0, 60).map(function(l) {
      return '<div class="list-item"><div class="li-main">' +
        '<div class="li-title">' + esc(l.action) + '</div>' +
        '<div class="li-sub">' + esc(l.user) + ' · ' + new Date(l.time).toLocaleString() + '</div></div></div>';
    }).join('') : '<div class="empty">No activity yet</div>') +
  '</div>';
};

/* ---------- PROFILE ---------- */
VIEWS.profile = function() {
  const u = state.user;
  const p = u.patientId ? getPatient(u.patientId) : null;
  const safe = safeImgSrc(u.avatar);

  const previewInner = safe
    ? '<img src="' + safe + '" alt="">'
    : initials(u.name);

  return '' +
    '<div class="card">' +
      '<div class="avatar-picker">' +
        '<div class="avatar-preview" id="avatarPreview">' + previewInner + '</div>' +
        '<div class="avatar-actions">' +
          '<label class="btn sm primary" style="cursor:pointer">📷 Choose Photo' +
            '<input type="file" id="avatarInput" accept="image/*" style="display:none">' +
          '</label>' +
          (safe ? '<button type="button" class="btn sm danger" id="avatarRemove">🗑 Remove</button>' : '') +
        '</div>' +
        '<p class="muted small" style="margin:0">JPG or PNG · auto-resized</p>' +
      '</div>' +

      '<form id="profileForm">' +
        '<label class="field"><span>Display Name</span><input id="pfName" value="' + esc(u.name) + '" required></label>' +
        '<label class="field"><span>New Password (leave blank to keep)</span><input type="password" id="pfPass" placeholder="••••••••"></label>' +
        (p ? (
          '<hr class="sep">' +
          '<label class="field"><span>Contact Number</span><input id="pfContact" value="' + esc(p.contact || '') + '"></label>' +
          '<label class="field"><span>Email</span><input id="pfEmail" value="' + esc(p.email || '') + '"></label>' +
          '<label class="field"><span>Address</span><input id="pfAddress" value="' + esc(p.address || '') + '"></label>' +
          '<label class="field"><span>Emergency Contact Name</span><input id="pfEmName" value="' + esc(p.emergencyName || '') + '"></label>' +
          '<label class="field"><span>Emergency Contact Number</span><input id="pfEmNum" value="' + esc(p.emergencyContact || '') + '"></label>' +
          '<label class="field"><span>Allergies</span><input id="pfAllergies" value="' + esc(p.allergies || '') + '"></label>' +
          '<label class="field"><span>Medical History</span><textarea id="pfHistory">' + esc(p.history || '') + '</textarea></label>' +
          '<label class="field"><span>Current Medications</span><textarea id="pfMeds">' + esc(p.medications || '') + '</textarea></label>' +
          '<label class="field"><span>Blood Type</span><input id="pfBlood" value="' + esc(p.bloodType || '') + '"></label>'
        ) : '') +
        '<button class="btn primary block" type="submit">Save Profile</button>' +
      '</form>' +
    '</div>' +
    '<div class="card"><h3>Settings</h3><div style="display:flex;gap:8px;flex-wrap:wrap">' +
      '<button class="btn sm" data-theme-toggle="1">🌓 Toggle Theme</button>' +
      '<button class="btn sm" data-backup="export">📤 Export Data</button>' +
      '<button class="btn sm danger" data-act="logout">Logout</button>' +
    '</div></div>';
};

