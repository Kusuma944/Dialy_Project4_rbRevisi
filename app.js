const TAVILY_API_KEY = 'x';
const GROQ_API_KEY = 'x';
const SHEET_ID = 'x';

const COL = {
  nama:       'Nama',
  nim:        'NIM',
  kampus:     'Kampus',
  fakultas:   'Fakultas',
  jurusan:    'Jurusan',
  tahun:      'Tahun Lulus',
  job:        'Pekerjaan',
  perusahaan: 'Perusahaan',
  linkedin:   'LinkedIn',
  instagram:  'Instagram',
  email:      'Email',
};

/* ============================================================
   DATA DEMO — dipakai jika Sheets belum dikonfigurasi
   ============================================================ */
const DEMO_DATA = [
  {
    nama: 'Ahmad Fauzi Rahardjo', nim: '195150201111001',
    fakultas: 'Teknik Informatika', kampus: 'Universitas Brawijaya',
    tahun: '2023', job: 'Backend Engineer', perusahaan: 'Tokopedia',
    linkedin: 'linkedin.com/in/ahmadfauzi', instagram: '',
    email: 'ahmad.fauzi@email.com', verified: true, src: ['sheets','pddikti'],
    webResults: []
  },
  {
    nama: 'Sari Dewi Kusuma', nim: '195150207111025',
    fakultas: 'Sistem Informasi', kampus: 'Universitas Airlangga',
    tahun: '2022', job: 'Data Analyst', perusahaan: 'Gojek',
    linkedin: 'linkedin.com/in/saridewi', instagram: 'instagram.com/saridewi_',
    email: 'sari.dewi@email.com', verified: true, src: ['sheets','pddikti','linkedin'],
    webResults: []
  },
  {
    nama: 'Budi Santoso Wibowo', nim: '195150201111042',
    fakultas: 'Teknik Elektro', kampus: 'ITS Surabaya',
    tahun: '2021', job: 'IoT Engineer', perusahaan: 'Telkom Indonesia',
    linkedin: '', instagram: '',
    email: 'budi.santoso@email.com', verified: true, src: ['sheets'],
    webResults: []
  },
  {
    nama: 'Dian Pratiwi Handoko', nim: '185150201111099',
    fakultas: 'Ilmu Komputer', kampus: 'Universitas Brawijaya',
    tahun: '2022', job: 'Machine Learning Engineer', perusahaan: 'Shopee Indonesia',
    linkedin: 'linkedin.com/in/dianpratiwi', instagram: 'instagram.com/dianpratiwi',
    email: 'dian.p@email.com', verified: true, src: ['sheets','pddikti'],
    webResults: []
  },
];

/* ============================================================
   STATE
   ============================================================ */
let allResults    = [];
let sheetsData    = [];
let sheetsLoaded  = false;

/* ============================================================
   INIT — Load Sheets otomatis saat halaman dibuka (jika ada SHEET_ID)
   ============================================================ */
window.addEventListener('DOMContentLoaded', () => {
  if (SHEET_ID.trim()) loadSheets();
});

/* ============================================================
   LOAD GOOGLE SHEETS
   ============================================================ */
async function loadSheets() {
  try {
    const url = `https://spreadsheets.google.com/feeds/cells/${SHEET_ID.trim()}/1/public/values?alt=json`;
    const res  = await fetch(url);
    if (!res.ok) throw new Error('Gagal akses Sheets');
    const json    = await res.json();
    const entries = json.feed.entry;

    const headers = {};
    entries.forEach(e => {
      if (e['gs:cell'].row === '1')
        headers[e['gs:cell'].col] = e['gs:cell']['$t'];
    });

    const rows = {};
    entries.forEach(e => {
      const { row, col } = e['gs:cell'];
      if (row === '1') return;
      if (!rows[row]) rows[row] = {};
      rows[row][headers[col]] = e['gs:cell']['$t'];
    });

    sheetsData = Object.values(rows).map(r => ({
      nama:       r[COL.nama]       || '',
      nim:        r[COL.nim]        || '',
      kampus:     r[COL.kampus]     || '',
      fakultas:   r[COL.fakultas]   || r[COL.jurusan] || '',
      tahun:      r[COL.tahun]      || '',
      job:        r[COL.job]        || '',
      perusahaan: r[COL.perusahaan] || '',
      linkedin:   r[COL.linkedin]   || '',
      instagram:  r[COL.instagram]  || '',
      email:      r[COL.email]      || '',
      verified:   false,
      src:        ['sheets'],
      webResults: [],
    })).filter(r => r.nama);

    sheetsLoaded = true;
    console.log(`✅ Sheets loaded: ${sheetsData.length} alumni`);
  } catch (err) {
    console.warn('Sheets tidak bisa dimuat, pakai data demo:', err.message);
  }
}

