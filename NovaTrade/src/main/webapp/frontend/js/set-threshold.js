/* set-threshold.js */
const DEFAULTS = {
  RSIPeriod:14, RSIOverbought:70, RSIOversold:30, EMA12:12,
  VolPeriod:10, VolSpike:150,    EMA26:26,        Signal:9,
  MA1:20,       MA2:50,          UpdateFreq:5,     DisplayDays:30,
};

// Load saved or defaults
const saved = JSON.parse(localStorage.getItem('novatrade_thresholds') || '{}');
const current = { ...DEFAULTS, ...saved };

// Bind each slider
const sliders = [
  { slider:'sliderRSIPeriod',    val:'valRSIPeriod',    key:'RSIPeriod',    suffix:'' },
  { slider:'sliderRSIOverbought',val:'valRSIOverbought',key:'RSIOverbought',suffix:'' },
  { slider:'sliderRSIOversold',  val:'valRSIOversold',  key:'RSIOversold',  suffix:'' },
  { slider:'sliderEMA12',        val:'valEMA12',        key:'EMA12',        suffix:'' },
  { slider:'sliderVolPeriod',    val:'valVolPeriod',    key:'VolPeriod',    suffix:'' },
  { slider:'sliderVolSpike',     val:'valVolSpike',     key:'VolSpike',     suffix:'' },
  { slider:'sliderEMA26',        val:'valEMA26',        key:'EMA26',        suffix:'' },
  { slider:'sliderSignal',       val:'valSignal',       key:'Signal',       suffix:'' },
  { slider:'sliderMA1',          val:'valMA1',          key:'MA1',          suffix:'' },
  { slider:'sliderMA2',          val:'valMA2',          key:'MA2',          suffix:'' },
  { slider:'sliderUpdateFreq',   val:'valUpdateFreq',   key:'UpdateFreq',   suffix:'' },
  { slider:'sliderDisplayDays',  val:'valDisplayDays',  key:'DisplayDays',  suffix:'' },
];

sliders.forEach(({ slider, val, key }) => {
  const sliderEl = document.getElementById(slider);
  const valEl    = document.getElementById(val);
  if (!sliderEl || !valEl) return;

  sliderEl.value     = current[key];
  valEl.textContent  = current[key];

  // Update fill color
  function updateSlider() {
    const pct = ((sliderEl.value - sliderEl.min) / (sliderEl.max - sliderEl.min)) * 100;
    sliderEl.style.background = `linear-gradient(to right, var(--accent) ${pct}%, rgba(255,255,255,0.08) ${pct}%)`;
    current[key]      = +sliderEl.value;
    valEl.textContent = sliderEl.value;
  }
  updateSlider();
  sliderEl.addEventListener('input', updateSlider);
});

// Save all
document.getElementById('btnSaveAll')?.addEventListener('click', () => {
  localStorage.setItem('novatrade_thresholds', JSON.stringify(current));
  showToast('Đã lưu tất cả ngưỡng chỉ số!');
});

// Reset defaults
document.getElementById('btnReset')?.addEventListener('click', () => {
  Object.assign(current, DEFAULTS);
  sliders.forEach(({ slider, val, key }) => {
    const sliderEl = document.getElementById(slider);
    const valEl    = document.getElementById(val);
    if (sliderEl) {
      sliderEl.value = DEFAULTS[key];
      sliderEl.dispatchEvent(new Event('input'));
    }
    if (valEl) valEl.textContent = DEFAULTS[key];
  });
  localStorage.removeItem('novatrade_thresholds');
  showToast('Đã đặt lại về mặc định');
});