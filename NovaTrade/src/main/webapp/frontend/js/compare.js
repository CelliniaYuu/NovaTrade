/* ============================================
   NovaTrade – Compare JS
   ============================================ */

const STOCKS_DB = {
  VNM: { name:'Vinamilk',            industry:'Thực phẩm',    price:82400,  change:1.24,  volume:3200000, rsi:62.4, ma20:81200,  macd:0.82,  spike:124, pe:18.5, pb:4.2, ps:2.8, eps:4454, roe:28.5, roa:18.2, margin:22.4, marketCap:165000 },
  VIC: { name:'Vingroup',            industry:'BĐS',          price:48500,  change:-0.66, volume:5800000, rsi:44.1, ma20:49100,  macd:-0.31, spike:98,  pe:22.1, pb:3.1, ps:1.9, eps:2195, roe:14.2, roa:6.8,  margin:12.1, marketCap:320000 },
  VHM: { name:'Vinhomes',            industry:'BĐS',          price:42000,  change:0.74,  volume:4100000, rsi:55.8, ma20:41500,  macd:0.44,  spike:110, pe:12.4, pb:2.8, ps:2.1, eps:3387, roe:22.5, roa:10.4, margin:18.6, marketCap:280000 },
  TCB: { name:'Techcombank',         industry:'Ngân hàng',    price:38200,  change:-0.33, volume:6200000, rsi:38.2, ma20:38800,  macd:-0.18, spike:87,  pe:8.2,  pb:1.6, ps:0.98,eps:4659, roe:19.8, roa:3.1,  margin:38.2, marketCap:175000 },
  SHB: { name:'SHB',                 industry:'Ngân hàng',    price:15000,  change:-0.20, volume:8500000, rsi:29.5, ma20:15300,  macd:-0.08, spike:145, pe:5.7,  pb:1.0, ps:0.98,eps:2614, roe:18.6, roa:1.8,  margin:18.6, marketCap:65000  },
  FPT: { name:'FPT Corp',            industry:'Công nghệ',    price:125000, change:2.10,  volume:2900000, rsi:71.3, ma20:122000, macd:1.24,  spike:187, pe:24.8, pb:6.1, ps:3.2, eps:5040, roe:24.6, roa:14.5, margin:14.2, marketCap:145000 },
  HPG: { name:'Hòa Phát',            industry:'Thép',         price:28500,  change:0.88,  volume:7100000, rsi:58.6, ma20:28100,  macd:0.35,  spike:103, pe:9.5,  pb:1.8, ps:0.75,eps:3000, roe:19.2, roa:9.8,  margin:8.5,  marketCap:195000 },
  MWG: { name:'Thế Giới Di Động',    industry:'Bán lẻ',       price:65000,  change:1.55,  volume:1800000, rsi:66.2, ma20:63800,  macd:0.91,  spike:132, pe:14.2, pb:3.5, ps:0.42,eps:4577, roe:25.4, roa:8.2,  margin:4.1,  marketCap:55000  },
};

// Màu cho từng slot
const SLOT_COLORS = ['#7c3aed','#22c55e','#f97316','#38bdf8'];
const ALL_TICKERS = Object.keys(STOCKS_DB);
const MAX_SLOTS   = 4;

let selected = ['VNM','FPT'];   // mặc định 2 mã
let priceChart = null, volumeChart = null, rsiChart = null;
let currentRange = '1D';

// ── Helpers ───────────────────────────────────
function genPricePct(points) {
  const data = []; let p = 0;
  for (let i = 0; i < points; i++) {
    p += (Math.random() - 0.485) * 1.2;
    data.push(parseFloat(p.toFixed(3)));
  }
  return data;
}
function genVol(base, points) {
  return Array.from({length: points}, () =>
    Math.round(base * (0.5 + Math.random() * 1.0)));
}
function genRSI(start, points) {
  const data = []; let r = start;
  for (let i = 0; i < points; i++) {
    r = Math.min(100, Math.max(0, r + (Math.random()-0.5)*7));
    data.push(parseFloat(r.toFixed(1)));
  }
  return data;
}
function getPoints(range) {
  return range === '1D' ? 24 : range === '1W' ? 7 : 30;
}

