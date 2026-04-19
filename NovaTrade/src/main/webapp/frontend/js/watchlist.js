/* ============================================
   NovaTrade – Watchlist JS
   ============================================ */

const STOCKS_DB = {
  VNM: { name:'Vinamilk',          industry:'Thực phẩm',  price:82400,  change:1.24,  volume:3200000, rsi:62.4, ma20:81200,  macd:0.82,  spike:124 },
  VIC: { name:'Vingroup',          industry:'BĐS',        price:48500,  change:-0.66, volume:5800000, rsi:44.1, ma20:49100,  macd:-0.31, spike:98  },
  VHM: { name:'Vinhomes',          industry:'BĐS',        price:42000,  change:0.74,  volume:4100000, rsi:55.8, ma20:41500,  macd:0.44,  spike:110 },
  TCB: { name:'Techcombank',       industry:'Ngân hàng',  price:38200,  change:-0.33, volume:6200000, rsi:38.2, ma20:38800,  macd:-0.18, spike:87  },
  SHB: { name:'SHB',              industry:'Ngân hàng',  price:15000,  change:-0.20, volume:8500000, rsi:29.5, ma20:15300,  macd:-0.08, spike:145 },
  FPT: { name:'FPT Corp',          industry:'Công nghệ',  price:125000, change:2.10,  volume:2900000, rsi:71.3, ma20:122000, macd:1.24,  spike:187 },
  HPG: { name:'Hòa Phát',          industry:'Thép',       price:28500,  change:0.88,  volume:7100000, rsi:58.6, ma20:28100,  macd:0.35,  spike:103 },
  MWG: { name:'Thế Giới Di Động',  industry:'Bán lẻ',    price:65000,  change:1.55,  volume:1800000, rsi:66.2, ma20:63800,  macd:0.91,  spike:132 },
};

// State: load từ localStorage
let watchlist = JSON.parse(localStorage.getItem('novatrade_watchlist') || '["VNM","FPT","HPG"]');
let liveData  = {};   // giá realtime
let sparkCharts = {}; // chart instances per card
let modalChart  = null;
let MAX_VOL     = 0;

// ── Init live data ────────────────────────────
function initLiveData() {
  Object.entries(STOCKS_DB).forEach(([t, s]) => {
    liveData[t] = { ...s };
    if (s.volume > MAX_VOL) MAX_VOL = s.volume;
  });
}

// ── Save watchlist ────────────────────────────
function saveWatchlist() {
  localStorage.setItem('novatrade_watchlist', JSON.stringify(watchlist));
}

// ── Populate add-select ───────────────────────
function populateSelect() {
  const sel = document.getElementById('addSelect');
  sel.innerHTML = '<option value="">-- Chọn mã để thêm --</option>';
  Object.entries(STOCKS_DB).forEach(([t, s]) => {
    if (!watchlist.includes(t)) {
      const opt = document.createElement('option');
      opt.value = t;
      opt.textContent = `${t} – ${s.name}`;
      sel.appendChild(opt);
    }
  });
}

// ── Sparkline ─────────────────────────────────
function genSparkData(base, n = 20) {
  const d = []; let p = base * 0.97;
  for (let i = 0; i < n; i++) {
    p = Math.max(1000, p * (1 + (Math.random() - 0.485) * 0.018));
    d.push(Math.round(p));
  }
  return d;
}

function drawSparkline(canvasId, ticker) {
  const ctx = document.getElementById(canvasId);
  if (!ctx) return;
  if (sparkCharts[canvasId]) sparkCharts[canvasId].destroy();
  const s = liveData[ticker];
  const data = genSparkData(s.price);
  const color = s.change >= 0 ? '#22c55e' : '#ef4444';

  sparkCharts[canvasId] = new Chart(ctx, {
    type: 'line',
    data: {
      labels: data.map((_,i)=>i),
      datasets: [{
        data,
        borderColor: color,
        backgroundColor: color + '18',
        borderWidth: 1.5, pointRadius: 0, tension: 0.4, fill: true,
      }]
    },
    options: {
      responsive: false, animation: false,
      plugins: { legend:{ display:false }, tooltip:{ enabled:false } },
      scales: { x:{ display:false }, y:{ display:false } }
    }
  });
}

