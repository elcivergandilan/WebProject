/* Extracted from the original SuluSU Clinic application. */
/* ---------- USERS ---------- */
VIEWS.users = function() {
  if (state.user.role !== 'admin') return '<div class="empty">Not available</div>';
  return '<div class="card-head" style="margin-bottom:10px"><h3 style="margin:0">User Accounts</h3>' +
    '<button class="btn primary sm" data-quick="user">+ New</button></div>' +
    '<div class="card">' + DB.users.map(function(u) {
      return '<div class="list-item">' + avatarHTML(u) +
        '<div class="li-main"><div class="li-title">' + esc(u.name) + '</div>' +
        '<div class="li-sub">@' + esc(u.username) + ' · ' + esc(u.role) + '</div></div>' +
        (u.username !== 'admin' ? '<button class="btn sm danger" data-del-user="' + u.id + '">✕</button>' : '') +
      '</div>';
    }).join('') + '</div>';
};

