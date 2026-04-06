/* ============================================
   NovaTrade – Stock Detail JS
   ============================================ */

// ── Dữ liệu mẫu ──────────────────────────────
const STOCKS_DB = {
  VNM: { name:'Công ty CP Sữa Việt Nam',     exchange:'HSX', industry:'Thực phẩm',      price:82400,  change:1.24,  volume:3200000, rsi:62.4, ma20:81200,  macd:0.82,  signal:0.65, spike:124, pe:18.5, pb:4.2,  ps:2.8,  eps:4454, roe:28.5, roa:18.2, margin:22.4, marketCap:165000 },
  VIC: { name:'Tập đoàn Vingroup',            exchange:'HSX', industry:'Bất động sản',   price:48500,  change:-0.66, volume:5800000, rsi:44.1, ma20:49100,  macd:-0.31, signal:0.12, spike:98,  pe:22.1, pb:3.1,  ps:1.9,  eps:2195, roe:14.2, roa:6.8,  margin:12.1, marketCap:320000 },
  VHM: { name:'Công ty CP Vinhomes',          exchange:'HSX', industry:'Bất động sản',   price:42000,  change:0.74,  volume:4100000, rsi:55.8, ma20:41500,  macd:0.44,  signal:0.38, spike:110, pe:12.4, pb:2.8,  ps:2.1,  eps:3387, roe:22.5, roa:10.4, margin:18.6, marketCap:280000 },
  TCB: { name:'Ngân hàng Techcombank',        exchange:'HSX', industry:'Ngân hàng',      price:38200,  change:-0.33, volume:6200000, rsi:38.2, ma20:38800,  macd:-0.18, signal:0.05, spike:87,  pe:8.2,  pb:1.6,  ps:0.98, eps:4659, roe:19.8, roa:3.1,  margin:38.2, marketCap:175000 },
  SHB: { name:'Ngân hàng TMCP Sài Gòn-Hà Nội',exchange:'HSX',industry:'Ngân hàng',      price:15000,  change:-0.20, volume:8500000, rsi:29.5, ma20:15300,  macd:-0.08, signal:0.02, spike:145, pe:5.7,  pb:1.0,  ps:0.98, eps:2614, roe:18.6, roa:1.8,  margin:18.6, marketCap:65000  },
  FPT: { name:'Công ty CP FPT',               exchange:'HSX', industry:'Công nghệ',      price:125000, change:2.10,  volume:2900000, rsi:71.3, ma20:122000, macd:1.24,  signal:0.95, spike:187, pe:24.8, pb:6.1,  ps:3.2,  eps:5040, roe:24.6, roa:14.5, margin:14.2, marketCap:145000 },
  HPG: { name:'Tập đoàn Hòa Phát',            exchange:'HSX', industry:'Thép',           price:28500,  change:0.88,  volume:7100000, rsi:58.6, ma20:28100,  macd:0.35,  signal:0.28, spike:103, pe:9.5,  pb:1.8,  ps:0.75, eps:3000, roe:19.2, roa:9.8,  margin:8.5,  marketCap:195000 },
  MWG: { name:'Công ty CP Thế Giới Di Động',  exchange:'HSX', industry:'Bán lẻ',         price:65000,  change:1.55,  volume:1800000, rsi:66.2, ma20:63800,  macd:0.91,  signal:0.72, spike:132, pe:14.2, pb:3.5,  ps:0.42, eps:4577, roe:25.4, roa:8.2,  margin:4.1,  marketCap:55000  },
};

const QUARTERS = ['Q1/2024','Q2/2024','Q3/2024','Q4/2024','Q1/2025','Q2/2025','Q3/2025','Q4/2025'];

let currentTicker = 'VNM';
let currentStock  = { ...STOCKS_DB['VNM'] };
let priceChart = null, rsiChart = null, macdChart = null, volumeChart = null;
let quarterChart = null, growthChart = null;
let watchlistSet = new Set();