/* ============================================================
   TOGGLE SOURCE CHIP
   ============================================================ */
function toggleSrc(el) { el.classList.toggle('active'); }

function isSrcActive(name) {
  const el = document.querySelector(`.src-chip[data-src="${name}"]`);
  return el ? el.classList.contains('active') : false;
}

/* ============================================================
   MAIN SEARCH
   ============================================================ */
async function doSearch() {
  const q         = val('mainQuery');
  const kampus    = val('filterKampus');
  const fakultas  = val('filterFakultas');
  const tahun     = val('filterTahun');

  if (!q && !kampus && !fakultas && !tahun) {
    showEmpty('Masukkan nama, NIM, kampus, atau fakultas untuk mencari.');
    return;
  }

  showProgress(true, 'Mencari di database alumni...', 10);
  hideResults();

  const dataSource = sheetsLoaded ? sheetsData : DEMO_DATA;

  /* ── 1. Filter dari Sheets / Demo ── */
  let localResults = dataSource.filter(d => {
    const qL = q.toLowerCase();
    const matchQ =
      !q ||
      d.nama.toLowerCase().includes(qL) ||
      d.nim.toLowerCase().includes(qL) ||
      d.kampus.toLowerCase().includes(qL) ||
      d.fakultas.toLowerCase().includes(qL) ||
      d.job.toLowerCase().includes(qL) ||
      d.perusahaan.toLowerCase().includes(qL);
    const matchK = !kampus   || d.kampus.toLowerCase().includes(kampus.toLowerCase());
    const matchF = !fakultas || d.fakultas.toLowerCase().includes(fakultas.toLowerCase());
    const matchT = !tahun    || d.tahun === tahun;
    return matchQ && matchK && matchF && matchT;
  });

  setProgress(30, `Ditemukan ${localResults.length} di database lokal. Menelusuri internet...`);

  /* ── 2. Tavily Web Search ── */
  let tavilyResults = [];
  if (isSrcActive('tavily') && TAVILY_API_KEY.trim()) {
    tavilyResults = await searchTavily(q, kampus, fakultas);
  }

  setProgress(65, 'Menganalisis hasil dengan AI...');

  /* ── 3. Gabungkan ── */
  const combined = mergeResults(localResults, tavilyResults, q);
  allResults = combined;

  setProgress(85, 'Membuat ringkasan cerdas...');

  /* ── 4. Groq AI Summary ── */
  let summary = '';
  if (GROQ_API_KEY.trim()) {
    summary = await getGroqSummary(q, combined, kampus, fakultas);
  } else {
    summary = buildFallbackSummary(q, combined);
  }

  setProgress(100, 'Selesai!');
  setTimeout(() => showProgress(false), 600);

  renderResults(combined, q, summary);
}

/* ============================================================
   TAVILY SEARCH — mencari di internet termasuk LinkedIn, Instagram, dll
   ============================================================ */
