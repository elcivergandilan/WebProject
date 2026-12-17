/* Extracted from the original SuluSU Clinic application. */
/* ---------- ANNOUNCEMENTS ---------- */
VIEWS.announcements = function() {
  const canPost = ['admin','doctor','nurse'].indexOf(state.user.role) !== -1;
  return (canPost ? (
    '<div class="card"><h3>Post Announcement</h3><form id="annForm">' +
      '<label class="field"><span>Title</span><input id="annTitle" required></label>' +
      '<label class="field"><span>Message</span><textarea id="annBody" required></textarea></label>' +
      '<button class="btn primary block" type="submit">Publish</button></form></div>'
  ) : '') +
    '<div class="card"><h3>📢 All Announcements</h3>' +
      (DB.announcements.length ? DB.announcements.map(function(a) {
        return '<div class="list-item" style="align-items:flex-start">' +
          '<div class="li-main"><div class="li-title">' + esc(a.title) + '</div>' +
          '<div class="li-sub" style="white-space:pre-wrap">' + esc(a.body) + '</div>' +
          '<div class="li-sub" style="margin-top:6px">— ' + esc(a.author) + ' · ' + fmtDate(a.date) + '</div></div>' +
          (canPost ? '<button class="btn sm danger" data-del-ann="' + a.id + '">✕</button>' : '') +
        '</div>';
      }).join('') : '<div class="empty">No announcements</div>') +
    '</div>';
};

