/* ============================================
   NovaTrade – Dashboard JS
   Fake real-time: cập nhật mỗi 5 giây
   ============================================ */

// ── Dữ liệu mẫu các mã cổ phiếu ─────────────
const STOCKS_DATA = [
  { ticker:'VNM', name:'Vinamilk',         price:82400, change:1.24,  volume:3200000, rsi:62.4, ma20:81200, macd:0.82,  spike:124 },
  { ticker:'VIC', name:'Vingroup',         price:48500, change:-0.66, volume:5800000, rsi:44.1, ma20:49100, macd:-0.31, spike:98  },
  { ticker:'VHM', name:'Vinhomes',         price:42000, change:0.74,  volume:4100000, rsi:55.8, ma20:41500, macd:0.44,  spike:110 },
  { ticker:'TCB', name:'Techcombank',      price:38200, change:-0.33, volume:6200000, rsi:38.2, ma20:38800, macd:-0.18, spike:87  },
  { ticker:'SHB', name:'SHB',             price:15000, change:-0.20, volume:8500000, rsi:29.5, ma20:15300, macd:-0.08, spike:145 },
  { ticker:'FPT', name:'FPT Corp',         price:125000,change:2.10,  volume:2900000, rsi:71.3, ma20:122000,macd:1.24,  spike:187 },
  { ticker:'HPG', name:'Hòa Phát',         price:28500, change:0.88,  volume:7100000, rsi:58.6, ma20:28100, macd:0.35,  spike:103 },
  { ticker:'MWG', name:'Thế Giới Di Động', price:65000, change:1.55,  volume:1800000, rsi:66.2, ma20:63800, macd:0.91,  spike:132 },
];

let stocks = STOCKS_DATA.map(s => ({ ...s }));
let chartInstance = null;
let showingGainers = true;
let chartRange = '1D';

// ── Chart history data ────────────────────────
function generateChartData(range) {
  const points = range === '1D' ? 24 : range === '1W' ? 7 : 30;
  const labels = [];
  const datasets = ['VNM','FPT','HPG'].map((ticker, i) => {
    const colors = ['#7c3aed','#22c55e','#f97316'];
    const base = stocks.find(s => s.ticker === ticker)?.price || 50000;
    const data = [];
    let p = base * 0.95;
    for (let j = 0; j < points; j++) {
      p = p * (1 + (Math.random() - 0.48) * 0.02);
      data.push(Math.round(p));
      if (i === 0) {
        if (range === '1D') labels.push(j + ':00');
        else if (range === '1W') labels.push(['T2','T3','T4','T5','T6','T7','CN'][j % 7]);
        else labels.push('Ng ' + (j+1));
      }
    }
    return { label: ticker, data, borderColor: colors[i], backgroundColor: colors[i] + '18',
             borderWidth: 2, pointRadius: 2, tension: 0.4, fill: true };
  });
  return { labels, datasets };
}

// ── Init chart ────────────────────────────────
function initChart() {
  const ctx = document.getElementById('marketChart');
  if (!ctx) return;

  Chart.defaults.color = '#475569';
  Chart.defaults.font.family = "'Space Mono', monospace";

  const data = generateChartData('1D');
  chartInstance = new Chart(ctx, {
    type: 'line',
    data,
    options: {
      responsive: true, maintainAspectRatio: false,
      interaction: { mode: 'index', intersect: false },
      plugins: {
        legend: { position: 'top', labels: { boxWidth: 10, font: { size: 11 }, color: '#94a3b8' } },
        tooltip: {
          backgroundColor: '#111318', borderColor: 'rgba(255,255,255,0.07)',
          borderWidth: 1, titleColor: '#f1f5f9', bodyColor: '#94a3b8',
          callbacks: { label: ctx => ` ${ctx.dataset.label}: ${ctx.raw.toLocaleString('vi-VN')} đ` }
        }
      },
      scales: {
        x: { grid: { color: 'rgba(255,255,255,0.04)' }, ticks: { color: '#475569', font: { size: 10 } } },
        y: {
          grid: { color: 'rgba(255,255,255,0.04)' },
          ticks: { color: '#475569', font: { size: 10 },
            callback: v => (v/1000).toFixed(0) + 'k' }
        }
      }
    }
  });
}

// ── Update chart range ────────────────────────
document.querySelectorAll('.chart-tab').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.chart-tab').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    chartRange = btn.dataset.range;
    if (chartInstance) {
      const data = generateChartData(chartRange);
      chartInstance.data = data;
      chartInstance.update('active');
    }
  });
});