async function searchTavily(query, kampus, fakultas) {
  try {
    const searchQuery = [query, kampus, fakultas, 'alumni', 'mahasiswa']
      .filter(Boolean).join(' ');

    const res = await fetch('https://api.tavily.com/search', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        api_key:        TAVILY_API_KEY.trim(),
        query:          searchQuery,
        search_depth:   'advanced',
        include_answer: true,
        max_results:    8,
        include_domains: [
          'linkedin.com',
          'instagram.com',
          'pddikti.kemdiktisaintek.go.id',
          'twitter.com',
          'facebook.com',
          'github.com',
        ],
      }),
    });

    if (!res.ok) throw new Error('Tavily error: ' + res.status);
    const data = await res.json();
    return data.results || [];
  } catch (err) {
    console.warn('Tavily gagal:', err.message);
    return [];
  }
}

/* ============================================================
   GROQ AI SUMMARY
   ============================================================ */
async function getGroqSummary(query, results, kampus, fakultas) {
  try {
    const context = results.slice(0, 5).map(r =>
      `- ${r.nama} | ${r.fakultas} | ${r.kampus} | ${r.tahun} | ${r.job} ${r.perusahaan ? '@ ' + r.perusahaan : ''}`
    ).join('\n');

    const prompt =
      `Kamu adalah asisten pencari alumni universitas. ` +
      `Pengguna mencari: "${query}"${kampus ? ` dari ${kampus}` : ''}${fakultas ? ` jurusan ${fakultas}` : ''}.\n\n` +
      `Hasil yang ditemukan:\n${context || 'Tidak ada data.'}\n\n` +
      `Buat ringkasan singkat (2-3 kalimat) dalam Bahasa Indonesia tentang hasil pencarian ini. ` +
      `Sebutkan berapa alumni ditemukan, jurusan/kampus yang relevan, dan pekerjaan yang umum jika ada. ` +
      `Jika data kosong, sarankan cara pencarian lain.`;

    const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type':  'application/json',
        'Authorization': `Bearer ${GROQ_API_KEY.trim()}`,
      },
      body: JSON.stringify({
        model: 'llama3-8b-8192',
        messages: [{ role: 'user', content: prompt }],
        max_tokens: 200,
        temperature: 0.5,
      }),
    });

    if (!res.ok) throw new Error('Groq error: ' + res.status);
    const data = await res.json();
    return data.choices?.[0]?.message?.content || '';
  } catch (err) {
    console.warn('Groq gagal:', err.message);
    return buildFallbackSummary(query, results);
  }
}

/* ============================================================
   FALLBACK SUMMARY (jika tidak ada Groq key)
   ============================================================ */
function buildFallbackSummary(query, results) {
  if (!results.length)
    return `Tidak ada alumni ditemukan untuk pencarian "${query}". Coba kata kunci lain atau tambahkan API key Tavily untuk pencarian internet.`;

  const verified = results.filter(r => r.verified).length;
  const jobs     = [...new Set(results.map(r => r.job).filter(Boolean))].slice(0, 3);

  return `Ditemukan ${results.length} alumni untuk pencarian "${query}". ` +
    (verified ? `${verified} data terverifikasi via PDDikti. ` : '') +
    (jobs.length ? `Pekerjaan umum: ${jobs.join(', ')}.` : '') +
    (!TAVILY_API_KEY.trim() ? ' Tambahkan Tavily API Key untuk mencari LinkedIn & Instagram secara otomatis.' : '');
}

/* ============================================================
   MERGE — gabungkan hasil lokal + Tavily
   ============================================================ */
