// NovaTrade – Landing page JS

// Animate indicator bars on load
window.addEventListener('load', () => {
  const bars = document.querySelectorAll('.ind-bar');
  bars.forEach(bar => {
    const target = bar.style.width;
    bar.style.width = '0%';
    setTimeout(() => { bar.style.width = target; }, 400);
  });
});

// Sparkline live shimmer — subtle price animation
const priceEl = document.querySelector('.price-val');
const chgEl   = document.querySelector('.price-chg');

if (priceEl) {
  let base = 82400;
  setInterval(() => {
    const delta = (Math.random() - 0.48) * 120;
    base = Math.max(80000, base + delta);
    const pct = ((base - 81388) / 81388 * 100).toFixed(2);
    priceEl.textContent = Math.round(base).toLocaleString('vi-VN');
    chgEl.textContent = (pct >= 0 ? '+' : '') + pct + '%';
    chgEl.className = 'price-chg ' + (pct >= 0 ? 'up' : 'down');
  }, 2500);
}