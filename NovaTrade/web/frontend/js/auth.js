/* ============================================
   NovaTrade – Auth JS (login + register)
   ============================================ */

// ── Helpers ──────────────────────────────────

function showError(fieldId, msg) {
  const group = document.getElementById('group-' + fieldId);
  const err   = document.getElementById('err-' + fieldId);
  if (group) group.classList.add('has-error');
  if (err)   err.textContent = msg;
}

function clearError(fieldId) {
  const group = document.getElementById('group-' + fieldId);
  const err   = document.getElementById('err-' + fieldId);
  if (group) group.classList.remove('has-error');
  if (err)   err.textContent = '';
}

function showAlert(id, msg, type = 'error') {
  const el = document.getElementById(id);
  if (!el) return;
  el.textContent = msg;
  el.className = 'form-alert ' + type;
  el.style.display = 'block';
}

function hideAlert(id) {
  const el = document.getElementById(id);
  if (el) el.style.display = 'none';
}

function setLoading(btnId, spinnerId, loading) {
  const btn     = document.getElementById(btnId);
  const spinner = document.getElementById(spinnerId);
  const text    = btn?.querySelector('span:first-child');
  if (!btn) return;
  btn.disabled = loading;
  if (spinner) spinner.style.display = loading ? 'inline-block' : 'none';
  if (text)    text.style.opacity    = loading ? '0.4' : '1';
}

// ── Toggle password visibility ────────────────

function initTogglePw(btnId, inputId) {
  const btn   = document.getElementById(btnId);
  const input = document.getElementById(inputId);
  if (!btn || !input) return;

  btn.addEventListener('click', () => {
    const isHidden = input.type === 'password';
    input.type = isHidden ? 'text' : 'password';
    // Swap icon
    const icon = btn.querySelector('.eye-icon');
    if (icon) {
      icon.innerHTML = isHidden
        ? `<path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"/>
           <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"/>
           <line x1="1" y1="1" x2="23" y2="23"/>`
        : `<path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>`;
    }
  });
}

// ── Password strength checker ─────────────────

function checkStrength(pw) {
  let score = 0;
  if (pw.length >= 6)  score++;
  if (pw.length >= 10) score++;
  if (/[A-Z]/.test(pw)) score++;
  if (/[0-9]/.test(pw)) score++;
  if (/[^A-Za-z0-9]/.test(pw)) score++;
  return score;
}

function initPasswordStrength(inputId) {
  const input   = document.getElementById(inputId);
  const wrap    = document.getElementById('pwStrength');
  const fill    = document.getElementById('pwFill');
  const label   = document.getElementById('pwLabel');
  if (!input || !wrap) return;

  input.addEventListener('input', () => {
    const pw = input.value;
    if (!pw) { wrap.style.display = 'none'; return; }
    wrap.style.display = 'flex';

    const score = checkStrength(pw);
    const levels = [
      { pct: '20%', color: '#ef4444', text: 'Rất yếu' },
      { pct: '40%', color: '#f97316', text: 'Yếu' },
      { pct: '60%', color: '#eab308', text: 'Trung bình' },
      { pct: '80%', color: '#22c55e', text: 'Mạnh' },
      { pct: '100%', color: '#16a34a', text: 'Rất mạnh' },
    ];
    const lvl = levels[Math.min(score - 1, 4)] || levels[0];
    fill.style.width      = lvl.pct;
    fill.style.background = lvl.color;
    label.textContent     = lvl.text;
    label.style.color     = lvl.color;
  });
}

// ── Validate inputs live ──────────────────────

function attachLiveValidation(inputId, fieldKey, validateFn) {
  const input = document.getElementById(inputId);
  if (!input) return;
  input.addEventListener('blur', () => {
    const msg = validateFn(input.value.trim());
    if (msg) showError(fieldKey, msg);
    else     clearError(fieldKey);
  });
  input.addEventListener('input', () => clearError(fieldKey));
}

// ── LOGIN logic ───────────────────────────────