function mergeResults(localArr, tavilyArr, query) {
  const merged = [...localArr];

  // Tambahkan web results ke masing-masing alumni yang relevan
  merged.forEach(alum => {
    alum.webResults = tavilyArr.filter(t => {
      const text = (t.title + ' ' + t.content).toLowerCase();
      return alum.nama.split(' ').some(word => word.length > 3 && text.includes(word.toLowerCase()));
    });

    // Update LinkedIn/Instagram dari web jika kosong
    alum.webResults.forEach(wr => {
      if (!alum.linkedin && wr.url && wr.url.includes('linkedin.com'))
        alum.linkedin = wr.url;
      if (!alum.instagram && wr.url && wr.url.includes('instagram.com'))
        alum.instagram = wr.url;
    });
  });

  // Jika ada web results yang tidak match alumni manapun, buat card "web result"
  const matchedUrls = new Set(merged.flatMap(a => a.webResults.map(w => w.url)));
  const unmatchedWeb = tavilyArr
    .filter(t => !matchedUrls.has(t.url))
    .map(t => ({
      nama:       extractNameFromWeb(t) || 'Hasil Web',
      nim:        '',
      kampus:     extractFieldFromText(t.content, ['universitas','institut','kampus','college']) || '',
      fakultas:   extractFieldFromText(t.content, ['teknik','ekonomi','hukum','kedokteran','ilmu']) || '',
      tahun:      extractYear(t.content) || '',
      job:        extractFieldFromText(t.content, ['engineer','developer','manager','analyst','designer','director']) || '',
      perusahaan: '',
      linkedin:   t.url.includes('linkedin.com')  ? t.url : '',
      instagram:  t.url.includes('instagram.com') ? t.url : '',
      email:      '',
      verified:   false,
      src:        ['web'],
      webResults: [t],
    }));

  return [...merged, ...unmatchedWeb];
}

/* ============================================================
   HELPERS — extract info dari teks web
   ============================================================ */
function extractNameFromWeb(result) {
  const title = result.title || '';
  // Ambil kata pertama yang huruf kapital (kemungkinan nama)
  const match = title.match(/^([A-Z][a-z]+ [A-Z][a-z]+)/);
  return match ? match[1] : title.split('|')[0].split('-')[0].trim();
}

function extractFieldFromText(text, keywords) {
  if (!text) return '';
  const lower = text.toLowerCase();
  for (const kw of keywords) {
    const idx = lower.indexOf(kw);
    if (idx !== -1) {
      return text.slice(Math.max(0, idx - 4), idx + 30).replace(/[\n\r]/g, ' ').trim();
    }
  }
  return '';
}

function extractYear(text) {
  if (!text) return '';
  const match = text.match(/\b(20[0-2][0-9])\b/);
  return match ? match[1] : '';
}

/* ============================================================
   RENDER RESULTS
   ============================================================ */
function renderResults(results, query, summary) {
  // AI Summary
  if (summary) {
    document.getElementById('aiAnswer').style.display    = 'block';
    document.getElementById('aiAnswerText').textContent  = summary;
  }

  // Meta
  const meta = document.getElementById('resultsMeta');
  meta.style.display = results.length ? 'flex' : 'none';
  document.getElementById('resultsCount').innerHTML =
    `Menampilkan <strong>${results.length}</strong> hasil`;

  // Empty
  document.getElementById('emptyState').style.display = results.length ? 'none' : 'block';
  if (!results.length) {
    document.getElementById('emptyState').innerHTML =
      `<div class="empty-glyph">◎</div><div class="empty-msg">Tidak ada hasil untuk "<strong>${escH(query)}</strong>".</div>`;
  }

  // Cards
  const list = document.getElementById('resultsList');
  list.innerHTML = results.map((d, i) => buildCard(d, i)).join('');
}