// ── Render selector slots ─────────────────────
function renderSlots() {
  const row = document.getElementById('selectorRow');
  row.innerHTML = '';

  selected.forEach((ticker, i) => {
    const slot = document.createElement('div');
    slot.className = 'cmp-slot filled';
    slot.innerHTML = `
      <div class="cmp-slot-color" style="background:${SLOT_COLORS[i]}"></div>
      <select data-idx="${i}">
        ${ALL_TICKERS.map(t =>
          `<option value="${t}" ${t===ticker?'selected':''}>${t} – ${STOCKS_DB[t].name}</option>`
        ).join('')}
      </select>
      <button class="cmp-slot-remove" data-idx="${i}" title="Xóa">✕</button>
    `;
    row.appendChild(slot);
  });

  // Add slot button
  if (selected.length < MAX_SLOTS) {
    const add = document.createElement('div');
    add.className = 'cmp-slot';
    add.style.cursor = 'pointer';
    add.innerHTML = `
      <div class="cmp-slot-color" style="background:${SLOT_COLORS[selected.length]};opacity:0.4"></div>
      <span style="font-size:0.8rem;color:var(--text-3);font-family:var(--font-mono)">+ Thêm mã</span>
    `;
    add.addEventListener('click', () => {
      const available = ALL_TICKERS.find(t => !selected.includes(t));
      if (available) { selected.push(available); refresh(); }
    });
    row.appendChild(add);
  }

  // Events
  row.querySelectorAll('select').forEach(sel => {
    sel.addEventListener('change', e => {
      const idx = +e.target.dataset.idx;
      const val = e.target.value;
      if (selected.includes(val) && selected[idx] !== val) return; // dup guard
      selected[idx] = val;
      refresh();
    });
  });
  row.querySelectorAll('.cmp-slot-remove').forEach(btn => {
    btn.addEventListener('click', e => {
      const idx = +e.target.dataset.idx;
      selected.splice(idx, 1);
      refresh();
    });
  });
}

// ── Render badges ─────────────────────────────
function renderBadges() {
  const wrap = document.getElementById('cmpBadges');
  wrap.innerHTML = selected.map((t, i) => {
    const s = STOCKS_DB[t];
    const sign = s.change >= 0 ? '+' : '';
    return `
    <div class="cmp-badge" style="background:${SLOT_COLORS[i]}18;border-color:${SLOT_COLORS[i]}44;color:${SLOT_COLORS[i]}">
      <span style="font-weight:800">${t}</span>
      <span style="opacity:0.7;font-size:0.68rem">${sign}${s.change.toFixed(2)}%</span>
    </div>`;
  }).join('');
}