// ── URL param ─────────────────────────────────
function getTickerFromURL() {
  const p = new URLSearchParams(window.location.search);
  return p.get('ticker') || 'VNM';
}

// ── Chart defaults ────────────────────────────
function setChartDefaults() {
  Chart.defaults.color = '#475569';
  Chart.defaults.font.family = "'Space Mono', monospace";
  Chart.defaults.font.size   = 10;
}

// ── Generate history ──────────────────────────
function genPriceHistory(base, points, vol = 0.015) {
  const labels = [], prices = [], mas = [];
  let p = base * (1 - vol * points * 0.5);
  const buf = [];
  for (let i = 0; i < points; i++) {
    p = Math.max(1000, p * (1 + (Math.random() - 0.485) * vol));
    buf.push(Math.round(p));
    const ma = buf.length >= 20 ? buf.slice(-20).reduce((a,b) => a+b,0)/20 : null;
    prices.push(Math.round(p));
    mas.push(ma ? Math.round(ma) : null);
    labels.push(i + 1);
  }
  return { labels, prices, mas };
}

function genRSI(points) {
  const data = []; let r = 50;
  for (let i = 0; i < points; i++) {
    r = Math.min(100, Math.max(0, r + (Math.random() - 0.5) * 8));
    data.push(parseFloat(r.toFixed(1)));
  }
  return data;
}

function genMACD(points) {
  const macd = [], signal = []; let m = 0, s = 0;
  for (let i = 0; i < points; i++) {
    m = m + (Math.random() - 0.5) * 0.5;
    s = s * 0.85 + m * 0.15;
    macd.push(parseFloat(m.toFixed(3)));
    signal.push(parseFloat(s.toFixed(3)));
  }
  return { macd, signal };
}

function genVolume(baseVol, points) {
  return Array.from({ length: points }, () =>
    Math.round(baseVol * (0.6 + Math.random() * 0.8)));
}

function genQuarterly(base, quarters) {
  const revenue = [], profit = [], growth = [];
  let rev = base, prevP = null;
  for (let i = 0; i < quarters; i++) {
    rev = rev * (1 + (Math.random() - 0.4) * 0.18);
    const p = rev * (0.08 + Math.random() * 0.18);
    const g = prevP ? ((p - prevP) / Math.abs(prevP) * 100) : 0;
    revenue.push(Math.round(rev));
    profit.push(Math.round(p));
    growth.push(parseFloat(g.toFixed(2)));
    prevP = p;
  }
  return { revenue, profit, growth };
}

// ── Build charts ──────────────────────────────
function buildPriceChart(ticker, range = '1D') {
  const pts = range === '1D' ? 24 : range === '1W' ? 7 : range === '1M' ? 30 : 90;
  const { labels, prices, mas } = genPriceHistory(currentStock.price, pts);
  const ctx = document.getElementById('priceChart');
  if (!ctx) return;
  if (priceChart) priceChart.destroy();

  priceChart = new Chart(ctx, {
    type: 'line',
    data: {
      labels,
      datasets: [
        {
          label: ticker,
          data: prices,
          borderColor: '#7c3aed', backgroundColor: 'rgba(124,58,237,0.08)',
          borderWidth: 2.5, pointRadius: 0, tension: 0.4, fill: true,
        },
        {
          label: 'MA20',
          data: mas,
          borderColor: '#f97316', backgroundColor: 'transparent',
          borderWidth: 1.5, pointRadius: 0, tension: 0.4,
          borderDash: [4, 3], spanGaps: true,
        }
      ]
    },
    options: {
      responsive: true, maintainAspectRatio: false,
      interaction: { mode: 'index', intersect: false },
      plugins: {
        legend: { position: 'top', labels: { boxWidth: 10, color: '#94a3b8' } },
        tooltip: {
          backgroundColor: '#111318', borderColor: 'rgba(255,255,255,0.07)',
          borderWidth: 1, titleColor: '#f1f5f9', bodyColor: '#94a3b8',
          callbacks: { label: ctx => ` ${ctx.dataset.label}: ${ctx.raw?.toLocaleString('vi-VN')} đ` }
        }
      },
      scales: {
        x: { grid: { color: 'rgba(255,255,255,0.04)' }, ticks: { color: '#475569', maxTicksLimit: 8 } },
        y: {
          grid: { color: 'rgba(255,255,255,0.04)' },
          ticks: { color: '#475569', callback: v => (v/1000).toFixed(0)+'k' }
        }
      }
    }
  });
}

