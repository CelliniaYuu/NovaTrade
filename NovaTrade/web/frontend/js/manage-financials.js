/* manage-financials.js */
const TICKERS = ['VNM','VIC','VHM','TCB','SHB','FPT','HPG','MWG'];
const QUARTERS = [1,2,3,4]; const YEARS = [2024,2025];

// Generate sample data
let finReports = [];
TICKERS.forEach(t => {
  YEARS.forEach(y => {
    QUARTERS.forEach(q => {
      const rev    = Math.round(Math.random()*15000+3000);
      const profit = Math.round(rev*(0.08+Math.random()*0.2));
      const margin = parseFloat((profit/rev*100).toFixed(1));
      const growth = parseFloat(((Math.random()-0.4)*60).toFixed(1));
      finReports.push({ id: finReports.length+1, ticker:t, year:y, quarter:q, revenue:rev, profit, margin, growth });
    });
  });
});

let editFinId=null, deleteFinId=null;

function renderFinTable() {
  const tbody = document.getElementById('finTableBody');
  if (!tbody) return;
  const tickerFilter = document.getElementById('filterFinTicker')?.value||'';
  const yearFilter   = document.getElementById('filterFinYear')?.value||'';
  let list = finReports.filter(r =>
    (tickerFilter===''||r.ticker===tickerFilter) &&
    (yearFilter===''||r.year===+yearFilter)
  );
  tbody.innerHTML = list.map(r => `
    <tr>
      <td class="td-accent">${r.ticker}</td>
      <td class="td-mono">${r.year}</td>
      <td class="td-mono">Q${r.quarter}</td>
      <td class="td-mono">${r.revenue.toLocaleString('vi-VN')}</td>
      <td class="td-mono">${r.profit.toLocaleString('vi-VN')}</td>
      <td class="td-mono">${r.margin}%</td>
      <td class="${r.growth>=0?'td-up':'td-down'}">${r.growth>=0?'+':''}${r.growth}%</td>
      <td><div class="td-actions">
        <button class="btn-icon edit" onclick="editFin(${r.id})" title="Sửa">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
        </button>
        <button class="btn-icon danger" onclick="confirmDeleteFin(${r.id})" title="Xóa">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6M14 11v6"/><path d="M9 6V4h6v2"/></svg>
        </button>
      </div></td>
    </tr>`).join('');
}

function editFin(id) {
  const r = finReports.find(x=>x.id===id); if(!r) return;
  editFinId = id;
  document.getElementById('finModalTitle').textContent = `Sửa báo cáo ${r.ticker} Q${r.quarter}/${r.year}`;
  document.getElementById('fFinTicker').value  = r.ticker;
  document.getElementById('fFinYear').value    = r.year;
  document.getElementById('fFinQuarter').value = r.quarter;
  document.getElementById('fFinRevenue').value = r.revenue;
  document.getElementById('fFinProfit').value  = r.profit;
  openModal('finModal');
}

function confirmDeleteFin(id) {
  const r = finReports.find(x=>x.id===id); if(!r) return;
  deleteFinId = id;
  document.getElementById('deleteFinTarget').textContent = `${r.ticker} Q${r.quarter}/${r.year}`;
  openModal('deleteFinModal');
}

document.getElementById('btnAddFin')?.addEventListener('click',()=>{
  editFinId = null;
  document.getElementById('finModalTitle').textContent = 'Thêm báo cáo tài chính';
  ['fFinRevenue','fFinProfit','fFinAssets','fFinEquity','fFinShares'].forEach(id=>{ const el=document.getElementById(id); if(el) el.value=''; });
  openModal('finModal');
});

document.getElementById('saveFinModal')?.addEventListener('click',()=>{
  const rev    = +document.getElementById('fFinRevenue').value;
  const profit = +document.getElementById('fFinProfit').value;
  if (!rev||!profit) { showToast('Vui lòng nhập doanh thu và lợi nhuận!','error'); return; }
  const ticker  = document.getElementById('fFinTicker').value;
  const year    = +document.getElementById('fFinYear').value;
  const quarter = +document.getElementById('fFinQuarter').value;
  const margin  = parseFloat((profit/rev*100).toFixed(1));

  if (editFinId) {
    const idx = finReports.findIndex(r=>r.id===editFinId);
    if (idx>=0) Object.assign(finReports[idx], {ticker,year,quarter,revenue:rev,profit,margin});
    showToast('Đã cập nhật báo cáo tài chính');
  } else {
    finReports.push({ id:finReports.length+1, ticker, year, quarter, revenue:rev, profit, margin, growth:0 });
    showToast('Đã thêm báo cáo tài chính');
  }
  closeModal('finModal'); renderFinTable();
});

document.getElementById('confirmDeleteFin')?.addEventListener('click',()=>{
  finReports = finReports.filter(r=>r.id!==deleteFinId);
  showToast('Đã xóa báo cáo tài chính');
  closeModal('deleteFinModal'); renderFinTable();
});

['closeFinModal','cancelFinModal'].forEach(id=>document.getElementById(id)?.addEventListener('click',()=>closeModal('finModal')));
['closeDeleteFin','cancelDeleteFin'].forEach(id=>document.getElementById(id)?.addEventListener('click',()=>closeModal('deleteFinModal')));
['filterFinTicker','filterFinYear'].forEach(id=>document.getElementById(id)?.addEventListener('change',renderFinTable));

renderFinTable();