// ── Render all cards ──────────────────────────
function renderCards() {
  const grid  = document.getElementById('wlGrid');
  const empty = document.getElementById('wlEmpty');
  const count = document.getElementById('wlCount');

  count.textContent = watchlist.length;

  if (watchlist.length === 0) {
    grid.innerHTML  = '';
    empty.style.display = 'flex';
    return;
  }
  empty.style.display = 'none';

  // Remove cards for removed tickers
  const existing = new Set([...grid.querySelectorAll('.wl-card')].map(c => c.dataset.ticker));
  existing.forEach(t => {
    if (!watchlist.includes(t)) grid.querySelector(`[data-ticker="${t}"]`)?.remove();
  });

  watchlist.forEach((ticker, idx) => {
    const s = liveData[ticker];
    const sign = s.change >= 0 ? '+' : '';
    const updown = s.change >= 0 ? 'up' : 'down';
    const rsiClass = s.rsi > 70 ? 'warn' : s.rsi < 30 ? 'up' : '';
    const macdClass = s.macd >= 0 ? 'up' : 'down';
    const volPct = Math.round(s.volume / MAX_VOL * 100);
    const volColor = s.spike > 150 ? '#ef4444' : s.spike > 120 ? '#a78bfa' : '#22c55e';
    const canvasId = `spark-${ticker}`;

    let card = grid.querySelector(`[data-ticker="${ticker}"]`);
    if (!card) {
      card = document.createElement('div');
      card.className = 'wl-card';
      card.dataset.ticker = ticker;
      card.style.animationDelay = (idx * 0.05) + 's';
      card.innerHTML = `
        <div class="wl-card-header">
          <div class="wl-card-info">
            <div class="wl-ticker-badge">${ticker}</div>
            <div>
              <div class="wl-ticker-name">${ticker}</div>
              <div class="wl-ticker-industry">${s.industry}</div>
            </div>
          </div>
          <button class="wl-remove-btn" data-ticker="${ticker}" title="Xóa khỏi danh mục">✕</button>
        </div>
        <div class="wl-price-row">
          <span class="wl-price" id="price-${ticker}">${s.price.toLocaleString('vi-VN')}</span>
          <span class="wl-change ${updown}" id="chg-${ticker}">${sign}${s.change.toFixed(2)}%</span>
        </div>
        <div class="wl-sparkline-wrap">
          <canvas id="${canvasId}" width="220" height="48"></canvas>
        </div>
        <div class="wl-vol-bar-wrap">
          <div class="wl-vol-bar" id="volbar-${ticker}" style="width:${volPct}%;background:${volColor}"></div>
        </div>
        <div class="wl-indicators">
          <div class="wl-ind">
            <span class="wl-ind-label">RSI</span>
            <span class="wl-ind-val ${rsiClass}" id="rsi-${ticker}">${s.rsi.toFixed(1)}</span>
          </div>
          <div class="wl-ind">
            <span class="wl-ind-label">MA20</span>
            <span class="wl-ind-val" id="ma20-${ticker}">${(s.ma20/1000).toFixed(1)}k</span>
          </div>
          <div class="wl-ind">
            <span class="wl-ind-label">MACD</span>
            <span class="wl-ind-val ${macdClass}" id="macd-${ticker}">${(s.macd>=0?'+':'')}${s.macd.toFixed(2)}</span>
          </div>
          <div class="wl-ind">
            <span class="wl-ind-label">Spike</span>
            <span class="wl-ind-val" id="spike-${ticker}">${s.spike.toFixed(0)}%</span>
          </div>
        </div>
      `;

      // Click card → open modal
      card.addEventListener('click', e => {
        if (e.target.classList.contains('wl-remove-btn') || e.target.closest('.wl-remove-btn')) return;
        openModal(ticker);
      });

      // Remove button
      card.querySelector('.wl-remove-btn').addEventListener('click', e => {
        e.stopPropagation();
        removeFromWatchlist(ticker);
      });

      grid.appendChild(card);
      setTimeout(() => drawSparkline(canvasId, ticker), 50);

    } else {
      // Update existing card values only
      const priceEl = document.getElementById(`price-${ticker}`);
      const chgEl   = document.getElementById(`chg-${ticker}`);
      if (priceEl) {
        priceEl.textContent = s.price.toLocaleString('vi-VN');
        priceEl.style.color = s.change >= 0 ? 'var(--green)' : 'var(--red)';
        setTimeout(() => { priceEl.style.color = ''; }, 500);
      }
      if (chgEl) {
        chgEl.textContent = sign + s.change.toFixed(2) + '%';
        chgEl.className = 'wl-change ' + updown;
      }
      const rsiEl = document.getElementById(`rsi-${ticker}`);
      if (rsiEl) { rsiEl.textContent = s.rsi.toFixed(1); rsiEl.className = 'wl-ind-val ' + rsiClass; }
      const macdEl = document.getElementById(`macd-${ticker}`);
      if (macdEl) { macdEl.textContent = (s.macd>=0?'+':'') + s.macd.toFixed(2); macdEl.className = 'wl-ind-val ' + macdClass; }
      const spikeEl = document.getElementById(`spike-${ticker}`);
      if (spikeEl) spikeEl.textContent = s.spike.toFixed(0) + '%';
      const volBar = document.getElementById(`volbar-${ticker}`);
      if (volBar) volBar.style.width = volPct + '%';
    }
  });

  populateSelect();
}

