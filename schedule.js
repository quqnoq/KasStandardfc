// Standard FC match schedule (uses db, admin, el, $, draw, formatDate, rp, openInfo from index.html)
(() => {
  let matches = [], openId = null, editId = null, logoData = '', failed = false, saving = false;

  const box = el('div', '');
  box.style.cssText = 'border-bottom:2px solid var(--line);padding-bottom:8px;margin-bottom:4px';
  $('about').prepend(box);

  const addBtn = el('button', 'Create match');
  addBtn.type = 'button';
  addBtn.hidden = true;
  document.querySelector('.entry').append(addBtn);

  const dlg = document.createElement('dialog');
  const field = (name, label, type = 'text', extra = '') =>
    `<label>${label}<input name="${name}" type="${type}" required ${extra} style="width:100%"></label>`;
  dlg.innerHTML =
    '<h2>Match</h2>' +
    '<p id="matchErr" hidden style="color:#C4133F;font-size:.85rem;margin:4px 0 0"></p>' +
    '<form>' +
    field('lawan', 'Opponent name') +
    field('tanggal', 'Date', 'date') +
    field('jam', 'Kick-off', 'time') +
    field('lapangan', 'Venue') +
    field('jersey', 'Jersey color') +
    field('iuran', 'Dues (Rp)', 'number', 'min="0" inputmode="numeric"') +
    '<label>Opponent logo<input name="logo" type="file" accept="image/*" style="width:100%"></label>' +
    '<button type="submit">Save</button>' +
    '</form>' +
    '<form method="dialog"><button type="submit">Cancel</button></form>';
  document.body.append(dlg);

  const form = dlg.querySelector('form');
  const saveBtn = form.querySelector('button[type="submit"]');
  const errBox = dlg.querySelector('#matchErr');

  function showErr(msg) {
    errBox.textContent = msg;
    errBox.hidden = !msg;
  }

  function openForm(m) {
    $('menu').open = false;
    form.reset();
    showErr('');
    editId = m ? m.id : null;
    logoData = m ? m.logo || '' : '';
    if (m) {
      ['lawan', 'tanggal', 'jam', 'lapangan', 'jersey', 'iuran'].forEach(k => {
        form.elements[k].value = m[k] ?? '';
      });
    }
    dlg.showModal();
  }
  addBtn.onclick = () => openForm();

  // Resize opponent logo so it stays safely under Firestore's 1 MB document limit
  async function shrink(file) {
    const img = await createImageBitmap(file);
    try {
      const s = Math.min(1, 160 / Math.max(img.width, img.height));
      const c = document.createElement('canvas');
      c.width = Math.max(1, Math.round(img.width * s));
      c.height = Math.max(1, Math.round(img.height * s));
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      return c.toDataURL('image/png');
    } finally {
      if (img.close) img.close();
    }
  }

  form.onsubmit = async e => {
    e.preventDefault();
    if (!admin || saving || !db) return;

    const data = {};
    ['lawan', 'tanggal', 'jam', 'lapangan', 'jersey'].forEach(k => {
      data[k] = form.elements[k].value.trim();
    });
    const duesNum = Math.round(Number(form.elements.iuran.value));
    if (!data.lawan || !data.tanggal || !Number.isFinite(duesNum) || duesNum < 0) {
      showErr('Please fill in valid match details.');
      return;
    }
    data.iuran = String(duesNum);

    saving = true;
    saveBtn.disabled = true;
    saveBtn.textContent = 'Saving…';
    showErr('');
    try {
      const file = form.elements.logo.files[0];
      data.logo = file ? await shrink(file) : logoData;
      const col = db.collection('matches');
      await (editId ? col.doc(editId) : col.doc()).set(data);
      dlg.close();
    } catch (err) {
      showErr('Could not save. Check connection, logo image, and Firestore Rules.');
    } finally {
      saving = false;
      saveBtn.disabled = false;
      saveBtn.textContent = 'Save';
    }
  };

  function button(text, fn) {
    const b = el('button', text);
    b.type = 'button';
    b.onclick = fn;
    b.style.cssText = 'display:block;width:100%;margin:8px 0;text-align:left';
    return b;
  }

  function team(name, src) {
    const d = el('div', '');
    d.style.cssText = 'flex:1;text-align:center;font-weight:700';
    if (src) {
      const i = document.createElement('img');
      i.src = src;
      i.alt = name + ' logo';
      i.style.cssText = 'display:block;width:72px;height:72px;object-fit:contain;margin:0 auto 6px';
      d.append(i);
    }
    d.append(name);
    return d;
  }

  function render() {
    addBtn.hidden = !admin;
    const m = matches.find(x => x.id === openId);
    if (!m) {
      openId = null;
      const title = el('p', 'Match schedule');
      title.style.fontWeight = '700';
      box.replaceChildren(
        title,
        ...(matches.length
          ? matches.map(x => button('Standard FC vs ' + (x.lawan || 'TBD') + ' ›', () => { openId = x.id; render(); }))
          : [el('p', failed ? 'Could not load schedule.' : 'No matches scheduled.')])
      );
      return;
    }

    const vs = el('div', '');
    vs.style.cssText = 'display:flex;align-items:center;gap:8px;padding:12px 0';
    vs.append(team('Standard FC', 'logo.png'), el('b', 'VS'), team(m.lawan || 'TBD', m.logo));

    const info = [
      ['Date', m.tanggal ? formatDate(m.tanggal) : '-'],
      ['Kick-off', (m.jam || '-') + (m.jam ? ' WIB' : '')],
      ['Venue', m.lapangan || '-'],
      ['Jersey', m.jersey || '-'],
      ['Dues', rp(Number(m.iuran) || 0)]
    ];
    const list = document.createElement('dl');
    info.forEach(([k, v]) => list.append(el('dt', k), el('dd', v)));

    box.replaceChildren(button('‹ Back', () => { openId = null; render(); }), vs, list);

    if (admin) {
      box.append(
        button('Edit', () => openForm(m)),
        button('Delete', async () => {
          if (saving || !confirm('Delete this match?')) return;
          saving = true;
          try {
            await db.doc('matches/' + m.id).delete();
            openId = null;
            render();
          } catch (err) {
            openInfo('Could not delete', 'Check your connection and Firestore Rules.');
          } finally {
            saving = false;
          }
        })
      );
    }
  }

  const oldDraw = draw;
  draw = () => { oldDraw(); render(); };
  render();

  if (db) {
    db.collection('matches').onSnapshot(
      s => {
        matches = s.docs
          .map(d => ({ ...d.data(), id: d.id }))
          .sort((a, b) => (b.tanggal || '').localeCompare(a.tanggal || ''));
        failed = false;
        render();
      },
      () => { failed = true; render(); }
    );
  }
})();
