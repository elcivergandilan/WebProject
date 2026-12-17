/* Extracted from the original SuluSU Clinic application. */
/* ---------- helpers ---------- */
const $  = (s, r) => (r || document).querySelector(s);
const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const today = () => new Date().toISOString().slice(0, 10);
const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmtDate = (d) => { if (!d) return '—'; try { return new Date(d + 'T00:00:00').toLocaleDateString('en-PH',{year:'numeric',month:'short',day:'numeric'}); } catch(e){ return d; } };
const initials = (n) => String(n || '').split(' ').filter(Boolean).slice(0,2).map(w => w[0]).join('').toUpperCase() || '?';

/* only accept real image data URLs */
function safeImgSrc(src) {
  return (typeof src === 'string' && /^data:image\/(png|jpe?g|gif|webp);base64,/i.test(src)) ? src : null;
}

/* avatar markup helper */
function avatarHTML(userOrPatient, size) {
  const sz = size || 42;
  const name = (userOrPatient && userOrPatient.name) || '?';
  const safe = safeImgSrc(userOrPatient && userOrPatient.avatar);
  const style = 'width:' + sz + 'px;height:' + sz + 'px;font-size:' + Math.round(sz * 0.36) + 'px';
  if (safe) {
    return '<div class="avatar" style="' + style + '"><img src="' + safe + '" alt=""></div>';
  }
  return '<div class="avatar" style="' + style + '">' + initials(name) + '</div>';
}

/* find the user account linked to a patient (for avatar) */
function patientAvatarHTML(patient, size) {
  if (!patient) return avatarHTML({ name: '?' }, size);
  const u = DB.users.find(function(x){ return x.patientId === patient.id; });
  if (u && safeImgSrc(u.avatar)) return avatarHTML(u, size);
  return avatarHTML({ name: patient.name }, size);
}

function toast(msg, type) {
  const box = $('#toasts');
  if (!box) return;
  const t = document.createElement('div');
  t.className = 'toast ' + (type || '');
  t.textContent = msg;
  box.appendChild(t);
  setTimeout(function(){ try { t.remove(); } catch(e){} }, 2600);
}

function safeGet(key) { try { return localStorage.getItem(key); } catch(e){ return null; } }
function safeSet(key, val) { try { localStorage.setItem(key, val); } catch(e){ console.warn('Storage unavailable', e); } }
function safeRemove(key) { try { localStorage.removeItem(key); } catch(e){} }

/* resize + convert uploaded image to a small dataURL (keeps localStorage happy) */
function resizeImage(file, maxSize, cb) {
  const reader = new FileReader();
  reader.onload = function(e) {
    const img = new Image();
    img.onload = function() {
      let w = img.width, h = img.height;
      if (w > h) { if (w > maxSize) { h = Math.round(h * maxSize / w); w = maxSize; } }
      else       { if (h > maxSize) { w = Math.round(w * maxSize / h); h = maxSize; } }
      const canvas = document.createElement('canvas');
      canvas.width = w; canvas.height = h;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(img, 0, 0, w, h);
      try { cb(canvas.toDataURL('image/jpeg', 0.82)); }
      catch (err) { toast('Could not process image', 'err'); }
    };
    img.onerror = function(){ toast('Invalid image file', 'err'); };
    img.src = e.target.result;
  };
  reader.onerror = function(){ toast('Could not read file', 'err'); };
  reader.readAsDataURL(file);
}

/* ---------- data helpers ---------- */
function getPatient(id) { return DB.patients.find(function(p){ return p.id === id; }); }
function myPatientId() { return state.user ? state.user.patientId : null; }
function isPatient() { return state.user && state.user.role === 'patient'; }

function patientAppointments(id) {
  return DB.appointments.filter(function(a){ return a.patientId === id; })
    .sort(function(a,b){ return (b.date + b.time).localeCompare(a.date + a.time); });
}
function patientRecords(id) {
  return DB.records.filter(function(r){ return r.patientId === id; })
    .sort(function(a,b){ return (b.date||'').localeCompare(a.date||''); });
}
function patientPrescriptions(id) {
  return DB.prescriptions.filter(function(p){ return p.patientId === id; })
    .sort(function(a,b){ return (b.date||'').localeCompare(a.date||''); });
}
function patientCertificates(id) {
  return DB.certificates.filter(function(c){ return c.patientId === id; })
    .sort(function(a,b){ return (b.date||'').localeCompare(a.date||''); });
}
function statusClass(s) { return 'b-' + String(s || 'pending').toLowerCase().replace(/\s/g, ''); }