// ── Add / Remove ──────────────────────────────
function addToWatchlist(ticker) {
  if (!ticker || watchlist.includes(ticker)) return;
  watchlist.push(ticker);
  saveWatchlist();
  renderCards();
}

function removeFromWatchlist(ticker) {
  watchlist = watchlist.filter(t => t !== ticker);
  // Destroy spark chart
  const canvasId = `spark-${ticker}`;
  if (sparkCharts[canvasId]) { sparkCharts[canvasId].destroy(); delete sparkCharts[canvasId]; }
  saveWatchlist();
  renderCards();
}

document.getElementById('btnAddStock')?.addEventListener('click', () => {
  const sel = document.getElementById('addSelect');
  addToWatchlist(sel.value);
  sel.value = '';
});

// ── Modal ─────────────────────────────────────
function genModalData(base, n = 40) {
  const d = []; let p = base * 0.94;
  for (let i = 0; i < n; i++) {
    p = Math.max(1000, p * (1 + (Math.random()-0.485)*0.016));
    d.push(Math.round(p));
  }
  return d;
}

function openModal(ticker) {
  const s = liveData[ticker];
  const sign = s.change >= 0 ? '+' : '';
  const overlay = document.getElementById('modalOverlay');

  document.getElementById('modalTicker').textContent = ticker;
  document.getElementById('modalName').textContent   = s.name;
  document.getElementById('modalPrice').textContent  = s.price.toLocaleString('vi-VN') + ' đ';
  const chgEl = document.getElementById('modalChg');
  chgEl.textContent = sign + s.change.toFixed(2) + '%';
  chgEl.className = 'wl-modal-chg ' + (s.change >= 0 ? 'up' : 'down');

  document.getElementById('mRSI').textContent   = s.rsi.toFixed(1);
  document.getElementById('mMA20').textContent  = (s.ma20/1000).toFixed(1) + 'k';
  document.getElementById('mMACD').textContent  = (s.macd >= 0 ? '+' : '') + s.macd.toFixed(3);
  document.getElementById('mSpike').textContent = s.spike.toFixed(0) + '%';
  document.getElementById('modalDetail').href   = `stock-detail.html?ticker=${ticker}`;

  overlay.style.display = 'flex';

  // Build modal chart
  const ctx = document.getElementById('modalChart');
  if (modalChart) modalChart.destroy();
  const data  = genModalData(s.price);
  const color = s.change >= 0 ? '#22c55e' : '#ef4444';

  modalChart = new Chart(ctx, {
    type: 'line',
    data: {
      labels: data.map((_,i)=>i),
      datasets: [{
        data,
        borderColor: color,
        backgroundColor: color + '15',
        borderWidth: 2, pointRadius: 0, tension: 0.4, fill: true,
      }]
    },
    options: {
      responsive: true, maintainAspectRatio: false,
      plugins: { legend:{ display:false }, tooltip:{ enabled:false } },
      scales: { x:{ display:false }, y:{ display:false } },
      animation: { duration: 400 }
    }
  });
}

