/* manage-users.js */
let users = [
  { id:1, username:'admin',   email:'admin@novatrade.vn',  gender:'male',   role:'admin', createdAt:'2024-01-01' },
  { id:2, username:'alice',   email:'alice@example.com',   gender:'female', role:'user',  createdAt:'2024-02-15' },
  { id:3, username:'bob',     email:'bob@example.com',     gender:'male',   role:'user',  createdAt:'2024-03-10' },
  { id:4, username:'charlie', email:'charlie@example.com', gender:'male',   role:'user',  createdAt:'2024-04-20' },
];
let editUserId = null, deleteUserId = null;

const genderMap = { male:'Nam', female:'Nữ', other:'Khác' };

function renderUsersTable(filter='', roleFilter='') {
  const tbody = document.getElementById('userTableBody');
  if (!tbody) return;
  let list = users.filter(u =>
    (u.username.toLowerCase().includes(filter.toLowerCase()) ||
     u.email.toLowerCase().includes(filter.toLowerCase())) &&
    (roleFilter === '' || u.role === roleFilter)
  );
  tbody.innerHTML = list.map(u => `
    <tr>
      <td class="td-mono" style="color:var(--text-3)">#${u.id}</td>
      <td style="color:var(--text-1);font-weight:600">${u.username}</td>
      <td style="color:var(--text-2)">${u.email}</td>
      <td style="color:var(--text-2)">${genderMap[u.gender]||u.gender}</td>
      <td><span class="status-badge ${u.role}">${u.role}</span></td>
      <td style="color:var(--text-3);font-family:var(--font-mono);font-size:0.72rem">${u.createdAt}</td>
      <td><div class="td-actions">
        <button class="btn-icon edit" onclick="editUser(${u.id})" title="Sửa">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
        </button>
        ${u.role !== 'admin' ? `
        <button class="btn-icon danger" onclick="confirmDeleteUser(${u.id})" title="Xóa">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6M14 11v6"/><path d="M9 6V4h6v2"/></svg>
        </button>` : ''}
      </div></td>
    </tr>`).join('');
  document.getElementById('totalUsers').textContent = users.length;
  document.getElementById('activeUsers').textContent = users.length;
}

function editUser(id) {
  const u = users.find(x => x.id === id);
  if (!u) return;
  editUserId = id;
  document.getElementById('fUName').value   = u.username;
  document.getElementById('fUEmail').value  = u.email;
  document.getElementById('fURole').value   = u.role;
  document.getElementById('fUGender').value = u.gender;
  document.getElementById('fUPass').value   = '';
  openModal('userModal');
}

function confirmDeleteUser(id) {
  const u = users.find(x => x.id === id);
  if (!u) return;
  deleteUserId = id;
  document.getElementById('deleteUserTarget').textContent = u.username;
  openModal('deleteUserModal');
}

document.getElementById('saveUserModal')?.addEventListener('click', () => {
  const idx = users.findIndex(u => u.id === editUserId);
  if (idx < 0) return;
  users[idx].email  = document.getElementById('fUEmail').value;
  users[idx].role   = document.getElementById('fURole').value;
  users[idx].gender = document.getElementById('fUGender').value;
  showToast(`Đã cập nhật tài khoản ${users[idx].username}`);
  closeModal('userModal');
  renderUsersTable(document.getElementById('searchUser')?.value||'', document.getElementById('filterRole')?.value||'');
});

document.getElementById('confirmDeleteUser')?.addEventListener('click', () => {
  const u = users.find(x => x.id === deleteUserId);
  users = users.filter(x => x.id !== deleteUserId);
  showToast(`Đã xóa tài khoản ${u?.username}`);
  closeModal('deleteUserModal');
  renderUsersTable();
});

['closeUserModal','cancelUserModal'].forEach(id => document.getElementById(id)?.addEventListener('click',()=>closeModal('userModal')));
['closeDeleteUser','cancelDeleteUser'].forEach(id => document.getElementById(id)?.addEventListener('click',()=>closeModal('deleteUserModal')));

document.getElementById('searchUser')?.addEventListener('input', e => renderUsersTable(e.target.value, document.getElementById('filterRole')?.value||''));
document.getElementById('filterRole')?.addEventListener('change', e => renderUsersTable(document.getElementById('searchUser')?.value||'', e.target.value));

renderUsersTable();