// ── Build charts ──────────────────────────────
function buildPriceCompare(range) {
  const ctx = document.getElementById('priceCompareChart');
  if (!ctx) return;
  if (priceChart) priceChart.destroy();
  const pts = getPoints(range);
  const labels = Array.from({length:pts}, (_,i) =>
    range === '1D' ? i+':00' : range === '1W' ? ['T2','T3','T4','T5','T6','T7','CN'][i%7] : 'Ng'+(i+1)
  );
  const datasets = selected.map((ticker, i) => ({
    label: ticker,
    data: genPricePct(pts),
    borderColor: SLOT_COLORS[i],
    backgroundColor: SLOT_COLORS[i] + '12',
    borderWidth: 2, pointRadius: 0, tension: 0.4, fill: false,
  }));

  priceChart = new Chart(ctx, {
    type: 'line',
    data: { labels, datasets },
    options: {
      responsive: true, maintainAspectRatio: false,
      interaction: { mode:'index', intersect:false },
      plugins: {
        legend: { position:'top', labels:{ boxWidth:10, color:'#94a3b8' }},
        tooltip: {
          backgroundColor:'#111318', borderColor:'rgba(255,255,255,0.07)',
          borderWidth:1, titleColor:'#f1f5f9', bodyColor:'#94a3b8',
          callbacks: { label: c => ` ${c.dataset.label}: ${c.raw>=0?'+':''}${c.raw?.toFixed(2)}%` }
        }
      },
      scales: {
        x: { grid:{color:'rgba(255,255,255,0.04)'}, ticks:{color:'#475569', maxTicksLimit:8} },
        y: {
          grid:{color:'rgba(255,255,255,0.04)'},
          ticks:{color:'#475569', callback: v => (v>=0?'+':'')+v.toFixed(1)+'%' }
        }
      }
    },
    plugins:[{
      id:'zeroLine',
      beforeDraw(chart) {
        const {ctx,chartArea:{left,right},scales:{y}} = chart;
        if (!y) return;
        const y0 = y.getPixelForValue(0);
        ctx.save();
        ctx.strokeStyle = 'rgba(255,255,255,0.12)';
        ctx.lineWidth = 1; ctx.setLineDash([4,3]);
        ctx.beginPath(); ctx.moveTo(left,y0); ctx.lineTo(right,y0); ctx.stroke();
        ctx.restore();
      }
    }]
  });
}

function buildVolumeCompare() {
  const ctx = document.getElementById('volumeCompareChart');
  if (!ctx) return;
  if (volumeChart) volumeChart.destroy();
  const pts = getPoints(currentRange);
  const labels = Array.from({length:pts}, (_,i) => i+1);
  const datasets = selected.map((ticker, i) => ({
    label: ticker,
    data: genVol(STOCKS_DB[ticker].volume, pts),
    borderColor: SLOT_COLORS[i],
    backgroundColor: SLOT_COLORS[i]+'30',
    borderWidth: 1.5, pointRadius: 0, tension: 0.4, fill: true,
  }));

  volumeChart = new Chart(ctx, {
    type: 'line',
    data: { labels, datasets },
    options: {
      responsive: true, maintainAspectRatio: false,
      interaction: { mode:'index', intersect:false },
      plugins: {
        legend: { position:'top', labels:{boxWidth:10,color:'#94a3b8'}},
        tooltip: {
          backgroundColor:'#111318', borderColor:'rgba(255,255,255,0.07)',
          borderWidth:1, titleColor:'#f1f5f9', bodyColor:'#94a3b8',
          callbacks: { label: c => ` ${c.dataset.label}: ${(c.raw/1e6).toFixed(2)}M` }
        }
      },
      scales: {
        x: { display:false },
        y: { grid:{color:'rgba(255,255,255,0.04)'}, ticks:{color:'#475569', callback:v=>(v/1e6).toFixed(1)+'M'} }
      }
    }
  });
}