document.getElementById('modalClose')?.addEventListener('click', () => {
  document.getElementById('modalOverlay').style.display = 'none';
});
document.getElementById('modalOverlay')?.addEventListener('click', e => {
  if (e.target === e.currentTarget)
    e.currentTarget.style.display = 'none';
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') document.getElementById('modalOverlay').style.display = 'none';
});

// ── Fake real-time tick ───────────────────────
function tickPrices() {
  Object.keys(liveData).forEach(t => {
    const s = liveData[t];
    const delta = (Math.random()-0.49) * s.price * 0.007;
    s.price  = Math.max(1000, Math.round(s.price + delta));
    s.change = parseFloat((s.change + (Math.random()-0.5)*0.1).toFixed(2));
    s.rsi    = Math.min(100, Math.max(0, parseFloat((s.rsi + (Math.random()-0.5)*1.2).toFixed(1))));
    s.macd   = parseFloat((s.macd + (Math.random()-0.5)*0.04).toFixed(3));
    s.spike  = Math.max(50, parseFloat((s.spike + (Math.random()-0.5)*5).toFixed(0)));
    s.volume = Math.round(s.volume * (1+(Math.random()-0.5)*0.04));
  });
  renderCards();
}

// ── Ticker tape ───────────────────────────────
function updateTicker() {
  const track = document.getElementById('tickerTrack');
  if (!track) return;
  const all = [...Object.entries(liveData), ...Object.entries(liveData)];
  track.innerHTML = all.map(([t,s]) => {
    const sign = s.change >= 0 ? '+' : '';
    return `<span class="tick ${s.change>=0?'up':'down'}">${t} ${sign}${s.change.toFixed(2)}%</span>`;
  }).join('');
}

// ── Clock ─────────────────────────────────────
function updateClock() {
  const el = document.getElementById('topbarTime');
  if (el) el.textContent = new Date().toLocaleTimeString('vi-VN');
}

// ── Auth & sidebar ────────────────────────────
function loadUser() {
  const raw = localStorage.getItem('novatrade_user') || sessionStorage.getItem('novatrade_user');
  if (!raw) { window.location.href = 'login.html'; return; }
  const user = JSON.parse(raw);
  document.getElementById('userName').textContent = user.username || 'Người dùng';
  document.getElementById('userRole').textContent = user.role || 'user';
}
document.getElementById('sidebarToggle')?.addEventListener('click', () => {
  document.getElementById('sidebar').classList.toggle('collapsed');
  document.querySelector('.main-wrap').classList.toggle('expanded');
});
document.getElementById('btnLogout')?.addEventListener('click', () => {
  localStorage.removeItem('novatrade_user');
  sessionStorage.removeItem('novatrade_user');
  window.location.href = 'login.html';
});

// ── Init ──────────────────────────────────────
Chart.defaults.color = '#475569';
Chart.defaults.font.family = "'Space Mono', monospace";

loadUser();
initLiveData();
renderCards();
updateClock();
updateTicker();

setInterval(tickPrices,  5000);
setInterval(updateTicker, 5000);
setInterval(updateClock,  1000);