function buildCard(d, i) {
  const isWeb = d.src && d.src.includes('web') && !d.nim;
  const srcDots = [
    d.src?.includes('sheets')   ? `<div class="sdot" style="background:#4ade80" title="Google Sheets"></div>` : '',
    d.src?.includes('pddikti')  ? `<div class="sdot" style="background:#60a5fa" title="PDDikti"></div>` : '',
    d.src?.includes('linkedin') ? `<div class="sdot" style="background:#818cf8" title="LinkedIn"></div>` : '',
    d.src?.includes('web')      ? `<div class="sdot" style="background:#00e5b0" title="Web"></div>` : '',
  ].join('');

  return `
  <div class="acard" onclick="openModal(${i})">
    <div class="acard-top">
      <div class="avatar">${getInitials(d.nama)}</div>
      <div class="acard-info">
        <div class="acard-name">
          ${escH(d.nama)}
          ${d.verified ? '<span class="vbadge">✓ PDDikti</span>' : ''}
          ${isWeb ? '<span class="vbadge" style="color:#00e5b0;border-color:rgba(0,229,176,.3)">🌐 Web</span>' : ''}
        </div>
        ${d.nim ? `<div class="acard-nim">${escH(d.nim)}</div>` : ''}
        <div class="acard-meta">
          ${d.kampus   ? `<span>🏫 ${escH(d.kampus)}</span>` : ''}
          ${d.tahun    ? `<span>📅 ${escH(d.tahun)}</span>`  : ''}
        </div>
      </div>
      <div class="acard-right">
        <div class="tags">
          ${d.fakultas ? `<span class="tag tag-f">${escH(d.fakultas)}</span>` : ''}
          ${d.tahun    ? `<span class="tag tag-y">${escH(d.tahun)}</span>`    : ''}
        </div>
        <div class="src-dots">${srcDots}</div>
      </div>
    </div>
    <div class="acard-bottom">
      <div class="job-text">
        ${d.job ? `💼 <strong>${escH(d.job)}</strong>${d.perusahaan ? ' @ ' + escH(d.perusahaan) : ''}` : '<span style="color:var(--txt2)">Pekerjaan tidak diketahui</span>'}
      </div>
      <a class="btn-sm btn-pddikti"
         href="https://pddikti.kemdiktisaintek.go.id/search/${encodeURIComponent(d.nama)}"
         target="_blank" onclick="event.stopPropagation()">🎓 PDDikti</a>
      ${d.linkedin  ? `<a class="btn-sm btn-linkedin" href="${ensureHttp(d.linkedin)}"  target="_blank" onclick="event.stopPropagation()">💼 LinkedIn</a>`  : ''}
      ${d.instagram ? `<a class="btn-sm btn-web"      href="${ensureHttp(d.instagram)}" target="_blank" onclick="event.stopPropagation()">📸 Instagram</a>` : ''}
      <button class="btn-sm btn-detail">Detail →</button>
    </div>
  </div>`;
}

/* ============================================================
   MODAL DETAIL
   ============================================================ */
function openModal(i) {
  const d = allResults[i];

  const webSection = d.webResults && d.webResults.length > 0
    ? `<hr class="modal-hr"/>
       <div class="modal-ai-label">🌐 Hasil dari Internet</div>
       <div class="web-results">
         ${d.webResults.slice(0, 4).map(w => `
           <div class="web-result-item">
             <div class="web-result-title">
               <a href="${escH(w.url)}" target="_blank" style="color:var(--accent);text-decoration:none;">
                 ${escH(w.title || w.url)}
               </a>
             </div>
             <div class="web-result-url">${escH(w.url)}</div>
             <div class="web-result-snippet">${escH((w.content || '').slice(0, 160))}...</div>
           </div>
         `).join('')}
       </div>`
    : '';

  document.getElementById('modalContent').innerHTML = `
    <div class="modal-avatar">${getInitials(d.nama)}</div>
    <div class="modal-name">
      ${escH(d.nama)}
      ${d.verified ? '<span class="vbadge">✓ PDDikti</span>' : ''}
    </div>
    ${d.nim ? `<div class="modal-nim">NIM: ${escH(d.nim)}</div>` : '<div class="modal-nim" style="color:var(--txt2)">NIM tidak tersedia</div>'}

    <div class="detail-grid">
      <div><div class="dkey">Kampus</div><div class="dval">${escH(d.kampus) || '-'}</div></div>
      <div><div class="dkey">Fakultas</div><div class="dval">${escH(d.fakultas) || '-'}</div></div>
      <div><div class="dkey">Tahun Lulus</div><div class="dval">${escH(d.tahun) || '-'}</div></div>
      <div><div class="dkey">Email</div><div class="dval small">${escH(d.email) || '-'}</div></div>
      <div><div class="dkey">Pekerjaan</div><div class="dval yellow">${escH(d.job) || '-'}</div></div>
      <div><div class="dkey">Perusahaan</div><div class="dval">${escH(d.perusahaan) || '-'}</div></div>
    </div>

    <div class="modal-links">
      <a class="btn-sm btn-pddikti"
         href="https://pddikti.kemdiktisaintek.go.id/search/${encodeURIComponent(d.nama)}"
         target="_blank">🎓 Lihat di PDDikti</a>
      ${d.linkedin  ? `<a class="btn-sm btn-linkedin" href="${ensureHttp(d.linkedin)}"  target="_blank">💼 LinkedIn</a>`  : ''}
      ${d.instagram ? `<a class="btn-sm btn-web"      href="${ensureHttp(d.instagram)}" target="_blank">📸 Instagram</a>` : ''}
    </div>

    ${webSection}

    <hr class="modal-hr"/>
    <div class="modal-ai">
      <div class="modal-ai-label">🤖 AI SUMMARY</div>
      <div class="modal-ai-text">
        ${escH(d.nama)} adalah alumni ${escH(d.fakultas) || 'jurusan tidak diketahui'}
        dari ${escH(d.kampus) || 'kampus tidak diketahui'}
        ${d.tahun ? 'angkatan ' + escH(d.tahun) : ''}.
        ${d.job ? 'Saat ini bekerja sebagai ' + escH(d.job) + (d.perusahaan ? ' di ' + escH(d.perusahaan) : '') + '.' : ''}
        ${d.verified ? 'Data telah terverifikasi melalui PDDikti.' : 'Data bersumber dari spreadsheet kampus.'}
        ${d.webResults?.length ? `Ditemukan ${d.webResults.length} referensi tambahan dari internet.` : ''}
      </div>
    </div>
  `;

  document.getElementById('modalBg').classList.add('show');
}

