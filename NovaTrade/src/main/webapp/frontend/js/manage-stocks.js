/* manage-stocks.js */
let stocks = [
  { ticker:'VNM', name:'Công ty CP Sữa Việt Nam',          exchange:'HSX', industry:'Thực phẩm',    marketCap:165000, price:82400,  change:1.24  },
  { ticker:'VIC', name:'Tập đoàn Vingroup',                exchange:'HSX', industry:'Bất động sản', marketCap:320000, price:48500,  change:-0.66 },
  { ticker:'VHM', name:'Công ty CP Vinhomes',              exchange:'HSX', industry:'Bất động sản', marketCap:280000, price:42000,  change:0.74  },
  { ticker:'TCB', name:'Ngân hàng Techcombank',            exchange:'HSX', industry:'Ngân hàng',    marketCap:175000, price:38200,  change:-0.33 },
  { ticker:'SHB', name:'Ngân hàng TMCP Sài Gòn – Hà Nội', exchange:'HSX', industry:'Ngân hàng',    marketCap:65000,  price:15000,  change:-0.20 },
  { ticker:'FPT', name:'Công ty CP FPT',                   exchange:'HSX', industry:'Công nghệ',    marketCap:145000, price:125000, change:2.10  },
  { ticker:'HPG', name:'Tập đoàn Hòa Phát',               exchange:'HSX', industry:'Thép',         marketCap:195000, price:28500,  change:0.88  },
  { ticker:'MWG', name:'Công ty CP Thế Giới Di Động',      exchange:'HSX', industry:'Bán lẻ',       marketCap:55000,  price:65000,  change:1.55  },
];
let editTicker = null, deleteTicker = null;

function renderStocksTable(filter='') {
  const tbody = document.getElementById('stockTableBody');
  if (!tbody) return;
  const list = stocks.filter(s =>
    s.ticker.toLowerCase().includes(filter.toLowerCase()) ||
    s.name.toLowerCase().includes(filter.toLowerCase())
  );
  tbody.innerHTML = list.map(s => {
    const sign = s.change >= 0 ? '+' : '';
    return `<tr>
      <td class="td-accent">${s.ticker}</td>
      <td style="color:var(--text-1)">${s.name}</td>
      <td><span class="status-badge active">${s.exchange}</span></td>
      <td style="color:var(--text-2)">${s.industry}</td>
      <td class="td-mono">${s.marketCap.toLocaleString('vi-VN')}</td>
      <td class="td-mono">${s.price.toLocaleString('vi-VN')}</td>
      <td class="${s.change>=0?'td-up':'td-down'}">${sign}${s.change.toFixed(2)}%</td>
      <td><div class="td-actions">
        <button class="btn-icon edit" onclick="editStock('${s.ticker}')" title="Sửa">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
        </button>
        <button class="btn-icon danger" onclick="confirmDeleteStock('${s.ticker}')" title="Xóa">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6M14 11v6"/><path d="M9 6V4h6v2"/></svg>
        </button>
        <a class="btn-icon" href="../stock-detail.html?ticker=${s.ticker}" title="Xem chi tiết" style="display:grid;place-items:center;text-decoration:none;color:var(--text-3)">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>
        </a>
      </div></td>
    </tr>`;
  }).join('');
}

function editStock(ticker) {
  const s = stocks.find(x => x.ticker === ticker);
  if (!s) return;
  editTicker = ticker;
  document.getElementById('stockModalTitle').textContent = 'Sửa mã ' + ticker;
  document.getElementById('fTicker').value    = s.ticker;
  document.getElementById('fTicker').readOnly = true;
  document.getElementById('fName').value      = s.name;
  document.getElementById('fExchange').value  = s.exchange;
  document.getElementById('fIndustry').value  = s.industry;
  document.getElementById('fMarketCap').value = s.marketCap;
  openModal('stockModal');
}

function confirmDeleteStock(ticker) {
  deleteTicker = ticker;
  document.getElementById('deleteTarget').textContent = ticker;
  openModal('deleteModal');
}

document.getElementById('btnAddStock')?.addEventListener('click', () => {
  editTicker = null;
  document.getElementById('stockModalTitle').textContent = 'Thêm mã mới';
  document.getElementById('fTicker').value = '';
  document.getElementById('fTicker').readOnly = false;
  document.getElementById('fName').value = '';
  document.getElementById('fMarketCap').value = '';
  openModal('stockModal');
});

document.getElementById('saveStockModal')?.addEventListener('click', () => {
  const ticker = document.getElementById('fTicker').value.trim().toUpperCase();
  const name   = document.getElementById('fName').value.trim();
  if (!ticker || !name) { showToast('Vui lòng nhập đầy đủ thông tin!', 'error'); return; }

  if (editTicker) {
    const idx = stocks.findIndex(s => s.ticker === editTicker);
    if (idx >= 0) {
      stocks[idx] = { ...stocks[idx], name,
        exchange: document.getElementById('fExchange').value,
        industry: document.getElementById('fIndustry').value,
        marketCap: +document.getElementById('fMarketCap').value || stocks[idx].marketCap
      };
    }
    showToast(`Đã cập nhật mã ${editTicker}`);
  } else {
    if (stocks.find(s => s.ticker === ticker)) { showToast('Mã đã tồn tại!', 'error'); return; }
    stocks.push({ ticker, name,
      exchange: document.getElementById('fExchange').value,
      industry: document.getElementById('fIndustry').value,
      marketCap: +document.getElementById('fMarketCap').value || 0,
      price: 0, change: 0
    });
    showToast(`Đã thêm mã ${ticker}`);
  }
  closeModal('stockModal');
  renderStocksTable(document.getElementById('searchStock')?.value || '');
});

document.getElementById('confirmDelete')?.addEventListener('click', () => {
  stocks = stocks.filter(s => s.ticker !== deleteTicker);
  showToast(`Đã xóa mã ${deleteTicker}`);
  closeModal('deleteModal');
  renderStocksTable();
});

['closeStockModal','cancelStockModal'].forEach(id => document.getElementById(id)?.addEventListener('click', () => closeModal('stockModal')));
['closeDeleteModal','cancelDelete'].forEach(id => document.getElementById(id)?.addEventListener('click', () => closeModal('deleteModal')));

document.getElementById('searchStock')?.addEventListener('input', e => renderStocksTable(e.target.value));

renderStocksTable();