function buildRSICompare() {
  const ctx = document.getElementById('rsiCompareChart');
  if (!ctx) return;
  if (rsiChart) rsiChart.destroy();
  const pts = 30;
  const labels = Array.from({length:pts},(_,i)=>i+1);
  const datasets = selected.map((ticker,i) => ({
    label: ticker,
    data: genRSI(STOCKS_DB[ticker].rsi, pts),
    borderColor: SLOT_COLORS[i],
    backgroundColor: 'transparent',
    borderWidth: 2, pointRadius: 0, tension: 0.4,
  }));

  rsiChart = new Chart(ctx, {
    type: 'line',
    data: { labels, datasets },
    options: {
      responsive: true, maintainAspectRatio: false,
      interaction: { mode:'index', intersect:false },
      plugins: {
        legend: { position:'top', labels:{boxWidth:10,color:'#94a3b8'}},
        tooltip: {
          backgroundColor:'#111318', borderColor:'rgba(255,255,255,0.07)',
          borderWidth:1, titleColor:'#f1f5f9', bodyColor:'#94a3b8',
        }
      },
      scales: {
        x: { display:false },
        y: {
          min:0, max:100,
          grid:{color:'rgba(255,255,255,0.04)'},
          ticks:{color:'#475569', stepSize:20}
        }
      }
    },
    plugins:[{
      id:'rsiZones',
      beforeDraw(chart) {
        const {ctx,chartArea:{left,right,top,bottom},scales:{y}} = chart;
        if (!y) return;
        const y70 = y.getPixelForValue(70);
        const y30 = y.getPixelForValue(30);
        ctx.save();
        ctx.fillStyle = 'rgba(239,68,68,0.05)';
        ctx.fillRect(left,top,right-left,y70-top);
        ctx.fillStyle = 'rgba(34,197,94,0.05)';
        ctx.fillRect(left,y30,right-left,bottom-y30);
        ctx.strokeStyle='rgba(239,68,68,0.25)'; ctx.lineWidth=1; ctx.setLineDash([4,3]);
        ctx.beginPath(); ctx.moveTo(left,y70); ctx.lineTo(right,y70); ctx.stroke();
        ctx.strokeStyle='rgba(34,197,94,0.25)';
        ctx.beginPath(); ctx.moveTo(left,y30); ctx.lineTo(right,y30); ctx.stroke();
        ctx.restore();
      }
    }]
  });
}

// ── Comparison tables ─────────────────────────
function getBest(key, higher = true) {
  const vals = selected.map(t => STOCKS_DB[t][key]);
  return higher ? Math.max(...vals) : Math.min(...vals);
}
function getWorst(key, higher = true) {
  const vals = selected.map(t => STOCKS_DB[t][key]);
  return higher ? Math.min(...vals) : Math.max(...vals);
}

function buildTechnicalTable() {
  const head = document.getElementById('cmpTableHead');
  const body = document.getElementById('cmpTableBody');
  if (!head || !body) return;

  head.innerHTML = `<tr>
    <th>Chỉ số</th>
    ${selected.map((t,i) =>
      `<th class="ticker-col" style="color:${SLOT_COLORS[i]}">${t}</th>`
    ).join('')}
  </tr>`;

  const rows = [
    { label:'Giá (đ)',      key:'price',  fmt: v=>v.toLocaleString('vi-VN'), higher:true, mono:true },
    { label:'Thay đổi %',  key:'change', fmt: v=>(v>=0?'+':'')+v.toFixed(2)+'%', higher:true, updown:true },
    { label:'Volume',      key:'volume', fmt: v=>(v/1e6).toFixed(2)+'M', higher:true },
    { label:'RSI (14)',    key:'rsi',    fmt: v=>v.toFixed(1), higher:false, rsi:true },
    { label:'MA20',        key:'ma20',   fmt: v=>(v/1000).toFixed(1)+'k', higher:true, mono:true },
    { label:'MACD',        key:'macd',   fmt: v=>(v>=0?'+':'')+v.toFixed(3), higher:true, updown:true },
    { label:'Vol Spike %', key:'spike',  fmt: v=>v.toFixed(0)+'%', higher:false },
  ];

  body.innerHTML = rows.map(row => {
    const best  = getBest(row.key, row.higher);
    const worst = getWorst(row.key, row.higher);
    const cells = selected.map(t => {
      const v = STOCKS_DB[t][row.key];
      let cls = 'val-mono';
      if (v === best)  cls += ' val-best';
      else if (v === worst) cls += ' val-worst';
      if (row.updown)  cls = v >= 0 ? 'val-up val-mono' : 'val-down val-mono';
      if (row.rsi)     cls = v > 70 ? 'val-warn val-mono' : v < 30 ? 'val-up val-mono' : 'val-mono';
      return `<td class="${cls}">${row.fmt(v)}</td>`;
    }).join('');
    return `<tr><td>${row.label}</td>${cells}</tr>`;
  }).join('');
}