function closeModal(e) {
  if (e.target === document.getElementById('modalBg')) closeModalDirect();
}
function closeModalDirect() {
  document.getElementById('modalBg').classList.remove('show');
}

/* ============================================================
   SORT
   ============================================================ */
function sortResults(by) {
  let sorted = [...allResults];
  if (by === 'name') sorted.sort((a, b) => (a.nama||'').localeCompare(b.nama||''));
  if (by === 'year') sorted.sort((a, b) => (b.tahun||0) - (a.tahun||0));
  const list = document.getElementById('resultsList');
  list.innerHTML = sorted.map((d, i) => buildCard(d, i)).join('');
  // re-bind allResults order for modal
  allResults = sorted;
}

/* ============================================================
   PROGRESS HELPERS
   ============================================================ */
function showProgress(show, msg = '', pct = 0) {
  const wrap = document.getElementById('progressWrap');
  wrap.style.display = show ? 'block' : 'none';
  if (show) setProgress(pct, msg);
}
function setProgress(pct, msg) {
  document.getElementById('progressBar').style.width = pct + '%';
  document.getElementById('progressSteps').textContent = msg;
}
function hideResults() {
  document.getElementById('aiAnswer').style.display    = 'none';
  document.getElementById('resultsMeta').style.display = 'none';
  document.getElementById('resultsList').innerHTML     = '';
  document.getElementById('emptyState').style.display  = 'none';
}
function showEmpty(msg) {
  hideResults();
  const el = document.getElementById('emptyState');
  el.style.display = 'block';
  el.innerHTML = `<div class="empty-glyph">◎</div><div class="empty-msg">${msg}</div>`;
}

/* ============================================================
   UTILITIES
   ============================================================ */
function val(id) { return (document.getElementById(id)?.value || '').trim(); }

function getInitials(name) {
  if (!name) return '?';
  return name.split(' ').slice(0, 2).map(w => w[0] || '').join('').toUpperCase();
}

function escH(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g,'&amp;').replace(/</g,'&lt;')
    .replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}

function ensureHttp(url) {
  if (!url) return '#';
  return url.startsWith('http') ? url : 'https://' + url;
}

/* ============================================================
   KEYBOARD
   ============================================================ */
document.addEventListener('keydown', e => {
  if (e.key === 'Enter')  doSearch();
  if (e.key === 'Escape') closeModalDirect();
});