function buildRSIChart(points = 30) {
  const ctx = document.getElementById('rsiChart');
  if (!ctx) return;
  if (rsiChart) rsiChart.destroy();
  const data = genRSI(points);
  const labels = Array.from({ length: points }, (_, i) => i + 1);

  rsiChart = new Chart(ctx, {
    type: 'line',
    data: {
      labels,
      datasets: [{
        label: 'RSI',
        data,
        borderColor: '#a78bfa', backgroundColor: 'rgba(167,139,250,0.08)',
        borderWidth: 2, pointRadius: 0, tension: 0.4, fill: true,
      }]
    },
    options: {
      responsive: true, maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        annotation: {},
        tooltip: { backgroundColor: '#111318', borderColor: 'rgba(255,255,255,0.07)', borderWidth: 1, titleColor: '#f1f5f9', bodyColor: '#94a3b8' }
      },
      scales: {
        x: { display: false },
        y: {
          min: 0, max: 100,
          grid: { color: 'rgba(255,255,255,0.04)' },
          ticks: { color: '#475569', stepSize: 20 },
          afterBuildTicks: axis => {
            // Mark 30 and 70 lines via grid
          }
        }
      }
    },
    plugins: [{
      id: 'rsiZones',
      beforeDraw(chart) {
        const { ctx, chartArea: { left, right, top, bottom }, scales: { y } } = chart;
        if (!y) return;
        const y70 = y.getPixelForValue(70);
        const y30 = y.getPixelForValue(30);
        ctx.save();
        // Overbought zone
        ctx.fillStyle = 'rgba(239,68,68,0.06)';
        ctx.fillRect(left, top, right - left, y70 - top);
        // Oversold zone
        ctx.fillStyle = 'rgba(34,197,94,0.06)';
        ctx.fillRect(left, y30, right - left, bottom - y30);
        // Lines
        ctx.strokeStyle = 'rgba(239,68,68,0.3)';
        ctx.lineWidth = 1; ctx.setLineDash([4, 3]);
        ctx.beginPath(); ctx.moveTo(left, y70); ctx.lineTo(right, y70); ctx.stroke();
        ctx.strokeStyle = 'rgba(34,197,94,0.3)';
        ctx.beginPath(); ctx.moveTo(left, y30); ctx.lineTo(right, y30); ctx.stroke();
        ctx.restore();
      }
    }]
  });
}

function buildMACDChart(points = 30) {
  const ctx = document.getElementById('macdChart');
  if (!ctx) return;
  if (macdChart) macdChart.destroy();
  const { macd, signal } = genMACD(points);
  const labels = Array.from({ length: points }, (_, i) => i + 1);
  const barColors = macd.map(v => v >= 0 ? 'rgba(34,197,94,0.5)' : 'rgba(239,68,68,0.5)');

  macdChart = new Chart(ctx, {
    data: {
      labels,
      datasets: [
        { type: 'bar',  label: 'Histogram', data: macd, backgroundColor: barColors, borderWidth: 0 },
        { type: 'line', label: 'MACD',   data: macd,   borderColor: '#7c3aed', borderWidth: 1.5, pointRadius: 0, tension: 0.4, fill: false },
        { type: 'line', label: 'Signal', data: signal, borderColor: '#f97316', borderWidth: 1.5, pointRadius: 0, tension: 0.4, fill: false, borderDash: [3,2] },
      ]
    },
    options: {
      responsive: true, maintainAspectRatio: false,
      interaction: { mode: 'index', intersect: false },
      plugins: {
        legend: { position: 'top', labels: { boxWidth: 10, color: '#94a3b8' } },
        tooltip: { backgroundColor: '#111318', borderColor: 'rgba(255,255,255,0.07)', borderWidth: 1, titleColor: '#f1f5f9', bodyColor: '#94a3b8' }
      },
      scales: {
        x: { display: false },
        y: { grid: { color: 'rgba(255,255,255,0.04)' }, ticks: { color: '#475569' } }
      }
    }
  });
}