// ── KPI Cards ─────────────────────────────────
function updateKPIs() {
  // Giá cao nhất
  const highPrice = stocks.reduce((a, b) => a.price > b.price ? a : b);
  document.getElementById('kpiPriceVal').textContent = highPrice.price.toLocaleString('vi-VN') + ' đ';
  document.getElementById('kpiPriceTicker').textContent = highPrice.ticker + ' · ' + highPrice.name;

  // Biến động lớn nhất
  const bigChange = stocks.reduce((a, b) => Math.abs(a.change) > Math.abs(b.change) ? a : b);
  const chgEl = document.getElementById('kpiChangeVal');
  chgEl.textContent = (bigChange.change >= 0 ? '+' : '') + bigChange.change.toFixed(2) + '%';
  chgEl.className = 'kpi-value ' + (bigChange.change >= 0 ? 'up' : 'down');
  document.getElementById('kpiChangeTicker').textContent = bigChange.ticker + ' · ' + bigChange.name;

  // Volume lớn nhất
  const bigVol = stocks.reduce((a, b) => a.volume > b.volume ? a : b);
  document.getElementById('kpiVolumeVal').textContent = (bigVol.volume / 1000000).toFixed(2) + ' tr';
  document.getElementById('kpiVolumeTicker').textContent = bigVol.ticker + ' · ' + bigVol.name;

  // Spike cao nhất
  const bigSpike = stocks.reduce((a, b) => a.spike > b.spike ? a : b);
  document.getElementById('kpiSpikeVal').textContent = bigSpike.spike.toFixed(0) + '%';
  document.getElementById('kpiSpikeTicker').textContent = bigSpike.ticker + ' · ' + bigSpike.name;
}

// ── Stock table ───────────────────────────────
function updateTable(filter = '') {
  const tbody = document.getElementById('stockTableBody');
  if (!tbody) return;
  const filtered = stocks.filter(s =>
    s.ticker.toLowerCase().includes(filter.toLowerCase()) ||
    s.name.toLowerCase().includes(filter.toLowerCase())
  );
  tbody.innerHTML = filtered.map(s => {
    const rsiClass = s.rsi > 70 ? 'overbought' : s.rsi < 30 ? 'oversold' : 'neutral';
    const chgSign  = s.change >= 0 ? '+' : '';
    return `
    <tr onclick="window.location.href='stock-detail.html?ticker=${s.ticker}'">
      <td class="td-ticker">${s.ticker}</td>
      <td>${s.name}</td>
      <td class="td-price">${s.price.toLocaleString('vi-VN')}</td>
      <td class="td-chg ${s.change >= 0 ? 'up':'down'}">${chgSign}${s.change.toFixed(2)}%</td>
      <td class="td-vol">${(s.volume/1000000).toFixed(2)}M</td>
      <td class="td-rsi ${rsiClass}">${s.rsi.toFixed(1)}</td>
      <td class="td-price">${(s.ma20/1000).toFixed(1)}k</td>
      <td class="${s.macd >= 0 ? 'td-chg up':'td-chg down'}">${s.macd >= 0?'+':''}${s.macd.toFixed(2)}</td>
      <td><a class="td-btn" href="stock-detail.html?ticker=${s.ticker}" onclick="event.stopPropagation()">Chi tiết</a></td>
    </tr>`;
  }).join('');
}

// Search
document.getElementById('stockSearch')?.addEventListener('input', e => {
  updateTable(e.target.value);
});

// ── Top movers ────────────────────────────────
function updateMovers(gainers = true) {
  const list = document.getElementById('moversList');
  if (!list) return;
  const sorted = [...stocks].sort((a, b) =>
    gainers ? b.change - a.change : a.change - b.change
  ).slice(0, 5);

  const maxAbs = Math.max(...sorted.map(s => Math.abs(s.change)));
  list.innerHTML = sorted.map(s => {
    const pct  = Math.abs(s.change) / maxAbs * 100;
    const color = s.change >= 0 ? 'var(--green)' : 'var(--red)';
    const sign  = s.change >= 0 ? '+' : '';
    return `
    <a class="mover-item" href="stock-detail.html?ticker=${s.ticker}">
      <div class="mover-left">
        <span class="mover-ticker">${s.ticker}</span>
        <span class="mover-name">${s.name}</span>
      </div>
      <div class="mover-bar-wrap">
        <div class="mover-bar" style="width:${pct}%;background:${color}"></div>
      </div>
      <span class="mover-pct ${s.change >= 0 ? 'up':'down'}">${sign}${s.change.toFixed(2)}%</span>
    </a>`;
  }).join('');
}

document.getElementById('tabGainers')?.addEventListener('click', () => {
  showingGainers = true;
  document.getElementById('tabGainers').classList.add('active');
  document.getElementById('tabLosers').classList.remove('active');
  updateMovers(true);
});
document.getElementById('tabLosers')?.addEventListener('click', () => {
  showingGainers = false;
  document.getElementById('tabLosers').classList.add('active');
  document.getElementById('tabGainers').classList.remove('active');
  updateMovers(false);
});

