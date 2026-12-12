// MarvelVault — app.js (new UI). Data comes from data.js (Google Sheet). Download buttons keep the original markup.
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const store = { get(k, d) { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} } };
const S = { saved: store.get('mv_watchlist', []), page: 'home', filter: 'all', hero: 0, order: [], pool: [], tok: 0, modalKey: null, col: null, done: {} };
const M = () => window.META || {};
const titleOf = k => String(k).replace(/\s*\(\d{4}\)\s*$/, '');
const typeLabel = t => /animated/i.test(t) ? 'Animated' : /special/i.test(t) ? 'Special' : t === 'Series' ? 'Series' : 'Movie';
const IC = {
  home: '<path d="m3.5 10.7 8.5-7 8.5 7"/><path d="M5.5 9.5v10h13v-10"/><path d="M9.5 19.5v-6h5v6"/>',
  phases: '<rect x="3" y="4.5" width="18" height="15" rx="2"/><path d="M3 8h18M3 16h18"/><path d="M7 4.5v3.5M12 4.5v3.5M17 4.5v3.5"/><path d="M7 16v3.5M12 16v3.5M17 16v3.5"/><path d="M8.5 10.5h7"/>',
  search: '<circle cx="10.8" cy="10.8" r="6.8"/><path d="m16 16 4.5 4.5"/>',
  collections: '<rect x="4" y="4" width="12" height="15" rx="2"/><path d="M8 8h4M8 12h4"/><path d="M8 2.5h10a2 2 0 0 1 2 2v13"/>',
  report: '<path d="M6 21V3"/><path d="M6 4h12l-2.5 4L18 12H6"/>',
  heart: '<path d="M20.2 8.8c0 4.1-8.2 10-8.2 10s-8.2-5.9-8.2-10A4.3 4.3 0 0 1 12 6.1a4.3 4.3 0 0 1 8.2 2.7Z"/>'
};
const ic = n => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${IC[n]}</svg>`;
const PAGES = ['home', 'phases', 'browse', 'collections', 'report', 'watchlist'];
const tgSVG = n => `<svg width="${n}" height="${n}" viewBox="0 0 24 24" fill="currentColor"><path d="M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0zm4.962 7.224c.1 0 .321.023.465.14a.5.5 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z"/></svg>`;
const spkSVG = '<svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>';
function toast(m) { const t = $('#toast'); t.textContent = m; t.classList.add('show'); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('show'), 2000); }
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const hashOf = k => (window.HASHES && window.HASHES.k2h[k]) || '';

/* backdrop if the file exists, otherwise the poster (blurred) — never a broken image */
function loadBackdrop(key, cb) {
  const bd = window.backdropPath(key), p = new Image();
  p.onload = () => cb(bd, true); p.onerror = () => cb(window.posterPath(key), false); p.src = bd;
}

/* ---------- cards + rows ---------- */
function card(key) {
  const m = M()[key] || {}, name = titleOf(key), on = S.saved.includes(key);
  return `<article class="card" data-k="${esc(key)}"><div class="poster"><div class="fallback">${esc(name)}</div>
    <img src="${esc(window.posterPath(key))}" alt="${esc(name)}" width="300" height="450" loading="lazy" decoding="async" onload="this.classList.add('ld')" onerror="this.parentNode.classList.add('noimg');this.remove()">
    <span class="pill">${esc(typeLabel(m.type))}</span><button class="heart ${on ? 'saved' : ''}" aria-label="Save to watchlist">${ic('heart')}</button><strong>${esc(name)}</strong></div>
    <div class="info"><span>${esc(m.year || '')}${m.phase ? ' · ' + esc(m.phase) : ''}</span><span class="gold">${m.rating ? '★ ' + esc(m.rating) : ''}</span></div></article>`;
}
function secRow(s) {
  const act = s.page === 'Phases' ? 'data-go="phases"' : s.auto ? 'data-go="browse"' : `data-col="${esc(s.id)}"`;
  return `<section class="section" style="--c:${esc(s.color)}"><div class="section-head"><div><h2>${esc(s.label)}</h2><p class="sub">${s.titles.length} titles · release order</p></div><button class="view" ${act}>VIEW ALL →</button></div><div class="row">${s.titles.map(card).join('')}</div></section>`;
}
const sections = () => window.SECTIONS || [];
const collections = () => sections().filter(s => s.titles.length && !s.auto && s.page !== 'Phases');
function refreshSaved() {
  $$('.card').forEach(c => { const on = S.saved.includes(c.dataset.k), h = $('.heart', c); h.classList.toggle('saved', on); });
  const n = $('#wlcount'); n.textContent = S.saved.length; n.classList.toggle('on', S.saved.length > 0);
  const b = $('#herosave'); if (b) { const v = S.saved.includes(b.dataset.save); b.classList.toggle('saved', v); b.innerHTML = ic('heart') + (v ? 'SAVED' : 'SAVE'); }
  const mb = $('#modalsave'); if (mb) { const v = S.saved.includes(mb.dataset.save); mb.classList.toggle('saved', v); mb.innerHTML = ic('heart') + (v ? 'SAVED' : 'SAVE'); }
  if (S.page === 'watchlist') renderWatchlist();
}
function toggleSave(key) {
  if (!M()[key]) return;
  S.saved = S.saved.includes(key) ? S.saved.filter(x => x !== key) : [...S.saved, key];
  store.set('mv_watchlist', S.saved); toast(S.saved.includes(key) ? 'Added to watchlist' : 'Removed from watchlist'); refreshSaved();
}

/* ---------- hero ---------- */
function renderHero(i) {
  if (!S.pool.length) return;
  S.hero = ((i % S.pool.length) + S.pool.length) % S.pool.length;
  const key = S.pool[S.hero], m = M()[key] || {}, tok = ++S.tok, on = S.saved.includes(key);
  $('#hero').innerHTML = `<div class="hero-art fb" id="heroart"><img alt="" fetchpriority="high" decoding="async" onload="this.classList.add('ld')"></div>
    <div class="hero-copy"><div class="eyebrow">● FEATURED ${esc(typeLabel(m.type).toUpperCase())}</div><h1>${esc(titleOf(key)).replace(': ', '<br>')}</h1>
    <div class="meta">${m.rating ? `<span class="gold">★ ${esc(m.rating)}</span>` : ''}<span>${esc(m.year || '')}</span><span>${esc(m.runtime || '')}</span><span>${esc(typeLabel(m.type))}</span>${m.phase ? `<span>${esc(m.phase)}</span>` : ''}</div>
    <p>${esc(m.plot || '')}</p><button class="btn" data-open="${esc(key)}">▶ VIEW TITLE</button> <button class="btn ghost ${on ? 'saved' : ''}" id="herosave" data-save="${esc(key)}">${ic('heart')}${on ? 'SAVED' : 'SAVE'}</button></div>`;
  loadBackdrop(key, (src, isBd) => { if (tok !== S.tok) return; const a = $('#heroart'); if (!a) return; a.classList.toggle('fb', !isBd); $('img', a).src = src; });
}

/* ---------- pages ---------- */
function go(id) {
  if (!PAGES.includes(id)) id = 'home';
  S.page = id;
  $$('.page').forEach(p => p.classList.toggle('active', p.id === id));
  $$('[data-page]').forEach(b => b.classList.toggle('active', b.dataset.page === id));
  if (id === 'phases' && !S.done.phases) { S.done.phases = 1; renderPhases(); }
  if (id === 'browse') renderBrowse();
  if (id === 'collections') renderCollections();
  if (id === 'report' && !S.done.report) { S.done.report = 1; setupReport(); }
  if (id === 'watchlist') renderWatchlist();
  window.scrollTo({ top: 0 });
}
function renderPhases() {
  $('#phasecontent').innerHTML = sections().filter(s => s.page === 'Phases' && s.titles.length).map((s, i) =>
    `<section class="phase" style="--c:${esc(s.color)}"><div class="phasebar"><div><h2>${esc(s.label)}</h2><small>${s.titles.length} titles · release year order</small></div><b class="num">${String(i + 1).padStart(2, '0')}</b></div><div class="grid">${s.titles.map(card).join('')}</div></section>`).join('')
    || '<div class="empty">No phases yet. Set "Also on page" = Phases for a section in your sheet.</div>';
}
function renderBrowse() {
  const q = ($('#query').value || '').toLowerCase().trim(), m = M(), f = S.filter;
  const list = (window.ALL_TITLES || []).filter(k => {
    const t = m[k].type;
    if (!(f === 'all' || (f === 'movie' && (t === 'Movie' || t === 'Animated Movie')) || (f === 'series' && /series/i.test(t)) || (f === 'animated' && /animated/i.test(t)) || (f === 'special' && /special/i.test(t)))) return false;
    return !q || (k + ' ' + m[k].cast + ' ' + m[k].director + ' ' + (m[k].genres || []).join(' ') + ' ' + m[k].plot + ' ' + (m[k].phase || '')).toLowerCase().includes(q);
  });
  $('#count').textContent = list.length + (list.length === 1 ? ' title' : ' titles');
  $('#browsegrid').innerHTML = list.length ? list.map(card).join('') : '<div class="empty"><b>No titles match.</b><br>Try another word or filter.</div>';
}
const mark = l => (String(l).split(/[\s—-]+/)[0] || l).replace(/[^A-Za-z0-9]/g, '').slice(0, 2).toUpperCase();
function renderCollections() {
  const cols = collections();
  $('#colcards').innerHTML = cols.map(s => `<button class="collection" style="--c:${esc(s.color)}" data-mark="${esc(mark(s.label))}" data-col="${esc(s.id)}"><span class="eyebrow">MARVEL COLLECTION</span><h2>${esc(s.label)}</h2><p>${s.titles.length} titles →</p></button>`).join('') || '<div class="empty">No collections yet.</div>';
  if (S.col && cols.find(s => s.id === S.col)) showCollection(S.col, false);
}
function showCollection(id, scroll) {
  const s = sections().find(x => x.id === id); if (!s) return;
  S.col = id; $('#colresults').innerHTML = `<section class="section" style="--c:${esc(s.color)}"><div class="section-head"><h2>${esc(s.label)}</h2></div><div class="grid">${s.titles.map(card).join('')}</div></section>`;
  if (scroll) $('#colresults').scrollIntoView({ behavior: 'smooth' });
}
function openCollection(id) { S.col = id; go('collections'); showCollection(id, true); }
function renderWatchlist() {
  const l = S.saved.filter(k => M()[k]);
  $('#wlgrid').innerHTML = l.length ? l.map(card).join('') : '<div class="empty"><b>Your watchlist is empty.</b><br>Tap the heart on any poster to save a title.</div>';
}

/* ---------- title window (modal) ---------- */
function downloadsHTML(key) {
  const d = (window.DOWNLOADS || {})[key] || [];
  if (!d.length) return '<p class="muted">No download links yet — coming soon.</p>';
  const at = x => `data-mv-title="${esc(key)}" data-mv-label="${esc(x.q)}" data-mv-audio="${esc(x.audio || '')}"`;
  if (d.length === 1 && d[0].q === 'Download') {
    const x = d[0];
    return x.broken ? '<span class="tg-dl-btn-large off">⚠ Being fixed — please check back soon</span>'
      : `<a class="tg-dl-btn-large" href="${esc(x.url)}" target="_blank" rel="noopener noreferrer" ${at(x)}>${tgSVG(18)} Download on Telegram</a>`;
  }
  return '<div class="downloads-grid">' + d.map(x => `<div class="download-item ${x.broken ? 'broken' : ''}"><div><div class="download-quality">${esc(x.q)}</div>${x.audio ? `<div class="download-audio">${spkSVG} ${esc(x.audio)}</div>` : ''}</div>${
    x.broken ? '<span class="tg-dl-btn off">Being fixed</span>' : `<a class="tg-dl-btn" href="${esc(x.url)}" target="_blank" rel="noopener noreferrer" ${at(x)}>${tgSVG(13)} Get</a>`}</div>`).join('') + '</div>';
}
function openTitle(key, fromRoute) {
  const m = M()[key]; if (!m) return;
  S.modalKey = key; const on = S.saved.includes(key);
  $('#modalbox').innerHTML = `<button class="close" data-close aria-label="Close">×</button><div class="m-art fb"><img alt="" decoding="async" onload="this.classList.add('ld')"></div>
    <div class="modalmain"><div class="modalposter"><img src="${esc(window.posterPath(key))}" alt="${esc(titleOf(key))}" decoding="async" onerror="this.remove()"></div>
    <div class="modalcopy"><div class="eyebrow">MARVELVAULT TITLE DETAILS</div><h2>${esc(titleOf(key))}</h2>
    <div class="meta">${m.rating ? `<span class="gold">★ ${esc(m.rating)}</span>` : ''}<span>${esc(m.year || '')}</span>${m.runtime ? `<span>${esc(m.runtime)}</span>` : ''}<span>${esc(typeLabel(m.type))}</span>${m.phase ? `<span>${esc(m.phase)}</span>` : ''}</div>
    ${(m.genres || []).length ? `<div class="tags">${m.genres.map(g => `<span>${esc(g)}</span>`).join('')}</div>` : ''}
    <p>${esc(m.plot || '')}</p><p class="credits">${m.director ? `<b>Director:</b> ${esc(m.director)}<br>` : ''}${m.cast ? `<b>Cast:</b> ${esc(m.cast)}` : ''}</p>
    <div class="mact"><button class="btn ghost ${on ? 'saved' : ''}" id="modalsave" data-save="${esc(key)}">${ic('heart')}${on ? 'SAVED' : 'SAVE'}</button><button class="btn ghost" data-report="${esc(key)}">${ic('report')}REPORT A PROBLEM</button></div></div></div>
    <div class="downloads"><h2>Download options</h2>${downloadsHTML(key)}</div>`;
  $('#modal').classList.add('open'); document.body.style.overflow = 'hidden';
  loadBackdrop(key, (src, isBd) => { const a = $('.m-art'); if (!a || S.modalKey !== key) return; a.classList.toggle('fb', !isBd); $('img', a).src = src; });
  const h = hashOf(key); if (!fromRoute && h) history.pushState({ mv: 1 }, '', '#' + h);
}
function closeModal(fromRoute) {
  $('#modal').classList.remove('open'); document.body.style.overflow = ''; S.modalKey = null;
  if (fromRoute) return;
  if (history.state && history.state.mv) history.back(); else if (location.hash) history.replaceState(null, '', location.pathname + location.search);
}
function route() {          // handles links like  yoursite/#wanda  and  yoursite/#report
  const h = decodeURIComponent(location.hash.slice(1)).toLowerCase();
  const key = h && window.HASHES && window.HASHES.h2k[h];
  if (key) openTitle(key, true); else { if (S.modalKey) closeModal(true); if (PAGES.includes(h)) go(h); }
}

/* ---------- report a broken link ---------- */
function setupReport() {
  $('#titlelist').innerHTML = (window.ALL_TITLES || []).map(k => `<option value="${esc(k)}"></option>`).join('');
  $('#r-title').addEventListener('input', fillOptions);
  $('#reportform').addEventListener('submit', sendReport);
}
function findKey(v) { v = String(v || '').trim().toLowerCase(); return (window.ALL_TITLES || []).find(k => k.toLowerCase() === v || titleOf(k).toLowerCase() === v); }
function fillOptions() {
  const key = findKey($('#r-title').value), d = key ? ((window.DOWNLOADS || {})[key] || []) : [];
  $('#r-opt').innerHTML = '<option value="">Not sure / whole title</option>' + d.map(x => `<option>${esc(x.q + (x.audio ? ' — ' + x.audio : ''))}</option>`).join('');
}
function sendReport(e) {
  e.preventDefault();
  const now = Date.now(), day = new Date().toDateString(), c = store.get('mv_rep', { t: 0, d: day, n: 0 });
  if (c.d !== day) { c.d = day; c.n = 0; }
  if (now - c.t < 30000) return toast('Please wait a moment before sending another report');
  if (c.n >= 5) return toast('Daily limit reached — thank you!');
  const raw = $('#r-title').value.trim(), key = findKey(raw);
  if (!raw) return;
  if (typeof window.MVReport !== 'function') return toast('Reporting is unavailable right now. Please try again later.');
  window.MVReport({ title: key || raw, contentId: key && window.MV ? window.MV.contentId(key) : '', option: $('#r-opt').value, details: $('#r-det').value.trim() }, st => {
    if (st === 200) { store.set('mv_rep', { t: Date.now(), d: day, n: c.n + 1 }); toast('Thank you! Report sent ✓'); $('#reportform').reset(); fillOptions(); }
    else toast('Could not send the report. Please try again later.');
  });
}

/* ---------- clicks ---------- */
document.addEventListener('click', e => {
  const t = e.target;
  if (t.closest('.heart')) { e.stopPropagation(); const c = t.closest('.card'); if (c) toggleSave(c.dataset.k); return; }
  const c = t.closest('.card'); if (c) return openTitle(c.dataset.k);
  let b;
  if ((b = t.closest('[data-close]')) || t === $('#modal')) return closeModal();
  if ((b = t.closest('[data-go]'))) { e.preventDefault(); if (S.modalKey) closeModal(true); return go(b.dataset.go); }
  if ((b = t.closest('[data-col]'))) return openCollection(b.dataset.col);
  if ((b = t.closest('[data-open]'))) return openTitle(b.dataset.open);
  if ((b = t.closest('[data-save]'))) return toggleSave(b.dataset.save);
  if ((b = t.closest('[data-report]'))) { const k = b.dataset.report; closeModal(true); go('report'); $('#r-title').value = k; fillOptions(); return; }
  if ((b = t.closest('[data-filter]'))) { S.filter = b.dataset.filter; $$('.filter').forEach(x => x.classList.toggle('active', x === b)); renderBrowse(); }
});
document.addEventListener('keydown', e => { if (e.key === 'Escape' && S.modalKey) closeModal(); });
window.addEventListener('popstate', route);

/* ---------- ?check status box ---------- */
function showDataStatus() {
  const st = window.DATA_STATUS || {};
  const head = st.source === 'sheet' ? '✅ Live from your Google Sheet' : st.source === 'cache' ? '⚠️ Google Sheet not reachable — showing the last saved copy' : '⚠️ Showing the built-in backup — Google Sheet is not connected';
  const items = (st.warnings || []).slice(0, 12).map(w => `<li>${esc(w)}</li>`).join('');
  const box = document.createElement('div');
  box.style.cssText = 'position:fixed;left:12px;right:12px;bottom:76px;z-index:6000;max-width:560px;margin:0 auto;background:#111118;border:1px solid rgba(255,255,255,.18);border-radius:12px;padding:14px 16px;font:12px/1.5 "DM Sans",sans-serif;color:#e8e8f0';
  box.innerHTML = `<b style="font-size:13px">${head}</b><div style="color:#8888a0;margin-top:4px">${st.titles || 0} posts · ${st.links || 0} link rows · ${st.sections || 0} sections</div>` + (st.error ? `<div style="color:#f5c518;margin-top:6px">${esc(st.error)}</div>` : '') + (items ? `<div style="margin-top:8px;color:#8888a0">Things to fix in your sheet:</div><ul style="margin:4px 0 0 18px">${items}</ul>` : '') + '<button onclick="this.parentNode.remove()" style="margin-top:10px;background:#ed1d24;color:#fff;border:0;border-radius:6px;padding:6px 14px">Close</button>';
  document.body.appendChild(box);
}

/* ---------- start ---------- */
async function startApp() {
  const loader = $('#boot-loader'), fail = setTimeout(() => loader && loader.remove(), 12000);
  try {
    try { await window.DATA_READY; } catch (e) { console.error(e); }
    S.saved = S.saved.filter(k => M()[k]); store.set('mv_watchlist', S.saved);
    S.pool = (window.HERO_POOL && window.HERO_POOL.length) ? window.HERO_POOL : (window.ALL_TITLES || []).slice(0, 10);
    $('#homerows').innerHTML = sections().filter(s => s.home && s.titles.length).map(secRow).join('');
    renderHero(Math.floor(Math.random() * S.pool.length));
    refreshSaved();
    $('#btn-search').onclick = () => { go('browse'); setTimeout(() => $('#query').focus(), 50); };
    let t; $('#query').addEventListener('input', () => { clearTimeout(t); t = setTimeout(renderBrowse, 150); });
    $('#btn-find').onclick = renderBrowse;
    setInterval(() => { if (S.page === 'home' && !S.modalKey && !document.hidden && S.pool.length > 1) { let j; do { j = Math.floor(Math.random() * S.pool.length); } while (j === S.hero); renderHero(j); } }, 8000);
    route();
    if (/[?&]check/.test(location.search)) showDataStatus();
    if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
  } finally { clearTimeout(fail); if (loader) loader.remove(); }
}
startApp();