function buildVolumeChart(baseVol, points = 30) {
  const ctx = document.getElementById('volumeChart');
  if (!ctx) return;
  if (volumeChart) volumeChart.destroy();
  const vols   = genVolume(baseVol, points);
  const avg    = vols.reduce((a,b) => a+b, 0) / vols.length;
  const labels = Array.from({ length: points }, (_, i) => i + 1);
  const colors = vols.map(v => v > avg * 1.5 ? 'rgba(239,68,68,0.7)' : v > avg ? 'rgba(124,58,237,0.6)' : 'rgba(124,58,237,0.3)');

  volumeChart = new Chart(ctx, {
    type: 'bar',
    data: {
      labels,
      datasets: [
        { label: 'Volume', data: vols, backgroundColor: colors, borderRadius: 2 },
        { type: 'line', label: 'TB 10 phiên', data: vols.map((_, i) => {
            if (i < 10) return null;
            return Math.round(vols.slice(i-10,i).reduce((a,b)=>a+b,0)/10);
          }),
          borderColor: '#f97316', borderWidth: 1.5, pointRadius: 0,
          tension: 0.4, fill: false, spanGaps: true, borderDash: [4,3]
        }
      ]
    },
    options: {
      responsive: true, maintainAspectRatio: false,
      interaction: { mode: 'index', intersect: false },
      plugins: {
        legend: { position: 'top', labels: { boxWidth: 10, color: '#94a3b8' } },
        tooltip: {
          backgroundColor: '#111318', borderColor: 'rgba(255,255,255,0.07)', borderWidth: 1,
          titleColor: '#f1f5f9', bodyColor: '#94a3b8',
          callbacks: { label: ctx => ` ${ctx.dataset.label}: ${(ctx.raw/1e6)?.toFixed(2)}M` }
        }
      },
      scales: {
        x: { display: false },
        y: { grid: { color: 'rgba(255,255,255,0.04)' }, ticks: { color: '#475569', callback: v => (v/1e6).toFixed(1)+'M' } }
      }
    }
  });
}

function buildQuarterChart(ticker, type = 'revenue') {
  const ctx = document.getElementById('quarterChart');
  if (!ctx) return;
  if (quarterChart) quarterChart.destroy();
  const base = STOCKS_DB[ticker]?.marketCap * 0.08 || 5000;
  const { revenue, profit } = genQuarterly(base, QUARTERS.length);
  const data   = type === 'revenue' ? revenue : profit;
  const color  = type === 'revenue' ? '#7c3aed' : '#22c55e';
  const colors = data.map((v, i) => i > 0 && data[i] > data[i-1] ? color : color + '88');

  quarterChart = new Chart(ctx, {
    type: 'bar',
    data: {
      labels: QUARTERS,
      datasets: [{
        label: type === 'revenue' ? 'Doanh thu (tỷ)' : 'Lợi nhuận (tỷ)',
        data,
        backgroundColor: colors,
        borderRadius: 4, borderSkipped: false,
      }]
    },
    options: {
      responsive: true, maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        tooltip: {
          backgroundColor: '#111318', borderColor: 'rgba(255,255,255,0.07)', borderWidth: 1,
          titleColor: '#f1f5f9', bodyColor: '#94a3b8',
          callbacks: { label: ctx => ` ${ctx.dataset.label}: ${ctx.raw?.toLocaleString('vi-VN')} tỷ` }
        }
      },
      scales: {
        x: { grid: { color: 'rgba(255,255,255,0.04)' }, ticks: { color: '#475569' } },
        y: { grid: { color: 'rgba(255,255,255,0.04)' }, ticks: { color: '#475569', callback: v => v.toLocaleString('vi-VN') } }
      }
    }
  });
}