// ── RSI list ──────────────────────────────────
function updateRSI() {
  const list = document.getElementById('rsiList');
  if (!list) return;
  list.innerHTML = stocks.map(s => {
    const color = s.rsi > 70 ? 'var(--red)' : s.rsi < 30 ? 'var(--green)' : 'var(--accent-hi)';
    return `
    <div class="rsi-item">
      <span class="rsi-ticker">${s.ticker}</span>
      <div class="rsi-bar-wrap">
        <div class="rsi-bar" style="width:${s.rsi}%;background:${color}"></div>
      </div>
      <span class="rsi-val" style="color:${color}">${s.rsi.toFixed(1)}</span>
    </div>`;
  }).join('');
}

// ── Volume Spike list ─────────────────────────
function updateSpike() {
  const list = document.getElementById('spikeList');
  if (!list) return;
  const maxSpike = Math.max(...stocks.map(s => s.spike));
  list.innerHTML = stocks.map(s => {
    const pct   = s.spike / maxSpike * 100;
    const color = s.spike > 150 ? 'var(--red)' : s.spike > 120 ? 'var(--accent-hi)' : 'var(--green)';
    return `
    <div class="rsi-item">
      <span class="rsi-ticker">${s.ticker}</span>
      <div class="rsi-bar-wrap" style="--before:none">
        <div class="rsi-bar" style="width:${pct}%;background:${color}"></div>
      </div>
      <span class="rsi-val" style="color:${color}">${s.spike.toFixed(0)}%</span>
    </div>`;
  }).join('');
}

// ── Ticker tape realtime update ───────────────
function updateTicker() {
  const track = document.getElementById('tickerTrack');
  if (!track) return;
  const doubled = [...stocks, ...stocks];
  track.innerHTML = doubled.map(s => {
    const sign = s.change >= 0 ? '+' : '';
    return `<span class="tick ${s.change >= 0 ? 'up':'down'}">${s.ticker} ${sign}${s.change.toFixed(2)}%</span>`;
  }).join('');
}

// ── Clock ─────────────────────────────────────
function updateClock() {
  const el = document.getElementById('topbarTime');
  if (!el) return;
  const now = new Date();
  el.textContent = now.toLocaleTimeString('vi-VN') + ' · ' +
    now.toLocaleDateString('vi-VN', { weekday:'short', day:'2-digit', month:'2-digit', year:'numeric' });
}

// ── Fake real-time price update ───────────────
function tickPrices() {
  stocks = stocks.map(s => {
    const delta    = (Math.random() - 0.49) * s.price * 0.008;
    const newPrice = Math.max(1000, Math.round(s.price + delta));
    const newChange = parseFloat((s.change + (Math.random() - 0.5) * 0.15).toFixed(2));
    const newVol   = Math.round(s.volume * (1 + (Math.random() - 0.5) * 0.05));
    const newRSI   = Math.min(100, Math.max(0, parseFloat((s.rsi + (Math.random() - 0.5) * 1.5).toFixed(1))));
    const newSpike = Math.max(50, parseFloat((s.spike + (Math.random() - 0.5) * 8).toFixed(0)));
    return { ...s, price: newPrice, change: newChange, volume: newVol, rsi: newRSI, spike: newSpike };
  });

  updateKPIs();
  updateTable(document.getElementById('stockSearch')?.value || '');
  updateMovers(showingGainers);
  updateRSI();
  updateSpike();
  updateTicker();
}

// ── User info ─────────────────────────────────
function loadUser() {
  const raw = localStorage.getItem('novatrade_user') || sessionStorage.getItem('novatrade_user');
  if (!raw) { window.location.href = 'login.html'; return; }
  const user = JSON.parse(raw);
  document.getElementById('userName').textContent  = user.username || 'Người dùng';
  document.getElementById('userRole').textContent  = user.role || 'user';
  if (user.role === 'admin') {
    const adminLink = document.getElementById('adminLink');
    if (adminLink) adminLink.style.display = 'inline-flex';
  }
}

// ── Sidebar toggle ────────────────────────────
document.getElementById('sidebarToggle')?.addEventListener('click', () => {
  const sidebar  = document.getElementById('sidebar');
  const mainWrap = document.querySelector('.main-wrap');
  sidebar.classList.toggle('collapsed');
  mainWrap.classList.toggle('expanded');
});

// ── Logout ────────────────────────────────────
document.getElementById('btnLogout')?.addEventListener('click', () => {
  localStorage.removeItem('novatrade_user');
  sessionStorage.removeItem('novatrade_user');
  window.location.href = 'login.html';
});

// ── Init ──────────────────────────────────────
loadUser();
initChart();
updateKPIs();
updateTable();
updateMovers(true);
updateRSI();
updateSpike();
updateTicker();
updateClock();

setInterval(tickPrices, 5000);   // fake real-time mỗi 5 giây
setInterval(updateClock, 1000);  // đồng hồ mỗi giây