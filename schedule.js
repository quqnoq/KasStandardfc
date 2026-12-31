// Jadwal pertandingan Standard FC (pakai db, admin, el, $ dari index.html)
(() => {
let matches = [], openId = null, editId = null, logoData = '', failed = false;

const box = el('div', '');
$('about').prepend(box);

const addBtn = el('button', 'Buat pertandingan');
addBtn.type = 'button'; addBtn.hidden = true;
document.querySelector('.entry').append(addBtn);

const dlg = document.createElement('dialog');
const field = (name, label, type = 'text') => `<label>${label}<input name="${name}" type="${type}" required style="width:100%"></label>`;
dlg.innerHTML = '<h2>Pertandingan</h2><form>' +
  field('lawan', 'Nama tim lawan') + field('tanggal', 'Tanggal', 'date') + field('jam', 'Kick off', 'time') +
  field('lapangan', 'Lapangan') + field('jersey', 'Warna jersey') + field('iuran', 'Iuran (Rp)', 'number') +
  '<label>Logo lawan<input name="logo" type="file" accept="image/*" style="width:100%"></label><button>Simpan</button></form><form method="dialog"><button>Batal</button></form>';
document.body.append(dlg);
const form = dlg.querySelector('form');

function openForm(m) {
  $('menu').open = false;
  form.reset();
  editId = m ? m.id : null;
  logoData = m ? m.logo || '' : '';
  if (m) ['lawan', 'tanggal', 'jam', 'lapangan', 'jersey', 'iuran'].forEach(k => form.elements[k].value = m[k]);
  dlg.showModal();
}
addBtn.onclick = () => openForm();

// Logo dikecilkan supaya muat disimpan di Firestore
async function shrink(file) {
  const img = await createImageBitmap(file);
  const s = Math.min(1, 160 / Math.max(img.width, img.height));
  const c = document.createElement('canvas');
  c.width = Math.round(img.width * s); c.height = Math.round(img.height * s);
  c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
  return c.toDataURL('image/png');
}

form.onsubmit = async e => {
  e.preventDefault();
  if (!admin) return;
  const data = {};
  ['lawan', 'tanggal', 'jam', 'lapangan', 'jersey', 'iuran'].forEach(k => data[k] = form.elements[k].value.trim());
  try {
    const file = form.elements.logo.files[0];
    data.logo = file ? await shrink(file) : logoData;
    const col = db.collection('matches');
    await (editId ? col.doc(editId) : col.doc()).set(data);
    dlg.close();
  } catch (err) {
    dlg.close();
    openInfo('Gagal menyimpan', 'Cek koneksi, gambar logo, dan Firestore Rules.');
  }
};

function button(text, fn) {
  const b = el('button', text);
  b.type = 'button'; b.onclick = fn;
  b.style.cssText = 'display:block;width:100%;margin:8px 0;text-align:left';
  return b;
}
function team(name, src) {
  const d = el('div', '');
  d.style.cssText = 'flex:1;text-align:center;font-weight:700';
  if (src) {
    const i = document.createElement('img');
    i.src = src; i.alt = 'Logo ' + name;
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
    box.replaceChildren(el('p', 'Jadwal pertandingan'),
      ...(matches.length ? matches.map(x => button('Standard FC vs ' + x.lawan + ' ›', () => { openId = x.id; render(); }))
        : [el('p', failed ? 'Jadwal gagal dimuat.' : 'Belum ada jadwal.')]));
    return;
  }
  const vs = el('div', '');
  vs.style.cssText = 'display:flex;align-items:center;gap:8px;padding:12px 0';
  vs.append(team('Standard FC', 'logo.png'), el('b', 'VS'), team(m.lawan, m.logo));
  const info = [['Tanggal', formatDate(m.tanggal)], ['Kick off', m.jam + ' WIB'], ['Lapangan', m.lapangan],
    ['Jersey', m.jersey], ['Iuran', rp(Number(m.iuran))]];
  const list = document.createElement('dl');
  info.forEach(([k, v]) => list.append(el('dt', k), el('dd', v)));
  box.replaceChildren(button('‹ Kembali', () => { openId = null; render(); }), vs, list);
  if (admin) box.append(button('Edit', () => openForm(m)), button('Hapus', async () => {
    if (!confirm('Hapus pertandingan ini?')) return;
    try { await db.doc('matches/' + m.id).delete(); }
    catch (err) { openInfo('Gagal menghapus', 'Cek koneksi dan Firestore Rules.'); }
  }));
}

const oldDraw = draw;
draw = () => { oldDraw(); render(); };
render();

if (db) db.collection('matches').onSnapshot(s => {
  matches = s.docs.map(d => ({ ...d.data(), id: d.id })).sort((a, b) => b.tanggal.localeCompare(a.tanggal));
  failed = false; render();
}, () => { failed = true; render(); });
})();