function buildGrowthChart(ticker) {
  const ctx = document.getElementById('growthChart');
  if (!ctx) return;
  if (growthChart) growthChart.destroy();
  const base = STOCKS_DB[ticker]?.marketCap * 0.08 || 5000;
  const { growth } = genQuarterly(base, QUARTERS.length);
  const colors = growth.map(v => v >= 0 ? 'rgba(34,197,94,0.7)' : 'rgba(239,68,68,0.7)');

  growthChart = new Chart(ctx, {
    type: 'bar',
    data: {
      labels: QUARTERS,
      datasets: [{
        label: 'Tăng trưởng LNST (%)',
        data: growth, backgroundColor: colors,
        borderRadius: 3, borderSkipped: false,
      }]
    },
    options: {
      responsive: true, maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        tooltip: {
          backgroundColor: '#111318', borderColor: 'rgba(255,255,255,0.07)', borderWidth: 1,
          titleColor: '#f1f5f9', bodyColor: '#94a3b8',
          callbacks: { label: ctx => ` Tăng trưởng: ${ctx.raw?.toFixed(2)}%` }
        }
      },
      scales: {
        x: { grid: { color: 'rgba(255,255,255,0.04)' }, ticks: { color: '#475569' } },
        y: {
          grid: { color: 'rgba(255,255,255,0.04)' },
          ticks: { color: '#475569', callback: v => v + '%' }
        }
      },
      plugins2: [{
        id: 'zeroLine',
        beforeDraw(chart) {
          const { ctx, chartArea: { left, right }, scales: { y } } = chart;
          if (!y) return;
          const y0 = y.getPixelForValue(0);
          ctx.save();
          ctx.strokeStyle = 'rgba(255,255,255,0.15)';
          ctx.lineWidth = 1;
          ctx.beginPath(); ctx.moveTo(left, y0); ctx.lineTo(right, y0); ctx.stroke();
          ctx.restore();
        }
      }]
    }
  });
}

