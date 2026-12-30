// Pasang di spreadsheet: Ekstensi > Apps Script.
// Project Settings > Script Properties: TOKEN = kata sandi panjang buatan sendiri.
const EXTRA = ['Status Lapor', 'Tanggal Lapor', 'Catatan Diskusi'];
const MAP = {
  belum: ['Belum', ''], proses: ['Berjalan', ''], tertunda: ['Tertunda', ''],
  selesai: ['Selesai', 'Belum dilaporkan'], dilapor: ['Selesai', 'Sudah dilaporkan']
};

function doPost(e) {
  try {
    const req = JSON.parse(e.postData.contents);
    const token = PropertiesService.getScriptProperties().getProperty('TOKEN');
    if (!token || req.token !== token) throw new Error('Token salah');
    if (req.action === 'update') update(req);
    return out({ ok: true, data: read() });
  } catch (err) {
    return out({ ok: false, error: err.message });
  }
}
const out = o => ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);

function sheet() {
  const s = SpreadsheetApp.getActive().getSheetByName('Gantt');
  if (s.getMaxColumns() < 27) s.insertColumnsAfter(s.getMaxColumns(), 27 - s.getMaxColumns());
  s.getRange('Y4:AA4').setValues([EXTRA]); // kolom Y, Z, AA
  return s;
}

function read() {
  const s = sheet();
  const rows = s.getRange(4, 1, s.getLastRow() - 3, 27).getDisplayValues();
  const weeks = rows.shift().slice(6, 24);
  const items = [];
  let group = '';
  rows.forEach(r => {
    if (r[0] && !r[2]) { group = r[0]; return; }
    if (!r[0] || r[2] === '') return;
    let status = { Berjalan: 'proses', Tertunda: 'tertunda', Selesai: 'selesai' }[r[5]] || 'belum';
    if (status === 'selesai' && r[24] === 'Sudah dilaporkan') status = 'dilapor';
    items.push({ group, code: r[0], name: r[1], start: +r[2], end: +r[3], dep: r[4], status, date: r[25], note: r[26] });
  });
  return { weeks, items };
}

function update(req) {
  const m = MAP[req.status];
  if (!m) throw new Error('Status tidak dikenal');
  const reported = req.status === 'dilapor';
  if (reported && !/^\d{4}-\d{2}-\d{2}$/.test(req.date)) throw new Error('Isi tanggal lapor');
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const s = sheet();
    const codes = s.getRange(1, 1, s.getLastRow(), 1).getDisplayValues().map(r => r[0]);
    const row = codes.indexOf(req.code) + 1;
    if (row < 5) throw new Error('Kode tidak ditemukan');
    // cegah catatan yang diawali "=" dibaca sebagai rumus
    let note = String(req.note || '').slice(0, 5000);
    if (/^[=+\-@]/.test(note)) note = "'" + note;
    s.getRange(row, 6).setValue(m[0]);
    s.getRange(row, 25).setValue(m[1]);
    // tanggal & catatan lama dipertahankan bila status diubah lagi
    if (reported) {
      s.getRange(row, 26, 1, 2).setNumberFormat('@').setValues([[req.date, note]]);
      const ss = SpreadsheetApp.getActive();
      const log = ss.getSheetByName('Log Laporan') || ss.insertSheet('Log Laporan');
      if (!log.getLastRow()) log.appendRow(['Disimpan', 'Kode', 'Tanggal Lapor', 'Catatan']);
      log.appendRow([new Date(), req.code, req.date, note]);
    }
  } finally { lock.releaseLock(); }
}