function initLogin() {
  if (!document.getElementById('loginForm')) return;

  initTogglePw('togglePw', 'password');

  attachLiveValidation('username', 'username', v =>
    !v ? 'Vui lòng nhập tên đăng nhập.' : '');
  attachLiveValidation('password', 'password', v =>
    !v ? 'Vui lòng nhập mật khẩu.' : '');

  document.getElementById('btnLogin').addEventListener('click', async () => {
    hideAlert('formAlert');
    let valid = true;

    const username = document.getElementById('username').value.trim();
    const password = document.getElementById('password').value;
    const remember = document.getElementById('rememberMe').checked;

    if (!username) { showError('username', 'Vui lòng nhập tên đăng nhập.'); valid = false; }
    else clearError('username');

    if (!password) { showError('password', 'Vui lòng nhập mật khẩu.'); valid = false; }
    else clearError('password');

    if (!valid) return;

    setLoading('btnLogin', 'btnSpinner', true);

    try {
      // ── Gọi API thật ──
      // const res  = await fetch('/api/auth/login', {
      //   method: 'POST',
      //   headers: { 'Content-Type': 'application/json' },
      //   body: JSON.stringify({ username, password })
      // });
      // const data = await res.json();
      // if (!res.ok) throw new Error(data.message || 'Đăng nhập thất bại.');
      // localStorage.setItem('token', data.token);
      // localStorage.setItem('user', JSON.stringify(data.user));
      // window.location.href = 'dashboard.html';

      // ── Demo: giả lập đăng nhập ──
      await new Promise(r => setTimeout(r, 1200));

      // Tài khoản demo hợp lệ
      const DEMO = [
        { username: 'admin',   password: 'admin123',   role: 'admin' },
        { username: 'alice',   password: 'alice123',   role: 'user'  },
        { username: 'bob',     password: 'bob123',     role: 'user'  },
      ];
      const match = DEMO.find(u => u.username === username && u.password === password);

      if (!match) throw new Error('Tên đăng nhập hoặc mật khẩu không đúng.');

      const userData = { username: match.username, role: match.role };
      if (remember) localStorage.setItem('novatrade_user', JSON.stringify(userData));
      else          sessionStorage.setItem('novatrade_user', JSON.stringify(userData));

      showAlert('formAlert', '✓ Đăng nhập thành công! Đang chuyển hướng...', 'success');
      setTimeout(() => {
        window.location.href = match.role === 'admin'
          ? 'admin/admin-dashboard.html'
          : 'dashboard.html';
      }, 900);

    } catch (err) {
      showAlert('formAlert', err.message, 'error');
    } finally {
      setLoading('btnLogin', 'btnSpinner', false);
    }
  });

  // Enter key
  document.addEventListener('keydown', e => {
    if (e.key === 'Enter') document.getElementById('btnLogin').click();
  });
}

// ── REGISTER logic ────────────────────────────

function initRegister() {
  if (!document.getElementById('registerForm')) return;

  initTogglePw('toggleRegPw', 'regPassword');
  initPasswordStrength('regPassword');

  const validators = {
    'reg-username': v => {
      if (!v) return 'Vui lòng nhập tên đăng nhập.';
      if (v.length < 4) return 'Tối thiểu 4 ký tự.';
      if (/\s/.test(v)) return 'Không được chứa khoảng trắng.';
      return '';
    },
    'reg-email': v => {
      if (!v) return 'Vui lòng nhập email.';
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) return 'Email không hợp lệ.';
      return '';
    },
    'reg-password': v => {
      if (!v) return 'Vui lòng nhập mật khẩu.';
      if (v.length < 6) return 'Mật khẩu tối thiểu 6 ký tự.';
      return '';
    },
    'reg-confirm': v => {
      const pw = document.getElementById('regPassword').value;
      if (!v) return 'Vui lòng xác nhận mật khẩu.';
      if (v !== pw) return 'Mật khẩu xác nhận không khớp.';
      return '';
    },
  };

  Object.entries(validators).forEach(([key, fn]) => {
    attachLiveValidation('reg' + key.replace('reg-','').replace(/^\w/, c => c.toUpperCase()), key, fn);
  });

  document.getElementById('btnRegister').addEventListener('click', async () => {
    hideAlert('regAlert');
    let valid = true;

    const username = document.getElementById('regUsername').value.trim();
    const email    = document.getElementById('regEmail').value.trim();
    const password = document.getElementById('regPassword').value;
    const confirm  = document.getElementById('regConfirm').value;
    const gender   = document.querySelector('input[name="gender"]:checked')?.value || 'other';

    const checks = [
      ['reg-username', username],
      ['reg-email',    email],
      ['reg-password', password],
      ['reg-confirm',  confirm],
    ];

    checks.forEach(([key, val]) => {
      const msg = validators[key](val);
      if (msg) { showError(key, msg); valid = false; }
      else       clearError(key);
    });

    if (!valid) return;

    setLoading('btnRegister', 'regSpinner', true);

    try {
      // ── Gọi API thật ──
      // const res  = await fetch('/api/auth/register', {
      //   method: 'POST',
      //   headers: { 'Content-Type': 'application/json' },
      //   body: JSON.stringify({ username, email, password, gender })
      // });
      // const data = await res.json();
      // if (!res.ok) throw new Error(data.message || 'Đăng ký thất bại.');
      // window.location.href = 'login.html';

      // ── Demo: giả lập đăng ký ──
      await new Promise(r => setTimeout(r, 1400));
      showAlert('regAlert', '✓ Tạo tài khoản thành công! Đang chuyển sang trang đăng nhập...', 'success');
      setTimeout(() => { window.location.href = 'login.html'; }, 1200);

    } catch (err) {
      showAlert('regAlert', err.message, 'error');
    } finally {
      setLoading('btnRegister', 'regSpinner', false);
    }
  });

  document.addEventListener('keydown', e => {
    if (e.key === 'Enter') document.getElementById('btnRegister').click();
  });
}

// ── Init ──────────────────────────────────────
initLogin();
initRegister();