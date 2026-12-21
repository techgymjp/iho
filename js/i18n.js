/* =========================================================
 * 摘発カウントダウン - 文言の切り替え（15言語）
 * 文言は js/lang/<言語>.js にある。端末の言語に合わせて自動で選び、タイトル画面で切り替えられる（端末内に保存）
 * ========================================================= */
window.I18N = (() => {
  const KEY = 'tekihatsu_lang';
  // 切り替えの一覧に出す順番と、その言語での名前
  const LANGS = [
    ['ja', '日本語'], ['en', 'English'], ['es', 'Español'], ['pt', 'Português'], ['de', 'Deutsch'],
    ['fr', 'Français'], ['it', 'Italiano'], ['ko', '한국어'], ['zh-TW', '繁體中文'], ['id', 'Bahasa Indonesia'],
    ['ru', 'Русский'], ['vi', 'Tiếng Việt'], ['tr', 'Türkçe'], ['th', 'ไทย'], ['ar', 'العربية'],
  ];
  const CODES = LANGS.map(([c]) => c);
  const RTL = ['ar'];
  const DICT = window.I18N_LANGS || {};
  // 端末の言語（ja-JP, pt-BR, zh-Hant-TW, in-ID など）を、この一覧の言語に当てはめる
  function match(tag) {
    const l = String(tag || '').toLowerCase();
    if (/^zh/.test(l)) return 'zh-TW';
    if (/^(in|id)\b/.test(l)) return 'id';
    const base = l.split(/[-_]/)[0];
    return CODES.find((c) => c.toLowerCase() === base) || null;
  }
  const detect = () => {
    try { const s = localStorage.getItem(KEY); if (CODES.includes(s)) return s; } catch (e) { /* noop */ }
    const tags = (navigator.languages && navigator.languages.length) ? navigator.languages : [navigator.language];
    for (const tag of tags) { const m = match(tag); if (m) return m; }
    return 'en';
  };
  let lang = detect();
  const listeners = [];
  function t(key, vars) {
    let s = (DICT[lang] && DICT[lang][key]) ?? DICT.en[key] ?? DICT.ja[key] ?? key;
    if (vars) s = s.replace(/\{(\w+)\}/g, (m, k) => (vars[k] !== undefined ? vars[k] : m));
    return s;
  }
  // 長いタイトルは、画面の幅に収まるまで文字を小さくする
  function fitWidth(el) {
    el.style.fontSize = '';
    const parent = el.parentElement; if (!parent) return;
    const max = Math.min(parent.clientWidth || Infinity, document.documentElement.clientWidth) * 0.92;
    if (!max || !isFinite(max)) return;
    let size = parseFloat(getComputedStyle(el).fontSize);
    for (let i = 0; i < 30 && el.scrollWidth > max && size > 10; i++) { size *= 0.95; el.style.fontSize = size + 'px'; }
  }
  // data-i18n（文字）・data-i18n-html（HTML）・data-i18n-href（リンク先）を書き換える
  function apply() {
    const root = document.documentElement;
    root.lang = lang;
    root.dir = RTL.includes(lang) ? 'rtl' : 'ltr';
    document.title = t('doc.title');
    const meta = document.querySelector('meta[name="description"]'); if (meta) meta.content = t('doc.desc');
    document.querySelectorAll('[data-i18n]').forEach((el) => { el.textContent = t(el.dataset.i18n); });
    document.querySelectorAll('[data-i18n-html]').forEach((el) => { el.innerHTML = t(el.dataset.i18nHtml); });
    document.querySelectorAll('[data-i18n-href]').forEach((el) => { el.href = t(el.dataset.i18nHref); });
    document.querySelectorAll('select.lang-select').forEach((el) => { el.value = lang; });
    document.querySelectorAll('[data-fit]').forEach(fitWidth);
  }
  // 言語の一覧（<select>）を作る
  function fillSelect(el) {
    el.innerHTML = '';
    LANGS.forEach(([c, name]) => { const o = document.createElement('option'); o.value = c; o.textContent = name; o.lang = c; el.appendChild(o); });
    el.value = lang;
  }
  function setLang(l) {
    if (!CODES.includes(l)) return;
    lang = l;
    try { localStorage.setItem(KEY, l); } catch (e) { /* noop */ }
    apply();
    listeners.forEach((f) => f(l));
  }
  window.addEventListener('resize', () => document.querySelectorAll('[data-fit]').forEach(fitWidth));
  return { t, apply, setLang, fillSelect, fitWidth, LANGS, onChange: (f) => listeners.push(f), get lang() { return lang; }, get rtl() { return RTL.includes(lang); } };
})();
