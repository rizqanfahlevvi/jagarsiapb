// Fungsi Vercel: daftar tab Google Sheets yang dipublikasikan ke web (nama + gid).
// Dibaca dari halaman "pubhtml" milik Sheets di sisi server (browser tidak bisa membacanya langsung karena CORS).
// Hanya membaca id publikasi di bawah ini, tidak menerima alamat dari luar. Samakan dengan PUB di app.js bila berganti.
const PUB = '2PACX-1vSCuGxy85osaiolY0BVCovhO3oRBHrrSSId1kVtq3-BHU_cmUfk7Qm7bt7l1RZ3u2TmxvpDInq-Q_XM';
const dec = s => s
  .replace(/\\x([0-9a-f]{2})/gi, (_, x) => String.fromCharCode(parseInt(x, 16)))
  .replace(/\\u([0-9a-f]{4})/gi, (_, x) => String.fromCharCode(parseInt(x, 16)))
  .replace(/\\\//g, '/').replace(/&amp;/g, '&').replace(/&#39;/g, "'").replace(/&quot;/g, '"').trim();
module.exports = async (req, res) => {
  try {
    const ac = new AbortController(), tm = setTimeout(() => ac.abort(), 8000);
    const r = await fetch(`https://docs.google.com/spreadsheets/d/e/${PUB}/pubhtml`, { signal: ac.signal, headers: { 'user-agent': 'Mozilla/5.0 (jadwal-jaga)' } });
    clearTimeout(tm);
    if (!r.ok) throw new Error('HTTP ' + r.status);
    const h = await r.text(), tabs = [], seen = new Set();
    const add = (name, gid) => { if (gid && !seen.has(gid) && name) { seen.add(gid); tabs.push([dec(name), Number(gid)]) } };
    for (const m of h.matchAll(/name:\s*"((?:[^"\\]|\\.)*)"[^}]*?gid:\s*"(\d+)"/g)) add(m[1], m[2]);
    if (!tabs.length) for (const m of h.matchAll(/id="sheet-button-(\d+)"[^>]*>(?:\s*<[^>]+>)*\s*([^<]+)</g)) add(m[2], m[1]);
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.setHeader('Cache-Control', 's-maxage=300, stale-while-revalidate=3600');
    res.status(200).send(JSON.stringify({ tabs }));
  } catch (e) {
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.status(502).send(JSON.stringify({ tabs: [], error: String((e && e.message) || e) }));
  }
};
