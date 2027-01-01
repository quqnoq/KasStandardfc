(function () {
  const CARD_THEMES = {
    navy: { label: 'Navy & Gold', bg1: '#141b26', bg2: '#1f2937', bg3: '#11161f', accent: 'rgba(196,19,63,0.42)', badge: '#C4133F', gold: '#D4AF63', vsText: '#1f2937' },
    crimson: { label: 'Crimson Red', bg1: '#3b0614', bg2: '#7a0c28', bg3: '#26030c', accent: 'rgba(212,175,99,0.22)', badge: '#1f2937', gold: '#F6E3B0', vsText: '#3b0614' },
    emerald: { label: 'Pitch Green', bg1: '#08261a', bg2: '#124d34', bg3: '#051810', accent: 'rgba(212,175,99,0.22)', badge: '#C4133F', gold: '#D4AF63', vsText: '#08261a' },
    black: { label: 'Midnight Gold', bg1: '#0b0b0d', bg2: '#1a1b20', bg3: '#050507', accent: 'rgba(212,175,99,0.24)', badge: '#D4AF63', gold: '#D4AF63', vsText: '#0b0b0d' },
    royal: { label: 'Royal Blue', bg1: '#0b1936', bg2: '#163770', bg3: '#071024', accent: 'rgba(196,19,63,0.34)', badge: '#C4133F', gold: '#F6E3B0', vsText: '#0b1936' }
  };

  const JERSEY_SVG = '<svg viewBox="0 0 80 96" xmlns="http://www.w3.org/2000/svg"><rect width="80" height="96" fill="#202938"/><circle cx="40" cy="28" r="14" fill="#131922"/><path d="M18 96c0-18 9-28 22-28s22 10 22 28z" fill="#131922"/><path d="M24 58l16 8 16-8 6 12-4 26H22l-4-26z" fill="#1b2330" stroke="#D4AF63" stroke-width="1.6"/><polygon points="48,66 53,68 53,73 48,76 43,73 43,68" fill="#131922" stroke="#D4AF63" stroke-width="1"/></svg>';
  const JERSEY_DATA = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(JERSEY_SVG);

  const TXT = {
    id: {
      nextMatch: 'Pertandingan Berikutnya',
      noMatch: 'Belum ada jadwal pertandingan.',
      detailBtn: 'Detail Jadwal',
      reqBtn: 'Ajukan Tanding',
      topScorer: 'Top Skor',
      manage: 'Kelola',
      noGoals: 'Belum ada catatan gol tahun ini.',
      goalsUnit: 'Gol',
      matchesUnit: 'Pertandingan',
      profileTitle: 'Profil Pemain',
      yearLabel: 'Tahun',
      breakdownTitle: 'Rincian Gol',
      noBreakdown: 'Belum ada gol tercatat di tahun ini.',
      cardTheme: 'Warna kartu',
      cardStyle: 'Gaya poster',
      styleDiag: 'Diagonal',
      styleClean: 'Clean',
      styleClassic: 'Classic',
      shareCard: 'Bagikan Kartu',
      close: 'Tutup',
      adminBox: 'Kelola Pemain (Admin)',
      pickMember: 'Pilih pemain',
      uploadPhoto: 'Foto profil',
      removePhoto: 'Hapus foto',
      savePhoto: 'Simpan foto',
      addGoalTitle: 'Tambah catatan gol',
      oppPh: 'Nama lawan',
      goalCount: 'Jumlah gol',
      addGoalBtn: 'Tambah gol',
      saved: 'Tersimpan.',
      saveErr: 'Gagal menyimpan. Cek koneksi & Firestore Rules.',
      delConfirm: 'Hapus catatan gol ini?',
      footerDesc: 'Komunitas sepak bola Tangerang',
      footerNav: 'Navigasi',
      navHistory: 'Riwayat',
      navTeam: 'Tim',
      navInfo: 'Info',
      navReq: 'Ajukan Tanding',
      footerContact: 'Kontak',
      venueLabel: 'Lapangan',
      jerseyLabel: 'Jersey'
    },
    en: {
      nextMatch: 'Next Match',
      noMatch: 'No matches scheduled yet.',
      detailBtn: 'Match Details',
      reqBtn: 'Request Match',
      topScorer: 'Top Scorers',
      manage: 'Manage',
      noGoals: 'No goals recorded this year.',
      goalsUnit: 'Goals',
      matchesUnit: 'Matches',
      profileTitle: 'Player Profile',
      yearLabel: 'Year',
      breakdownTitle: 'Goal Breakdown',
      noBreakdown: 'No goals recorded for this year.',
      cardTheme: 'Card theme',
      cardStyle: 'Poster style',
      styleDiag: 'Diagonal',
      styleClean: 'Clean',
      styleClassic: 'Classic',
      shareCard: 'Share Card',
      close: 'Close',
      adminBox: 'Manage Player (Admin)',
      pickMember: 'Select player',
      uploadPhoto: 'Profile photo',
      removePhoto: 'Remove photo',
      savePhoto: 'Save photo',
      addGoalTitle: 'Add goal entry',
      oppPh: 'Opponent name',
      goalCount: 'Goals',
      addGoalBtn: 'Add goal',
      saved: 'Saved.',
      saveErr: 'Could not save. Check connection & Firestore Rules.',
      delConfirm: 'Remove this goal entry?',
      footerDesc: 'Tangerang football community',
      footerNav: 'Navigation',
      navHistory: 'History',
      navTeam: 'Team',
      navInfo: 'Info',
      navReq: 'Request Match',
      footerContact: 'Contact',
      venueLabel: 'Venue',
      jerseyLabel: 'Jersey'
    }
  };

  let goalsMap = {};
  let activeCode = null;
  let activeYear = new Date().getFullYear();
  let lastLang = '';
  let lastAdmin = null;
  let lastSig = '';
  let subscribed = false;

  const isEn = () => (typeof lang !== 'undefined' && lang === 'en');
  const tr = k => (TXT[isEn() ? 'en' : 'id'] || TXT.id)[k] || k;
  const siteUrl = () => (typeof SITE_URL !== 'undefined' ? SITE_URL : 'https://standardfc.my.id/');
  const isAdm = () => (typeof admin !== 'undefined' && admin);
  const getDb = () => (typeof db !== 'undefined' ? db : null);
  const getMatches = () => (typeof matches !== 'undefined' && Array.isArray(matches) ? matches : []);
  const getMembers = () => (typeof members !== 'undefined' && Array.isArray(members) ? members : []);
  const getPriv = () => (typeof privateNames !== 'undefined' && privateNames ? privateNames : {});
  const fmtDate = d => {
    if (!d) return '-';
    if (typeof formatDate === 'function') return formatDate(d);
    return d;
  };

  function injectStyles() {
    if (document.getElementById('club-css')) return;
    const s = document.createElement('style');
    s.id = 'club-css';
    s.textContent = `
      #clubExtra{display:none;gap:12px}
      @media(min-width:900px){#clubExtra{display:grid;grid-template-columns:1fr 1.15fr;align-items:stretch}}
      .club-card{position:relative;overflow:hidden;background:var(--card);border:1px solid var(--line);border-top:3px solid var(--gold);padding:14px 16px;display:flex;flex-direction:column;gap:10px;min-width:0}
      .club-head{position:relative;z-index:1;display:flex;justify-content:space-between;align-items:center;gap:8px}
      .club-head h3{margin:0;font-size:.92rem;color:var(--ink)}
      .club-link{border:0;background:none;padding:0;font-size:.76rem;font-weight:700;color:var(--red);cursor:pointer}
      .club-match-vs{font-size:1.12rem;font-weight:700;color:var(--ink)}
      .club-match-meta{display:grid;gap:4px;font-size:.82rem;color:var(--mut)}
      .club-match-actions{display:flex;gap:8px;margin-top:auto;padding-top:4px}
      .club-btn-red{background:var(--red);border:1px solid var(--red);color:#fff;font-size:.78rem;font-weight:700;padding:6px 12px;border-radius:3px}
      .club-btn-out{background:transparent;border:1px solid var(--red);color:var(--red);font-size:.78rem;font-weight:700;padding:6px 12px;border-radius:3px}
      .scorer-wm{position:absolute;right:18px;bottom:10px;width:118px;height:118px;object-fit:contain;opacity:.38;pointer-events:none;user-select:none}
      .scorer-wm.faint{opacity:.16}
      .scorer-grid{position:relative;z-index:1;display:grid;grid-template-columns:1fr 1fr;gap:8px}
      .scorer-item{display:flex;align-items:center;gap:8px;padding:6px 8px;border:1px solid var(--line);background:var(--bg);border-radius:4px;text-align:left;width:100%;min-width:0}
      .scorer-item:hover{border-color:var(--gold)}
      .scorer-thumb{width:34px;height:42px;object-fit:cover;border-radius:6px;border:1.5px solid var(--gold);background:#202938;flex:0 0 auto}
      .scorer-info{min-width:0;flex:1}
      .scorer-code{display:block;font-size:.8rem;font-weight:700;color:var(--ink);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
      .scorer-pill{font-size:.72rem;font-weight:700;padding:2px 7px;border-radius:99px;background:var(--card);border:1px solid var(--line);color:var(--ink);white-space:nowrap;font-variant-numeric:tabular-nums}
      .scorer-pill.top{background:var(--red);border-color:var(--red);color:#fff}
      .club-empty{position:relative;z-index:1;margin:0;font-size:.82rem;color:var(--mut)}
      #clubFooter{position:relative;overflow:hidden;margin-top:auto;background:var(--card);border-top:3px solid var(--gold);color:var(--ink);padding:18px 16px;font-size:.8rem}
      .club-ft-wm{position:absolute;right:20px;top:50%;transform:translateY(-50%);width:146px;height:146px;object-fit:contain;opacity:.85;pointer-events:none;user-select:none}
      .club-ft-inner{position:relative;z-index:1;max-width:720px;margin:0 auto;display:grid;gap:12px}
      .club-ft-brand{display:flex;align-items:center;gap:12px}
      .club-ft-brand img{width:44px;height:44px;object-fit:contain;flex:0 0 auto}
      .club-ft-brand b{display:block;color:var(--ink);font-size:.96rem}
      .club-ft-brand span{color:var(--mut);font-size:.76rem}
      .club-ft-col h4{margin:0 0 6px;color:var(--ink);font-size:.78rem}
      .club-ft-links{display:flex;flex-wrap:wrap;gap:10px}
      .club-ft-links button,.club-ft-links a{border:0;background:none;padding:0;color:var(--mut);font-size:.78rem;text-decoration:none;cursor:pointer}
      .club-ft-links button:hover,.club-ft-links a:hover{color:#a6843e}
      .club-ft-site{color:#a6843e;font-weight:700;text-decoration:none}
      @media(max-width:600px){
        .club-ft-wm{width:96px;height:96px;right:16px;opacity:.55}
        .club-ft-inner{padding-right:112px}
      }
      @media(min-width:900px){
        #clubFooter{padding:24px 24px}
        .club-ft-inner{max-width:1160px;grid-template-columns:1.3fr 1fr .8fr;align-items:start;padding-right:176px}
      }
      #playerDlg{width:min(380px,94vw);max-height:90vh;overflow-y:auto}
      .pf-top{display:flex;gap:14px;align-items:center;margin:10px 0 12px}
      .pf-photo{width:84px;height:105px;object-fit:cover;border-radius:10px;border:2px solid var(--gold);background:#202938;flex:0 0 auto}
      .pf-meta{min-width:0;flex:1}
      .pf-code{font-size:1.15rem;font-weight:700;color:#232428;margin:0;overflow-wrap:anywhere}
      .pf-name{font-size:.82rem;color:#686a69;margin:2px 0 6px}
      .pf-badges{display:flex;flex-wrap:wrap;gap:6px;align-items:center}
      .pf-badge-red{background:#C4133F;color:#fff;font-size:.78rem;font-weight:700;padding:3px 9px;border-radius:99px}
      .pf-year-sel{padding:2px 6px;font-size:.76rem;border-radius:99px;border:1px solid #d4d4c8;background:#e5e5dc;color:#232428;width:auto}
      .pf-list{border-top:1px dashed #999;padding:8px 0;display:grid;gap:0}
      .pf-row{display:flex;justify-content:space-between;align-items:center;gap:8px;padding:6px 0;border-bottom:1px solid #d4d4c8;font-size:.82rem;color:#232428}
      .pf-row:last-child{border-bottom:0}
      .pf-row small{color:#686a69;font-size:.72rem;display:block}
      .pf-row-r{display:flex;align-items:center;gap:6px;white-space:nowrap;font-weight:700}
      .pf-del{border:0;background:none;color:#C4133F;padding:0 4px;font-size:1rem;line-height:1;width:auto!important}
      .pf-controls{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:8px 0}
      .pf-controls label{font-size:.76rem;color:#686a69}
      .pf-controls select{width:100%;margin-top:2px;font-size:.8rem;padding:5px 7px;background:#fff;color:#232428;border-color:#d4d4c8}
      .pf-admin{border-top:2px solid #d4d4c8;margin-top:10px;padding-top:10px;display:grid;gap:8px}
      .pf-admin h3{margin:0;font-size:.84rem;color:#232428}
      .pf-admin input,.pf-admin select{font-size:.82rem;padding:6px 8px;background:#fff;color:#232428;border:1px solid #d4d4c8;border-radius:3px}
      .pf-admin-row{display:grid;grid-template-columns:1fr 78px;gap:6px}
      .pf-btn-sec{background:#202938!important;border-color:#202938!important;color:#fff!important}
      .pf-btn-soft{background:transparent!important;border:1px solid #d4d4c8!important;color:#686a69!important;font-weight:600!important}
      .pf-err{color:#C4133F;font-size:.78rem;margin:0;text-align:center}
      .pf-pick-wrap{margin-bottom:8px}
    `;
    document.head.appendChild(s);
  }

  function ensureDom() {
    const main = document.querySelector('main');
    if (!main) return;
    if (!document.getElementById('clubExtra')) {
      const extra = document.createElement('div');
      extra.id = 'clubExtra';
      const statusLine = main.querySelector('.status-line');
      if (statusLine) main.insertBefore(extra, statusLine);
      else main.append(extra);
    }
    if (!document.getElementById('clubFooter')) {
      const ft = document.createElement('footer');
      ft.id = 'clubFooter';
      document.body.appendChild(ft);
    }
    if (!document.getElementById('playerDlg')) {
      const dlg = document.createElement('dialog');
      dlg.id = 'playerDlg';
      document.body.appendChild(dlg);
    }
  }

  function getDoc(code) {
    return goalsMap[code] || { code, photo: '', log: [] };
  }

  function availableYears(log) {
    const yrs = new Set([new Date().getFullYear()]);
    (log || []).forEach(x => {
      const y = Number(x.year) || Number(String(x.date || '').slice(0, 4));
      if (y >= 2000 && y <= 2100) yrs.add(y);
    });
    return Array.from(yrs).sort((a, b) => b - a);
  }

  function yearLogs(doc, year) {
    return (doc.log || [])
      .map((item, idx) => ({ ...item, _idx: idx }))
      .filter(x => (Number(x.year) || Number(String(x.date || '').slice(0, 4))) === Number(year))
      .sort((a, b) => String(b.date || '').localeCompare(String(a.date || '')));
  }

  function yearTotal(doc, year) {
    return yearLogs(doc, year).reduce((s, x) => s + (Number(x.goals) || 0), 0);
  }

  function topList(year) {
    const allCodes = new Set([...Object.keys(goalsMap)]);
    const rows = [];
    allCodes.forEach(code => {
      const doc = getDoc(code);
      const total = yearTotal(doc, year);
      if (total > 0) rows.push({ code, doc, total });
    });
    rows.sort((a, b) => b.total - a.total || a.code.localeCompare(b.code));
    return rows;
  }

  function nextMatch() {
    const list = getMatches();
    if (!list.length) return null;
    const todayIso = new Date(Date.now() - new Date().getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
    const upcoming = [...list]
      .filter(m => (m.tanggal || '') >= todayIso)
      .sort((a, b) => (a.tanggal || '').localeCompare(b.tanggal || ''));
    return upcoming[0] || list[0];
  }

  function el(tag, text, cls) {
    const e = document.createElement(tag);
    if (text !== undefined && text !== null) e.textContent = text;
    if (cls) e.className = cls;
    return e;
  }

  function renderExtra() {
    const wrap = document.getElementById('clubExtra');
    if (!wrap) return;
    const curYear = new Date().getFullYear();

    const mCard = el('div', '', 'club-card');
    const mHead = el('div', '', 'club-head');
    mHead.append(el('h3', tr('nextMatch')));
    mCard.append(mHead);

    const nm = nextMatch();
    if (nm) {
      mCard.append(el('div', 'Standard FC vs ' + (nm.lawan || 'TBD'), 'club-match-vs'));
      const meta = el('div', '', 'club-match-meta');
      meta.append(
        el('span', (nm.tanggal ? fmtDate(nm.tanggal) : '-') + (nm.jam ? ' · ' + nm.jam + ' WIB' : '')),
        el('span', tr('venueLabel') + ': ' + (nm.lapangan || '-')),
        el('span', tr('jerseyLabel') + ': ' + (nm.jersey || '-'))
      );
      mCard.append(meta);
    } else {
      mCard.append(el('p', tr('noMatch'), 'club-empty'));
    }
    const mAct = el('div', '', 'club-match-actions');
    if (nm) {
      const dBtn = el('button', tr('detailBtn'), 'club-btn-red');
      dBtn.type = 'button';
      dBtn.onclick = () => {
        if (typeof openMatchId !== 'undefined') openMatchId = nm.id;
        if (typeof showTab === 'function') showTab('about');
        if (typeof renderMatches === 'function') renderMatches();
        window.scrollTo({ top: 0, behavior: 'smooth' });
      };
      mAct.append(dBtn);
    }
    const rBtn = el('button', tr('reqBtn'), 'club-btn-out');
    rBtn.type = 'button';
    rBtn.onclick = () => { if (typeof openReqForm === 'function') openReqForm(); };
    mAct.append(rBtn);
    mCard.append(mAct);

    const sCard = el('div', '', 'club-card');
    const sWm = document.createElement('img');
    sWm.src = 'logo-pixel-gold.png';
    sWm.alt = '';
    sWm.setAttribute('aria-hidden', 'true');

    const sHead = el('div', '', 'club-head');
    sHead.append(el('h3', `${tr('topScorer')} ${curYear}`));
    if (isAdm()) {
      const mg = el('button', tr('manage'), 'club-link');
      mg.type = 'button';
      mg.onclick = () => {
        const first = getMembers()[0] || Object.keys(goalsMap)[0] || '';
        openProfile(first, curYear);
      };
      sHead.append(mg);
    }

    const scorers = topList(curYear).slice(0, 6);
    sWm.className = scorers.length ? 'scorer-wm faint' : 'scorer-wm';
    sCard.append(sWm, sHead);

    if (!scorers.length) {
      sCard.append(el('p', tr('noGoals'), 'club-empty'));
    } else {
      const grid = el('div', '', 'scorer-grid');
      scorers.forEach((row, i) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'scorer-item';
        btn.onclick = () => openProfile(row.code, curYear);

        const img = document.createElement('img');
        img.className = 'scorer-thumb';
        img.src = row.doc.photo || JERSEY_DATA;
        img.alt = row.code;

        const info = el('span', '', 'scorer-info');
        info.append(el('span', row.code, 'scorer-code'));

        const pill = el('span', `${row.total} ${tr('goalsUnit')}`, i === 0 ? 'scorer-pill top' : 'scorer-pill');
        btn.append(img, info, pill);
        grid.append(btn);
      });
      sCard.append(grid);
    }

    wrap.replaceChildren(mCard, sCard);
  }

  function renderFooter() {
    const ft = document.getElementById('clubFooter');
    if (!ft) return;

    const wm = document.createElement('img');
    wm.className = 'club-ft-wm';
    wm.src = 'logo-pixel-gold.png';
    wm.alt = '';
    wm.setAttribute('aria-hidden', 'true');

    const inner = el('div', '', 'club-ft-inner');

    const brand = el('div', '', 'club-ft-brand');
    const logo = document.createElement('img');
    logo.src = 'logo-pixel-gold.png';
    logo.alt = 'Standard FC';
    const bt = el('div');
    bt.append(el('b', 'Standard FC'), el('span', tr('footerDesc')));
    brand.append(logo, bt);

    const navCol = el('div', '', 'club-ft-col');
    navCol.append(el('h4', tr('footerNav')));
    const links = el('div', '', 'club-ft-links');
    const goTab = (tab, label) => {
      const b = el('button', label);
      b.type = 'button';
      b.onclick = () => {
        if (typeof showTab === 'function') showTab(tab);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      };
      return b;
    };
    const reqL = el('button', tr('navReq'));
    reqL.type = 'button';
    reqL.onclick = () => { if (typeof openReqForm === 'function') openReqForm(); };
    links.append(goTab('history', tr('navHistory')), goTab('team', tr('navTeam')), goTab('about', tr('navInfo')), reqL);
    navCol.append(links);

    const ctCol = el('div', '', 'club-ft-col');
    ctCol.append(el('h4', tr('footerContact')));
    const a = document.createElement('a');
    a.href = siteUrl();
    a.className = 'club-ft-site';
    a.textContent = 'standardfc.my.id';
    ctCol.append(a);

    inner.append(brand, navCol, ctCol);
    ft.replaceChildren(wm, inner);
  }

  async function compressPhoto(file) {
    const img = await createImageBitmap(file);
    try {
      const targetW = 240;
      const targetH = 300;
      const c = document.createElement('canvas');
      c.width = targetW;
      c.height = targetH;
      const ctx = c.getContext('2d');
      const scale = Math.max(targetW / img.width, targetH / img.height);
      const sw = targetW / scale;
      const sh = targetH / scale;
      const sx = (img.width - sw) / 2;
      const sy = (img.height - sh) / 2;
      ctx.drawImage(img, sx, sy, sw, sh, 0, 0, targetW, targetH);
      return c.toDataURL('image/jpeg', 0.80);
    } finally {
      if (img.close) img.close();
    }
  }

  function loadImg(src) {
    return new Promise(resolve => {
      if (!src) return resolve(null);
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => resolve(img);
      img.onerror = () => resolve(null);
      img.src = src;
    });
  }

  function rRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, r);
  }

  function drawQr(ctx, text, x, y, size, borderColor) {
    if (typeof window.qrcode !== 'function') return false;
    try {
      const qr = window.qrcode(0, 'M');
      qr.addData(text);
      qr.make();
      const count = qr.getModuleCount();
      const pad = 10;
      const inner = size - pad * 2;
      const cell = inner / count;
      ctx.fillStyle = '#fff';
      rRect(ctx, x, y, size, size, 12);
      ctx.fill();
      ctx.strokeStyle = borderColor;
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.fillStyle = '#111';
      for (let r = 0; r < count; r++) {
        for (let col = 0; col < count; col++) {
          if (qr.isDark(r, col)) {
            ctx.fillRect(x + pad + col * cell, y + pad + r * cell, Math.ceil(cell), Math.ceil(cell));
          }
        }
      }
      return true;
    } catch (e) {
      return false;
    }
  }

  async function sharePlayerCard(code, year, themeKey, styleKey) {
    const th = CARD_THEMES[themeKey] || CARD_THEMES.navy;
    const doc = getDoc(code);
    const logs = yearLogs(doc, year);
    const total = logs.reduce((s, x) => s + (Number(x.goals) || 0), 0);
    const W = 900;
    const H = 1120;
    const c = document.createElement('canvas');
    c.width = W;
    c.height = H;
    const ctx = c.getContext('2d');

    const bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, th.bg1);
    bg.addColorStop(0.55, th.bg2);
    bg.addColorStop(1, th.bg3);
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    if (styleKey === 'diagonal') {
      ctx.fillStyle = th.accent;
      ctx.beginPath();
      ctx.moveTo(0, 420);
      ctx.lineTo(W, 250);
      ctx.lineTo(W, 560);
      ctx.lineTo(0, 730);
      ctx.closePath();
      ctx.fill();
    } else if (styleKey === 'classic') {
      ctx.strokeStyle = th.gold;
      ctx.lineWidth = 3;
      rRect(ctx, 28, 36, W - 56, H - 72, 18);
      ctx.stroke();
    }

    ctx.fillStyle = th.gold;
    ctx.fillRect(0, 0, W, 14);
    ctx.fillRect(0, H - 14, W, 14);

    ctx.fillStyle = th.badge;
    rRect(ctx, W / 2 - 190, 56, 380, 52, 26);
    ctx.fill();
    ctx.fillStyle = th.badge === th.gold ? th.vsText : '#fff';
    ctx.font = '700 24px "Source Sans 3", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`PLAYER PROFILE · ${year}`, W / 2, 83);

    ctx.fillStyle = th.gold;
    ctx.font = '700 54px "Source Sans 3", system-ui, sans-serif';
    ctx.fillText('STANDARD FC', W / 2, 162);

    const px = 86;
    const py = 230;
    const pw = 250;
    const ph = 310;
    ctx.save();
    rRect(ctx, px, py, pw, ph, 20);
    ctx.fillStyle = '#202938';
    ctx.fill();
    ctx.clip();
    const avatar = await loadImg(doc.photo || JERSEY_DATA);
    if (avatar) {
      const sc = Math.max(pw / avatar.width, ph / avatar.height);
      const dw = avatar.width * sc;
      const dh = avatar.height * sc;
      ctx.drawImage(avatar, px + (pw - dw) / 2, py + (ph - dh) / 2, dw, dh);
    }
    ctx.restore();
    ctx.strokeStyle = th.gold;
    ctx.lineWidth = 4;
    rRect(ctx, px, py, pw, ph, 20);
    ctx.stroke();

    ctx.textAlign = 'left';
    ctx.fillStyle = '#fff';
    ctx.font = '700 52px "Source Sans 3", system-ui, sans-serif';
    ctx.fillText(code, 376, 290);

    ctx.fillStyle = th.gold;
    ctx.font = '700 124px "Source Sans 3", system-ui, sans-serif';
    ctx.fillText(String(total), 376, 405);
    const numW = ctx.measureText(String(total)).width;
    ctx.fillStyle = '#fff';
    ctx.font = '700 32px "Source Sans 3", system-ui, sans-serif';
    ctx.fillText(`${tr('goalsUnit').toUpperCase()} ${year}`, 392 + numW, 424);

    ctx.fillStyle = 'rgba(255,255,255,0.82)';
    ctx.font = '600 28px "Source Sans 3", system-ui, sans-serif';
    ctx.fillText(`${logs.length} ${tr('matchesUnit')}`, 376, 492);

    const boxX = 86;
    const boxY = 588;
    const boxW = W - 172;
    const boxH = 350;
    ctx.fillStyle = styleKey === 'clean' ? 'rgba(0,0,0,0.22)' : 'rgba(15,20,30,0.62)';
    rRect(ctx, boxX, boxY, boxW, boxH, 20);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.16)';
    ctx.lineWidth = 2;
    ctx.stroke();

    const shown = logs.slice(0, 4);
    if (!shown.length) {
      ctx.textAlign = 'center';
      ctx.fillStyle = 'rgba(255,255,255,0.65)';
      ctx.font = '600 26px "Source Sans 3", system-ui, sans-serif';
      ctx.fillText(tr('noBreakdown'), W / 2, boxY + boxH / 2);
    } else {
      shown.forEach((item, i) => {
        const y = boxY + 56 + i * 80;
        ctx.textAlign = 'left';
        ctx.fillStyle = '#fff';
        ctx.font = '700 28px "Source Sans 3", system-ui, sans-serif';
        ctx.fillText(('vs ' + (item.opponent || 'TBD')).slice(0, 26), boxX + 34, y - 10);
        ctx.fillStyle = 'rgba(255,255,255,0.65)';
        ctx.font = '400 21px "Source Sans 3", system-ui, sans-serif';
        ctx.fillText(item.date ? fmtDate(item.date) : '-', boxX + 34, y + 18);

        ctx.textAlign = 'right';
        ctx.fillStyle = th.gold;
        ctx.font = '700 28px "Source Sans 3", system-ui, sans-serif';
        ctx.fillText(`${Number(item.goals) || 0} ${tr('goalsUnit')}`, boxX + boxW - 34, y + 2);

        if (i < shown.length - 1) {
          ctx.strokeStyle = 'rgba(255,255,255,0.12)';
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.moveTo(boxX + 34, y + 40);
          ctx.lineTo(boxX + boxW - 34, y + 40);
          ctx.stroke();
        }
      });
    }

    drawQr(ctx, siteUrl(), W - 86 - 118, 962, 118, th.gold);
    ctx.textAlign = 'left';
    ctx.fillStyle = th.gold;
    ctx.font = '700 30px "Source Sans 3", system-ui, sans-serif';
    ctx.fillText('standardfc.my.id', 86, 1024);

    c.toBlob(async blob => {
      if (!blob) return;
      const file = new File([blob], `standard-fc-${code.toLowerCase()}-${year}.png`, { type: 'image/png' });
      try {
        if (navigator.canShare && navigator.canShare({ files: [file] })) {
          await navigator.share({ files: [file], title: `Standard FC · ${code}`, text: `${code} · ${total} ${tr('goalsUnit')} (${year}) · ${siteUrl()}` });
        } else {
          const a = document.createElement('a');
          a.href = URL.createObjectURL(blob);
          a.download = file.name;
          a.click();
          setTimeout(() => URL.revokeObjectURL(a.href), 5000);
        }
      } catch (e) {}
    }, 'image/png');
  }

  function openProfile(code, year) {
    ensureDom();
    const dlg = document.getElementById('playerDlg');
    if (!dlg) return;
    const allCodes = Array.from(new Set([...getMembers(), ...Object.keys(goalsMap)])).sort();
    activeCode = code || allCodes[0] || '';
    if (year) activeYear = Number(year);
    renderProfile(dlg, allCodes);
    if (!dlg.open) dlg.showModal();
  }

  function renderProfile(dlg, allCodes) {
    const code = activeCode || 'P-000000';
    const doc = getDoc(code);
    const yrs = availableYears(doc.log);
    if (!yrs.includes(activeYear)) activeYear = yrs[0];
    const logs = yearLogs(doc, activeYear);
    const total = logs.reduce((s, x) => s + (Number(x.goals) || 0), 0);
    const priv = getPriv();

    const parts = [];
    parts.push(el('h2', tr('profileTitle')));

    if (isAdm() && allCodes.length) {
      const pw = el('div', '', 'pf-pick-wrap');
      const lbl = el('label', tr('pickMember'));
      const sel = document.createElement('select');
      allCodes.forEach(c => {
        const o = document.createElement('option');
        o.value = c;
        o.textContent = priv[c] ? `${priv[c]} (${c})` : c;
        sel.append(o);
      });
      sel.value = code;
      sel.onchange = () => {
        activeCode = sel.value;
        renderProfile(dlg, allCodes);
      };
      lbl.append(sel);
      pw.append(lbl);
      parts.push(pw);
    }

    const top = el('div', '', 'pf-top');
    const img = document.createElement('img');
    img.className = 'pf-photo';
    img.src = doc.photo || JERSEY_DATA;
    img.alt = code;
    const meta = el('div', '', 'pf-meta');
    meta.append(el('p', code, 'pf-code'));
    if (isAdm() && priv[code]) meta.append(el('p', priv[code], 'pf-name'));

    const badges = el('div', '', 'pf-badges');
    const ySel = document.createElement('select');
    ySel.className = 'pf-year-sel';
    yrs.forEach(y => {
      const o = document.createElement('option');
      o.value = String(y);
      o.textContent = `${tr('yearLabel')} ${y}`;
      ySel.append(o);
    });
    ySel.value = String(activeYear);
    ySel.onchange = () => {
      activeYear = Number(ySel.value);
      renderProfile(dlg, allCodes);
    };
    badges.append(ySel, el('span', `${total} ${tr('goalsUnit')}`, 'pf-badge-red'));
    meta.append(badges);
    top.append(img, meta);
    parts.push(top);

    const listWrap = el('div', '', 'pf-list');
    const sub = el('div', `${tr('breakdownTitle')} ${activeYear}`);
    sub.style.cssText = 'font-size:.78rem;font-weight:700;color:#686a69;margin-bottom:4px';
    listWrap.append(sub);
    if (!logs.length) {
      listWrap.append(el('p', tr('noBreakdown'), 'club-empty'));
    } else {
      logs.forEach(item => {
        const row = el('div', '', 'pf-row');
        const left = el('div');
        left.append(el('span', 'vs ' + (item.opponent || 'TBD')));
        left.append(el('small', item.date ? fmtDate(item.date) : '-'));
        const right = el('div', '', 'pf-row-r');
        right.append(el('span', `${Number(item.goals) || 0} ${tr('goalsUnit')}`));
        if (isAdm()) {
          const del = el('button', '×', 'pf-del');
          del.type = 'button';
          del.onclick = async () => {
            if (!confirm(tr('delConfirm'))) return;
            const nextLog = (doc.log || []).filter((_, i) => i !== item._idx);
            try {
              await getDb().doc('goals/' + code).set({ code, photo: doc.photo || '', log: nextLog });
            } catch (e) {
              errEl.textContent = tr('saveErr');
            }
          };
          right.append(del);
        }
        row.append(left, right);
        listWrap.append(row);
      });
    }
    parts.push(listWrap);

    const ctrls = el('div', '', 'pf-controls');
    const tLbl = el('label', tr('cardTheme'));
    const tSel = document.createElement('select');
    Object.entries(CARD_THEMES).forEach(([k, v]) => {
      const o = document.createElement('option');
      o.value = k;
      o.textContent = v.label;
      tSel.append(o);
    });
    tSel.value = localStorage.getItem('sfc_card_theme') || 'navy';
    tSel.onchange = () => localStorage.setItem('sfc_card_theme', tSel.value);
    tLbl.append(tSel);

    const sLbl = el('label', tr('cardStyle'));
    const sSel = document.createElement('select');
    [['diagonal', tr('styleDiag')], ['clean', tr('styleClean')], ['classic', tr('styleClassic')]].forEach(([k, label]) => {
      const o = document.createElement('option');
      o.value = k;
      o.textContent = label;
      sSel.append(o);
    });
    sSel.value = localStorage.getItem('sfc_card_style') || 'diagonal';
    sSel.onchange = () => localStorage.setItem('sfc_card_style', sSel.value);
    sLbl.append(sSel);
    ctrls.append(tLbl, sLbl);
    parts.push(ctrls);

    const shareBtn = el('button', tr('shareCard'), 'dlg-gap');
    shareBtn.type = 'button';
    shareBtn.onclick = () => sharePlayerCard(code, activeYear, tSel.value, sSel.value);
    parts.push(shareBtn);

    const errEl = el('p', '', 'pf-err');

    if (isAdm() && code !== 'P-000000') {
      const adm = el('div', '', 'pf-admin');
      adm.append(el('h3', tr('adminBox')));

      const fLabel = el('label', tr('uploadPhoto'));
      const fInput = document.createElement('input');
      fInput.type = 'file';
      fInput.accept = 'image/*';
      fLabel.append(fInput);
      adm.append(fLabel);

      const pSave = el('button', tr('savePhoto'), 'pf-btn-sec');
      pSave.type = 'button';
      pSave.onclick = async () => {
        const file = fInput.files && fInput.files[0];
        if (!file) return;
        pSave.disabled = true;
        try {
          const dataUrl = await compressPhoto(file);
          await getDb().doc('goals/' + code).set({ code, photo: dataUrl, log: doc.log || [] });
          errEl.textContent = '';
          fInput.value = '';
        } catch (e) {
          errEl.textContent = tr('saveErr');
        } finally {
          pSave.disabled = false;
        }
      };
      adm.append(pSave);

      if (doc.photo) {
        const pDel = el('button', tr('removePhoto'), 'pf-btn-soft');
        pDel.type = 'button';
        pDel.onclick = async () => {
          try {
            await getDb().doc('goals/' + code).set({ code, photo: '', log: doc.log || [] });
          } catch (e) {
            errEl.textContent = tr('saveErr');
          }
        };
        adm.append(pDel);
      }

      const gForm = document.createElement('form');
      gForm.style.cssText = 'display:grid;gap:6px;padding:4px 0 0';
      gForm.append(el('h3', tr('addGoalTitle')));

      const oppInput = document.createElement('input');
      oppInput.type = 'text';
      oppInput.required = true;
      oppInput.maxLength = 60;
      oppInput.placeholder = tr('oppPh');
      const dlId = 'clubOppList';
      oppInput.setAttribute('list', dlId);
      const dl = document.createElement('datalist');
      dl.id = dlId;
      Array.from(new Set(getMatches().map(m => m.lawan).filter(Boolean))).forEach(name => {
        const o = document.createElement('option');
        o.value = name;
        dl.append(o);
      });

      const dateRow = el('div', '', 'pf-admin-row');
      const dInput = document.createElement('input');
      dInput.type = 'date';
      dInput.required = true;
      dInput.value = new Date(Date.now() - new Date().getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
      const nInput = document.createElement('input');
      nInput.type = 'number';
      nInput.min = '1';
      nInput.max = '20';
      nInput.required = true;
      nInput.value = '1';
      nInput.inputMode = 'numeric';
      dateRow.append(dInput, nInput);

      const gBtn = el('button', tr('addGoalBtn'), 'pf-btn-sec');
      gBtn.type = 'submit';

      gForm.append(oppInput, dl, dateRow, gBtn);
      gForm.onsubmit = async e => {
        e.preventDefault();
        const opp = oppInput.value.trim();
        const dt = dInput.value.trim();
        const cnt = Math.max(1, Math.floor(Number(nInput.value) || 0));
        if (!opp || !dt) return;
        const yr = Number(dt.slice(0, 4)) || new Date().getFullYear();
        const nextLog = [...(doc.log || []), { year: yr, opponent: opp, date: dt, goals: cnt }];
        gBtn.disabled = true;
        try {
          await getDb().doc('goals/' + code).set({ code, photo: doc.photo || '', log: nextLog });
          activeYear = yr;
          oppInput.value = '';
          nInput.value = '1';
          errEl.textContent = '';
        } catch (err) {
          errEl.textContent = tr('saveErr');
        } finally {
          gBtn.disabled = false;
        }
      };
      adm.append(gForm);
      parts.push(adm, errEl);
    }

    const closeForm = document.createElement('form');
    closeForm.method = 'dialog';
    closeForm.style.cssText = 'padding:8px 0 0';
    const closeBtn = el('button', tr('close'));
    closeForm.append(closeBtn);
    parts.push(closeForm);

    dlg.replaceChildren(...parts);
  }

  function signature() {
    const m = nextMatch();
    const mSig = m ? `${m.id}:${m.lawan}:${m.tanggal}:${m.jam}:${m.lapangan}:${m.jersey}` : '';
    const gSig = Object.values(goalsMap).map(g => `${g.code}:${(g.photo || '').length}:${(g.log || []).length}:${(g.log || []).reduce((s, x) => s + (Number(x.goals) || 0), 0)}`).join('|');
    return `${isEn() ? 'en' : 'id'}|${isAdm()}|${mSig}|${gSig}|${getMembers().length}`;
  }

  function subscribeGoals() {
    if (subscribed) return;
    const fdb = getDb();
    if (!fdb) return;
    subscribed = true;
    fdb.collection('goals').onSnapshot(s => {
      const next = {};
      s.docs.forEach(d => {
        const data = d.data() || {};
        next[d.id] = { code: d.id, photo: data.photo || '', log: Array.isArray(data.log) ? data.log : [] };
      });
      goalsMap = next;
      refresh(true);
    }, () => {});
  }

  function refresh(force) {
    ensureDom();
    subscribeGoals();
    const sig = signature();
    if (!force && sig === lastSig) return;
    lastSig = sig;
    lastLang = isEn() ? 'en' : 'id';
    lastAdmin = isAdm();
    renderExtra();
    renderFooter();
    const dlg = document.getElementById('playerDlg');
    if (dlg && dlg.open) {
      const allCodes = Array.from(new Set([...getMembers(), ...Object.keys(goalsMap)])).sort();
      renderProfile(dlg, allCodes);
    }
  }

  function boot() {
    injectStyles();
    ensureDom();
    refresh(true);
    setInterval(() => refresh(false), 1200);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