function buildFinancialTable() {
  const head = document.getElementById('cmpFinHead');
  const body = document.getElementById('cmpFinBody');
  if (!head || !body) return;

  head.innerHTML = `<tr>
    <th>Chỉ số</th>
    ${selected.map((t,i) =>
      `<th class="ticker-col" style="color:${SLOT_COLORS[i]}">${t}</th>`
    ).join('')}
  </tr>`;

  const rows = [
    { label:'P/E',        key:'pe',        fmt: v=>v.toFixed(1)+'x', higher:false },
    { label:'P/B',        key:'pb',        fmt: v=>v.toFixed(1)+'x', higher:false },
    { label:'P/S',        key:'ps',        fmt: v=>v.toFixed(2)+'x', higher:false },
    { label:'EPS (đ)',    key:'eps',       fmt: v=>v.toLocaleString('vi-VN'), higher:true },
    { label:'ROE (%)',    key:'roe',       fmt: v=>v.toFixed(1)+'%', higher:true },
    { label:'ROA (%)',    key:'roa',       fmt: v=>v.toFixed(1)+'%', higher:true },
    { label:'Biên LN %', key:'margin',    fmt: v=>v.toFixed(1)+'%', higher:true },
    { label:'Vốn hóa',   key:'marketCap', fmt: v=>v.toLocaleString('vi-VN')+' tỷ', higher:true },
  ];

  body.innerHTML = rows.map(row => {
    const best  = getBest(row.key, row.higher);
    const worst = getWorst(row.key, row.higher);
    const cells = selected.map(t => {
      const v = STOCKS_DB[t][row.key];
      let cls = 'val-mono';
      if (v === best)  cls += ' val-best';
      else if (v === worst) cls += ' val-worst';
      return `<td class="${cls}">${row.fmt(v)}</td>`;
    }).join('');
    return `<tr><td>${row.label}</td>${cells}</tr>`;
  }).join('');
}

// ── Main refresh ──────────────────────────────
function refresh() {
  renderSlots();
  renderBadges();
  buildPriceCompare(currentRange);
  buildVolumeCompare();
  buildRSICompare();
  buildTechnicalTable();
  buildFinancialTable();
}

// ── Chart range tabs ──────────────────────────
document.querySelectorAll('.chart-tab[data-range]').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.chart-tab[data-range]').forEach(b=>b.classList.remove('active'));
    btn.classList.add('active');
    currentRange = btn.dataset.range;
    buildPriceCompare(currentRange);
    buildVolumeCompare();
  });
});

// ── Compare tab switching ─────────────────────
document.querySelectorAll('.cmp-tab').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.cmp-tab').forEach(b=>b.classList.remove('active'));
    document.querySelectorAll('[id^="ctab-"]').forEach(p=>p.classList.add('hidden'));
    btn.classList.add('active');
    document.getElementById('ctab-'+btn.dataset.ctab).classList.remove('hidden');
  });
});

// ── Sidebar & auth ────────────────────────────
document.getElementById('sidebarToggle')?.addEventListener('click', () => {
  document.getElementById('sidebar').classList.toggle('collapsed');
  document.querySelector('.main-wrap').classList.toggle('expanded');
});
document.getElementById('btnLogout')?.addEventListener('click', () => {
  localStorage.removeItem('novatrade_user');
  sessionStorage.removeItem('novatrade_user');
  window.location.href = 'login.html';
});

function loadUser() {
  const raw = localStorage.getItem('novatrade_user') || sessionStorage.getItem('novatrade_user');
  if (!raw) { window.location.href = 'login.html'; return; }
  const user = JSON.parse(raw);
  document.getElementById('userName').textContent = user.username || 'Người dùng';
  document.getElementById('userRole').textContent = user.role || 'user';
}

function updateClock() {
  const el = document.getElementById('topbarTime');
  if (el) el.textContent = new Date().toLocaleTimeString('vi-VN');
}

// ── Init ──────────────────────────────────────
Chart.defaults.color = '#475569';
Chart.defaults.font.family = "'Space Mono', monospace";
Chart.defaults.font.size   = 10;

loadUser();
refresh();
updateClock();
setInterval(updateClock, 1000);