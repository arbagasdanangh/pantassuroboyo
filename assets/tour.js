/* Tur interaktif (spotlight + kartu penjelasan). Dipakai halaman publik dan admin.
   Tour.start(langkah, {key, auto, onEnd})
   langkah: {sel, title, text, before(), after(), skip(), wait, welcome}
     sel  : selector / fungsi / array (dicoba berurutan, yang terlihat dipakai); tanpa sel = kartu di tengah. */
(function () {
  const CSS = `
.tr-block{position:fixed;inset:0;z-index:3000;background:transparent}
.tr-spot{position:fixed;z-index:3001;pointer-events:none;border-radius:14px;box-shadow:0 0 0 100vmax rgba(5,12,34,.66),0 0 0 3px #f5b700;transition:left .25s,top .25s,width .25s,height .25s}
.tr-pop{position:fixed;z-index:3002;width:min(350px,calc(100vw - 24px));background:var(--card,var(--bs-body-bg,#fff));color:var(--ink,var(--bs-body-color,#0f1b3d));border-radius:18px;box-shadow:0 18px 50px rgba(0,0,0,.4);padding:16px 16px 12px;font:400 14px/1.5 system-ui,-apple-system,'Segoe UI',Roboto,sans-serif}
.tr-pop h4{margin:0 0 6px;font-size:1.02rem;font-weight:800;line-height:1.3}
.tr-pop p{margin:0;color:var(--mut,var(--bs-secondary-color,#5b6785))}
.tr-pop p b{color:var(--ink,var(--bs-body-color,#0f1b3d))}
.tr-ft{display:flex;align-items:center;gap:8px;margin-top:14px}
.tr-n{font-size:.75rem;color:var(--mut,#5b6785);margin-right:auto}
.tr-pop button{border:0;border-radius:999px;height:38px;padding:0 16px;font:inherit;font-weight:700;cursor:pointer}
.tr-skip{background:transparent;color:var(--mut,#5b6785);padding:0 8px!important}
.tr-prev{background:var(--sky,#e8f0ff);color:var(--ink,#0f1b3d)}
.tr-next{background:var(--navy,#0a2463);color:#fff}
[data-bs-theme=dark] .tr-next{background:#f5b700;color:#1b1b1b}
.tr-pop button:focus-visible{outline:3px solid #f5b700;outline-offset:2px}
.tr-bar{height:4px;border-radius:4px;background:var(--line,#e1e8f6);margin:-4px 0 10px;overflow:hidden}.tr-bar i{display:block;height:100%;background:#f5b700;transition:width .25s}
body.tour-on .inst{display:none!important}
@media(prefers-reduced-motion:reduce){.tr-spot,.tr-bar i{transition:none}}`;
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const vis = e => !!e && e.getClientRects().length > 0 && getComputedStyle(e).visibility !== 'hidden';
  const find = sel => { for (const s of [].concat(sel || [])) { let e = null; try { e = typeof s === 'function' ? s() : document.querySelector(s); } catch (x) {} if (vis(e)) return e; } return null; };
  const seenKey = k => 'tur_' + k;
  let S = [], i = 0, dir = 1, opt = {}, cur = null, el = null, ui = null, busy = false, token = 0, styled = false;

  function place() {
    if (!ui) return;
    const vw = innerWidth, vh = innerHeight, pw = ui.pop.offsetWidth, ph = ui.pop.offsetHeight, pad = 8;
    let r;
    if (el) { const b = el.getBoundingClientRect(); r = { l: Math.max(0, b.left - pad), t: Math.max(0, b.top - pad), w: Math.min(vw, b.width + pad * 2), h: Math.min(vh, b.height + pad * 2) }; }
    else r = { l: vw / 2, t: vh / 2, w: 0, h: 0 };
    Object.assign(ui.spot.style, { left: r.l + 'px', top: r.t + 'px', width: r.w + 'px', height: r.h + 'px' });
    let top, left = Math.min(Math.max(12, r.l + r.w / 2 - pw / 2), vw - pw - 12);
    if (!el) { top = (vh - ph) / 2; left = (vw - pw) / 2; }
    else {
      const below = vh - (r.t + r.h), above = r.t;
      if (below >= ph + 14) top = r.t + r.h + 12;
      else if (above >= ph + 14) top = r.t - ph - 12;
      else top = above >= below ? 12 : vh - ph - 12;      /* target sangat tinggi: kartu di sisi yang lebih lapang */
    }
    ui.pop.style.top = Math.max(8, Math.min(top, vh - ph - 8)) + 'px';
    ui.pop.style.left = left + 'px';
  }
  function build() {
    if (!styled) { const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st); styled = true; }
    const block = document.createElement('div'); block.className = 'tr-block';
    const spot = document.createElement('div'); spot.className = 'tr-spot';
    const pop = document.createElement('div'); pop.className = 'tr-pop'; pop.setAttribute('role', 'dialog'); pop.setAttribute('aria-modal', 'true'); pop.setAttribute('aria-live', 'polite');
    document.body.append(block, spot, pop);
    ui = { block, spot, pop };
    pop.addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.classList.contains('tr-skip')) end(false); else if (b.classList.contains('tr-prev')) go(i - 1, -1); else go(i + 1, 1);
    });
  }
  function render(s) {
    const total = S.length, last = i >= total - 1, first = !!s.welcome;
    ui.pop.innerHTML = `<div class="tr-bar"><i style="width:${Math.round((i + 1) / total * 100)}%"></i></div><h4>${s.title || ''}</h4><p>${typeof s.text === 'function' ? s.text() : s.text || ''}</p>
     <div class="tr-ft"><span class="tr-n">${i + 1} / ${total}</span>${last ? '' : `<button class="tr-skip">${first ? 'Nanti saja' : 'Lewati'}</button>`}${i > 0 ? '<button class="tr-prev">Kembali</button>' : ''}<button class="tr-next">${first ? 'Mulai tur' : last ? 'Selesai' : 'Lanjut'}</button></div>`;
    const nb = ui.pop.querySelector('.tr-next'); nb && nb.focus({ preventScroll: true });
  }
  async function go(n, d) {
    if (busy) return; busy = true; const my = token;
    try {
      if (cur && cur.after) { try { await cur.after(); } catch (e) {} }
      cur = null; dir = d || 1; i = n;
      while (S[i] && S[i].skip && S[i].skip()) i += dir;
      if (i < 0) i = 0;
      if (i >= S.length) { busy = false; return end(true); }
      const s = S[i]; cur = s;
      if (s.before) { try { await s.before(); } catch (e) { console.warn('tur before', e); } }
      await sleep(s.wait || 140);
      if (my !== token) return;
      el = s.sel ? find(s.sel) : null;
      if (el) { try { el.scrollIntoView({ block: 'center', inline: 'nearest', behavior: 'instant' }); } catch (e) { el.scrollIntoView(); } await sleep(80); }
      render(s); place();
    } finally { busy = false; }
  }
  function end(done) {
    if (!ui) return; token++;
    const c = cur; cur = null; el = null;
    ui.block.remove(); ui.spot.remove(); ui.pop.remove(); ui = null;
    document.body.classList.remove('tour-on');
    removeEventListener('resize', re); removeEventListener('scroll', re, true); removeEventListener('keydown', key, true);
    (async () => { if (c && c.after) { try { await c.after(); } catch (e) {} } })();
    if (opt.key) try { localStorage.setItem(seenKey(opt.key), '1'); } catch (e) {}
    opt.onEnd && opt.onEnd(done);
  }
  let raf = 0;
  function re() { cancelAnimationFrame(raf); raf = requestAnimationFrame(() => { if (ui && cur && cur.sel) el = find(cur.sel) || el; place(); }); }
  function key(e) {
    if (!ui) return;
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); end(false); }
    else if (e.key === 'ArrowRight') { e.preventDefault(); go(i + 1, 1); }
    else if (e.key === 'ArrowLeft' && i > 0) { e.preventDefault(); go(i - 1, -1); }
  }
  window.Tour = {
    seen: k => { try { return !!localStorage.getItem(seenKey(k)); } catch (e) { return false; } },
    reset: k => { try { localStorage.removeItem(seenKey(k)); } catch (e) {} },
    active: () => !!ui,
    start(steps, o) {
      o = o || {}; if (ui) return;
      if (o.auto && o.key && Tour.seen(o.key)) return;
      S = steps.slice(); opt = o; token++; busy = false; i = 0;
      document.body.classList.add('tour-on'); build();
      addEventListener('resize', re); addEventListener('scroll', re, true); addEventListener('keydown', key, true);
      go(0, 1);
    }
  };
})();
