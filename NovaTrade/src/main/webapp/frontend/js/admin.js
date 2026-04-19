/* ============================================
   NovaTrade – Admin JS (dùng chung 5 trang)
   ============================================ */

// ── Auth check ────────────────────────────────
function loadAdminUser() {
  const raw = localStorage.getItem('novatrade_user') || sessionStorage.getItem('novatrade_user');
  if (!raw) { window.location.href = '../login.html'; return; }
  const user = JSON.parse(raw);
  if (user.role !== 'admin') { window.location.href = '../dashboard.html'; return; }
  const el = document.getElementById('userName');
  if (el) el.textContent = user.username || 'Admin';
}

// ── Sidebar toggle ────────────────────────────
document.getElementById('sidebarToggle')?.addEventListener('click', () => {
  document.getElementById('sidebar')?.classList.toggle('collapsed');
  document.querySelector('.main-wrap')?.classList.toggle('expanded');
});

// ── Logout ────────────────────────────────────
document.getElementById('btnLogout')?.addEventListener('click', () => {
  localStorage.removeItem('novatrade_user');
  sessionStorage.removeItem('novatrade_user');
  window.location.href = '../login.html';
});

// ── Clock ─────────────────────────────────────
function updateClock() {
  const el = document.getElementById('topbarTime');
  if (el) el.textContent = new Date().toLocaleTimeString('vi-VN');
}

// ── Toast ─────────────────────────────────────
function showToast(msg, type = 'success') {
  const existing = document.querySelector('.admin-toast');
  if (existing) existing.remove();
  const icon = type === 'success' ? '✓' : '✕';
  const toast = document.createElement('div');
  toast.className = `admin-toast ${type}`;
  toast.innerHTML = `<span class="toast-icon">${icon}</span><span>${msg}</span>`;
  document.body.appendChild(toast);
  setTimeout(() => toast.remove(), 3000);
}

// ── Modal helpers ─────────────────────────────
function openModal(id)  { const el = document.getElementById(id); if (el) el.style.display = 'flex'; }
function closeModal(id) { const el = document.getElementById(id); if (el) el.style.display = 'none'; }

// Close on overlay click
document.addEventListener('click', e => {
  if (e.target.classList.contains('admin-modal-overlay')) {
    e.target.style.display = 'none';
  }
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') {
    document.querySelectorAll('.admin-modal-overlay').forEach(m => m.style.display = 'none');
  }
});

// ── Quick links CSS (admin-dashboard) ─────────
const qlStyle = document.createElement('style');
qlStyle.textContent = `
.quick-links { display:flex; flex-direction:column; gap:0.6rem; }
.quick-link {
  display:flex; align-items:center; gap:0.85rem;
  padding:0.75rem 1rem;
  background:var(--bg-card2); border:1px solid var(--border);
  border-radius:var(--radius-sm); text-decoration:none;
  transition:border-color 0.2s, background 0.2s;
}
.quick-link:hover { border-color:var(--border-hi); background:rgba(124,58,237,0.08); }
.ql-icon { font-size:1.3rem; flex-shrink:0; }
.quick-link strong { display:block; font-size:0.82rem; color:var(--text-1); margin-bottom:0.15rem; }
.quick-link p { font-size:0.72rem; color:var(--text-3); margin:0; }
.db-stats { display:flex; flex-direction:column; gap:0.5rem; }
.db-stat-row { display:flex; justify-content:space-between; align-items:center; padding:0.5rem 0; border-bottom:1px solid rgba(255,255,255,0.04); font-size:0.8rem; color:var(--text-2); }
.db-stat-row:last-child { border-bottom:none; }
`;
document.head.appendChild(qlStyle);

// ── Init ──────────────────────────────────────
loadAdminUser();
updateClock();
setInterval(updateClock, 1000);