// ── Update UI ─────────────────────────────────
function updateStockHeader(ticker) {
  const s = currentStock;
  document.getElementById('stockBadge').textContent    = ticker;
  document.getElementById('stockFullname').textContent = s.name;
  document.getElementById('stockIndustry').textContent = s.industry;
  document.getElementById('stockPrice').textContent    = s.price.toLocaleString('vi-VN');

  const chgEl  = document.getElementById('stockChange');
  const absEl  = document.getElementById('stockChangeAbs');
  const sign   = s.change >= 0 ? '+' : '';
  const absVal = Math.round(Math.abs(s.change / 100 * s.price));
  chgEl.textContent  = sign + s.change.toFixed(2) + '%';
  chgEl.className    = 'stock-change ' + (s.change >= 0 ? 'up' : 'down');
  absEl.textContent  = (s.change >= 0 ? '+' : '-') + absVal.toLocaleString('vi-VN') + ' đ';

  document.title = `${ticker} – NovaTrade`;
  document.getElementById('tickerSelect').value = ticker;

  // Watchlist button
  const btn = document.getElementById('btnWatchlist');
  if (watchlistSet.has(ticker)) {
    btn.classList.add('active');
    btn.innerHTML = `<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg> Đã theo dõi`;
  } else {
    btn.classList.remove('active');
    btn.innerHTML = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg> Theo dõi`;
  }
}

function updateTechnicalKPIs() {
  const s = currentStock;
  const rsiClass = s.rsi > 70 ? 'warn' : s.rsi < 30 ? 'up' : '';
  const rsiHint  = s.rsi > 70 ? 'Quá mua ⚠' : s.rsi < 30 ? 'Quá bán ✓' : 'Bình thường';

  document.getElementById('dRSI').textContent      = s.rsi.toFixed(1);
  document.getElementById('dRSI').className        = 'dkpi-val ' + rsiClass;
  document.getElementById('dRSIHint').textContent  = rsiHint;

  const ma20Hint = s.price > s.ma20 ? 'Giá > MA20 (tích cực)' : 'Giá < MA20 (tiêu cực)';
  document.getElementById('dMA20').textContent     = (s.ma20/1000).toFixed(1) + 'k';
  document.getElementById('dMA20').className       = 'dkpi-val ' + (s.price > s.ma20 ? 'up' : 'down');
  document.getElementById('dMA20Hint').textContent = ma20Hint;

  document.getElementById('dMACD').textContent     = (s.macd >= 0 ? '+' : '') + s.macd.toFixed(3);
  document.getElementById('dMACD').className       = 'dkpi-val ' + (s.macd >= 0 ? 'up' : 'down');
  document.getElementById('dMACDHint').textContent = s.macd > s.signal ? 'MACD > Signal (mua)' : 'MACD < Signal (bán)';

  document.getElementById('dVolume').textContent    = (s.volume/1e6).toFixed(2) + 'M';
  document.getElementById('dVolumeHint').textContent = 'Cổ phiếu';

  const spikeColor = s.spike > 150 ? 'warn' : s.spike > 120 ? '' : '';
  document.getElementById('dSpike').textContent     = s.spike.toFixed(0) + '%';
  document.getElementById('dSpike').className       = 'dkpi-val ' + spikeColor;
  document.getElementById('dSpikeHint').textContent = s.spike > 150 ? 'Đột biến cao ⚠' : 'Bình thường';
  document.getElementById('volSpikeLabel').textContent = 'Vol Spike: ' + s.spike.toFixed(0) + '%';

  const sign = s.change >= 0 ? '+' : '';
  document.getElementById('dChange').textContent    = sign + s.change.toFixed(2) + '%';
  document.getElementById('dChange').className      = 'dkpi-val ' + (s.change >= 0 ? 'up' : 'down');
}

function updateFinancialKPIs() {
  const s = currentStock;
  document.getElementById('fPE').textContent  = s.pe.toFixed(1) + 'x';
  document.getElementById('fPB').textContent  = s.pb.toFixed(1) + 'x';
  document.getElementById('fPS').textContent  = s.ps.toFixed(1) + 'x';
  document.getElementById('fEPS').textContent = s.eps.toLocaleString('vi-VN');
  document.getElementById('fROE').textContent = s.roe.toFixed(1) + '%';
  document.getElementById('fROA').textContent = s.roa.toFixed(1) + '%';
  document.getElementById('fMargin').textContent    = s.margin.toFixed(1) + '%';
  document.getElementById('fMarketCap').textContent = s.marketCap.toLocaleString('vi-VN');
}

// ── Load ticker ───────────────────────────────
function loadTicker(ticker) {
  currentTicker = ticker;
  currentStock  = { ...STOCKS_DB[ticker] };

  updateStockHeader(ticker);
  updateTechnicalKPIs();
  updateFinancialKPIs();

  buildPriceChart(ticker, '1D');
  buildRSIChart(30);
  buildMACDChart(30);
  buildVolumeChart(currentStock.volume, 30);
  buildQuarterChart(ticker, 'revenue');
  buildGrowthChart(ticker);

  // Update URL
  const url = new URL(window.location);
  url.searchParams.set('ticker', ticker);
  window.history.replaceState({}, '', url);
}

// ── Tab switching ─────────────────────────────
document.querySelectorAll('.detail-tab').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.detail-tab').forEach(b => b.classList.remove('active'));
    document.querySelectorAll('.tab-panel').forEach(p => p.classList.add('hidden'));
    btn.classList.add('active');
    document.getElementById('tab-' + btn.dataset.tab).classList.remove('hidden');
    // Resize charts after tab switch
    setTimeout(() => {
      [priceChart, rsiChart, macdChart, volumeChart, quarterChart, growthChart]
        .forEach(c => c?.resize());
    }, 50);
  });
});

// Price chart range tabs
document.querySelectorAll('.chart-tab[data-range]').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.chart-tab[data-range]').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    buildPriceChart(currentTicker, btn.dataset.range);
  });
});

// Financial chart tabs
document.querySelectorAll('.chart-tab[data-fin]').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.chart-tab[data-fin]').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    buildQuarterChart(currentTicker, btn.dataset.fin);
  });
});

// Ticker select
document.getElementById('tickerSelect')?.addEventListener('change', e => {
  loadTicker(e.target.value);
});

// Watchlist button
document.getElementById('btnWatchlist')?.addEventListener('click', () => {
  if (watchlistSet.has(currentTicker)) {
    watchlistSet.delete(currentTicker);
  } else {
    watchlistSet.add(currentTicker);
  }
  updateStockHeader(currentTicker);
});

// ── Sidebar & logout (same as dashboard) ─────
document.getElementById('sidebarToggle')?.addEventListener('click', () => {
  document.getElementById('sidebar').classList.toggle('collapsed');
  document.querySelector('.main-wrap').classList.toggle('expanded');
});
document.getElementById('btnLogout')?.addEventListener('click', () => {
  localStorage.removeItem('novatrade_user');
  sessionStorage.removeItem('novatrade_user');
  window.location.href = 'login.html';
});

// ── Clock ─────────────────────────────────────
function updateClock() {
  const el = document.getElementById('topbarTime');
  if (!el) return;
  const now = new Date();
  el.textContent = now.toLocaleTimeString('vi-VN');
}

// ── User info ─────────────────────────────────
function loadUser() {
  const raw = localStorage.getItem('novatrade_user') || sessionStorage.getItem('novatrade_user');
  if (!raw) { window.location.href = 'login.html'; return; }
  const user = JSON.parse(raw);
  document.getElementById('userName').textContent = user.username || 'Người dùng';
  document.getElementById('userRole').textContent = user.role || 'user';
}

// ── Fake real-time price tick ─────────────────
function tickPrice() {
  const delta = (Math.random() - 0.49) * currentStock.price * 0.006;
  currentStock.price  = Math.max(1000, Math.round(currentStock.price + delta));
  currentStock.change = parseFloat((currentStock.change + (Math.random()-0.5)*0.08).toFixed(2));
  currentStock.rsi    = Math.min(100, Math.max(0, parseFloat((currentStock.rsi + (Math.random()-0.5)*1.2).toFixed(1))));
  currentStock.macd   = parseFloat((currentStock.macd + (Math.random()-0.5)*0.05).toFixed(3));
  currentStock.volume = Math.round(currentStock.volume * (1 + (Math.random()-0.5)*0.04));
  currentStock.spike  = Math.max(50, parseFloat((currentStock.spike + (Math.random()-0.5)*5).toFixed(0)));

  updateStockHeader(currentTicker);
  updateTechnicalKPIs();

  // Flash price
  const priceEl = document.getElementById('stockPrice');
  priceEl.style.color = delta >= 0 ? 'var(--green)' : 'var(--red)';
  setTimeout(() => { priceEl.style.color = ''; }, 600);
}

// ── Init ──────────────────────────────────────
setChartDefaults();
loadUser();
const initTicker = getTickerFromURL();
if (STOCKS_DB[initTicker]) loadTicker(initTicker);
else loadTicker('VNM');

updateClock();
setInterval(tickPrice, 4000);
setInterval(updateClock, 1000);