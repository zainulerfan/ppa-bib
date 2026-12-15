/**
 * Standalone Local Backend Server (Zero Dependencies)
 * Menggunakan modul bawaan Node.js 'http' agar aplikasi dapat langsung diuji
 * di lingkungan lokal tanpa perlu setup database eksternal.
 */

const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const PORT = 8000;
const TOKEN_SECRET = process.env.PPA_TOKEN_SECRET || 'ppa_bib_applicant_secret_2026';
const revokedTokens = new Set();
const SPDK_STORAGE_DIR = path.join(__dirname, '..', 'storage', 'app', 'private', 'spdk');
const SPDK_META_PATH = path.join(SPDK_STORAGE_DIR, 'metadata.json');
const APPLICANT_DOCS_DIR = path.join(__dirname, '..', 'storage', 'app', 'private', 'applicants');
const MCU_FOLLOWUP_STORE_PATH = path.join(__dirname, '..', 'storage', 'app', 'private', 'mcu_followup_store.json');
const LIFECYCLE_STORE_PATH = path.join(__dirname, '..', 'storage', 'app', 'private', 'internship_lifecycle_store.json');
const EXTRA_APPLICANTS_PATH = path.join(__dirname, '..', 'storage', 'app', 'private', 'registered_applicants.json');
const APPLICANTS_STORE_PATH = path.join(__dirname, '..', 'storage', 'app', 'private', 'applicants_store.json');
const MAX_SPDK_BYTES = 10 * 1024 * 1024; // 10 MB
const MAX_APPLICANT_DOC_BYTES = 5 * 1024 * 1024; // 5 MB

function readJsonStore(filePath, fallback) {
  try {
    if (!fs.existsSync(filePath)) return fallback;
    return JSON.parse(fs.readFileSync(filePath, 'utf8')) ?? fallback;
  } catch {
    return fallback;
  }
}

function writeJsonStore(filePath, data) {
  const dir = path.dirname(filePath);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  const tmpPath = `${filePath}.${process.pid}.${Date.now()}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(data, null, 2), 'utf8');
  fs.renameSync(tmpPath, filePath);
}

function persistApplicantsState() {
  writeJsonStore(APPLICANTS_STORE_PATH, applicants);
}

function defaultLifecycle() {
  return {
    lifecycle_status: 'SELECTION', // 'SELECTION' | 'ACTIVE_INTERN' | 'COMPLETED_ALUMNI'
    acceptance: null,
    placement: null,
    completion: null,
    internship_history: [],
  };
}

function getApplicantLifecycle(applicant) {
  const store = readJsonStore(LIFECYCLE_STORE_PATH, {});
  return store[applicant.id] || applicant.lifecycle || defaultLifecycle();
}

function saveApplicantLifecycle(applicant, data) {
  applicant.lifecycle = data;
  const store = readJsonStore(LIFECYCLE_STORE_PATH, {});
  store[applicant.id] = data;
  writeJsonStore(LIFECYCLE_STORE_PATH, store);
}

function persistRegisteredApplicant(newApplicant) {
  const list = readJsonStore(EXTRA_APPLICANTS_PATH, []);
  const filtered = list.filter((a) => a.id !== newApplicant.id && a.nik !== newApplicant.nik);
  filtered.unshift(newApplicant);
  writeJsonStore(EXTRA_APPLICANTS_PATH, filtered);
  persistApplicantsState();
}

function defaultMcuFollowup() {
  return {
    first_mcu_result: 'NOT_DONE', // 'NOT_DONE' | 'SAFE' | 'NEEDS_FOLLOWUP'
    followup_status: 'NONE', // 'NONE' | 'REQUIRED' | 'SUBMITTED' | 'REVISION_REQUIRED' | 'APPROVED'
    instructions: '',
    deadline: '',
    admin_review_notes: '',
    applicant_notes: '',
    active_document: null,
    history: [],
  };
}

function readMcuFollowupStore() {
  try {
    if (!fs.existsSync(MCU_FOLLOWUP_STORE_PATH)) return {};
    return JSON.parse(fs.readFileSync(MCU_FOLLOWUP_STORE_PATH, 'utf8')) || {};
  } catch {
    return {};
  }
}

function writeMcuFollowupStore(store) {
  const dir = path.dirname(MCU_FOLLOWUP_STORE_PATH);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(MCU_FOLLOWUP_STORE_PATH, JSON.stringify(store, null, 2), 'utf8');
}

function getApplicantMcuFollowup(applicant) {
  const store = readMcuFollowupStore();
  return store[applicant.id] || applicant.mcu_followup || defaultMcuFollowup();
}

function saveApplicantMcuFollowup(applicant, data) {
  applicant.mcu_followup = data;
  const store = readMcuFollowupStore();
  store[applicant.id] = data;
  writeMcuFollowupStore(store);
}

function ensureApplicantDocDir(applicantId) {
  const dir = path.join(APPLICANT_DOCS_DIR, String(applicantId));
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  return dir;
}

function validateApplicantPdfBuffer(parsedFile) {
  if (!parsedFile || !parsedFile.fileBuffer || parsedFile.fileBuffer.length === 0) {
    return { ok: false, status: 400, detail: "File dokumen PDF wajib diunggah." };
  }
  if (parsedFile.fileBuffer.length > MAX_APPLICANT_DOC_BYTES) {
    return { ok: false, status: 413, detail: "Ukuran file melebihi batas maksimal 5 MB." };
  }
  const lowerName = parsedFile.filename.toLowerCase();
  if (!lowerName.endsWith('.pdf')) {
    return { ok: false, status: 400, detail: "Format berkas tidak valid. Hanya dokumen berformat PDF (.pdf) yang diperbolehkan." };
  }
  if (parsedFile.contentType && parsedFile.contentType !== 'application/pdf') {
    return { ok: false, status: 400, detail: "Tipe MIME berkas tidak valid. Gunakan file application/pdf." };
  }
  const magic = parsedFile.fileBuffer.subarray(0, 5).toString('ascii');
  if (magic !== '%PDF-') {
    return { ok: false, status: 400, detail: "Konten file bukan dokumen PDF yang valid." };
  }
  return { ok: true };
}

function readApplicantDocumentBuffer(applicantId, doc) {
  if (doc.stored_filename) {
    const fullPath = path.join(APPLICANT_DOCS_DIR, String(applicantId), doc.stored_filename);
    if (fs.existsSync(fullPath)) {
      return fs.readFileSync(fullPath);
    }
  }
  // Fallback PDF valid untuk data pre-seeded yang belum memiliki file fisik
  return Buffer.from(
    `%PDF-1.4\n1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj\n2 0 obj << /Type /Pages /Kids [3 0 R] /Count 1 >> endobj\n3 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] >> endobj\n%% Dokumen ${doc.doc_type}: ${doc.original_filename}\n%%EOF\n`,
    'ascii'
  );
}

function ensureSpdkDir() {
  if (!fs.existsSync(SPDK_STORAGE_DIR)) {
    fs.mkdirSync(SPDK_STORAGE_DIR, { recursive: true });
  }
}

function readSpdkMetadata() {
  try {
    if (!fs.existsSync(SPDK_META_PATH)) return null;
    const raw = fs.readFileSync(SPDK_META_PATH, 'utf8');
    const meta = JSON.parse(raw);
    if (!meta || !meta.active || !meta.stored_filename) return null;
    const fullPath = path.join(SPDK_STORAGE_DIR, meta.stored_filename);
    if (!fs.existsSync(fullPath)) return null;
    return meta;
  } catch {
    return null;
  }
}

function writeSpdkMetadata(meta) {
  ensureSpdkDir();
  fs.writeFileSync(SPDK_META_PATH, JSON.stringify(meta, null, 2), 'utf8');
}

function isAdminToken(token) {
  return Boolean(token && token.startsWith('demo_jwt_ppa_bib_token_'));
}

function requireAdminAuth(req, res) {
  const token = getBearerToken(req);
  if (!token) {
    res.writeHead(401, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ detail: "Autentikasi Admin HC diperlukan." }));
    return false;
  }
  const applicantPayload = verifyToken(token);
  if (applicantPayload && applicantPayload.role === 'APPLICANT') {
    res.writeHead(403, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ detail: "Akses ditolak. Endpoint ini khusus untuk role HR_ADMIN." }));
    return false;
  }
  if (!isAdminToken(token)) {
    res.writeHead(401, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ detail: "Token Admin HC tidak valid atau telah berakhir." }));
    return false;
  }
  return true;
}

function parseMultipartFileBuffer(rawBuffer, contentTypeHeader) {
  const ct = String(contentTypeHeader || '');
  const boundaryMatch = ct.match(/boundary=(?:"([^"]+)"|([^;\s]+))/i);
  if (!boundaryMatch) return null;
  const boundary = boundaryMatch[1] || boundaryMatch[2];
  const boundaryBuf = Buffer.from(`--${boundary}`);
  const headerSep = Buffer.from('\r\n\r\n');

  let pos = rawBuffer.indexOf(boundaryBuf);
  while (pos !== -1) {
    const partStart = pos + boundaryBuf.length;
    if (rawBuffer.subarray(partStart, partStart + 2).toString() === '--') break;
    const nextBoundary = rawBuffer.indexOf(boundaryBuf, partStart);
    if (nextBoundary === -1) break;

    const part = rawBuffer.subarray(partStart + 2, nextBoundary - 2); // strip leading/trailing CRLF
    const sepIdx = part.indexOf(headerSep);
    if (sepIdx !== -1) {
      const headersText = part.subarray(0, sepIdx).toString('utf8');
      const fileNameMatch = headersText.match(/filename="([^"]+)"/i);
      if (fileNameMatch) {
        const mimeMatch = headersText.match(/Content-Type:\s*([^\r\n;]+)/i);
        const fileBuffer = part.subarray(sepIdx + 4);
        return {
          filename: path.basename(fileNameMatch[1].trim()),
          contentType: mimeMatch ? mimeMatch[1].trim().toLowerCase() : '',
          fileBuffer,
        };
      }
    }
    pos = nextBoundary;
  }
  return null;
}

function validateSpdkPdfBuffer(parsedFile) {
  if (!parsedFile || !parsedFile.fileBuffer || parsedFile.fileBuffer.length === 0) {
    return { ok: false, status: 400, detail: "File dokumen SPDK wajib diunggah." };
  }
  if (parsedFile.fileBuffer.length > MAX_SPDK_BYTES) {
    return { ok: false, status: 413, detail: "Ukuran file melebihi batas maksimal 10 MB." };
  }
  const lowerName = parsedFile.filename.toLowerCase();
  if (!lowerName.endsWith('.pdf')) {
    return { ok: false, status: 400, detail: "Format berkas tidak valid. Hanya dokumen berformat PDF (.pdf) yang diperbolehkan." };
  }
  if (parsedFile.contentType && parsedFile.contentType !== 'application/pdf') {
    return { ok: false, status: 400, detail: "Tipe MIME berkas tidak valid. Gunakan file application/pdf." };
  }
  // Validasi konten PDF berdasarkan magic bytes (%PDF-)
  const magic = parsedFile.fileBuffer.subarray(0, 5).toString('ascii');
  if (magic !== '%PDF-') {
    return { ok: false, status: 400, detail: "Konten file bukan dokumen PDF yang valid." };
  }
  return { ok: true };
}

function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(String(password), salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

function verifyPassword(password, storedHash) {
  if (!storedHash || !storedHash.includes(':')) return false;
  const [salt, keyHex] = storedHash.split(':');
  const derived = crypto.scryptSync(String(password), salt, 64);
  const keyBuf = Buffer.from(keyHex, 'hex');
  if (derived.length !== keyBuf.length) return false;
  return crypto.timingSafeEqual(derived, keyBuf);
}

function signToken(payload) {
  const data = Buffer.from(JSON.stringify({ ...payload, exp: Date.now() + 12 * 60 * 60 * 1000 })).toString('base64url');
  const sig = crypto.createHmac('sha256', TOKEN_SECRET).update(data).digest('base64url');
  return `${data}.${sig}`;
}

function verifyToken(token) {
  if (!token || revokedTokens.has(token)) return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [data, sig] = parts;
  const expected = crypto.createHmac('sha256', TOKEN_SECRET).update(data).digest('base64url');
  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expected);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) return null;
  try {
    const payload = JSON.parse(Buffer.from(data, 'base64url').toString('utf8'));
    if (payload.exp && Date.now() > payload.exp) return null;
    return payload;
  } catch {
    return null;
  }
}

function getBearerToken(req) {
  const auth = req.headers.authorization || '';
  if (!auth.startsWith('Bearer ')) return null;
  return auth.slice(7).trim();
}

function sanitizeApplicant(applicant) {
  if (!applicant) return null;
  const { password_hash, ...safe } = applicant;
  const lc = getApplicantLifecycle(applicant);
  return {
    ...safe,
    mcu_followup: getApplicantMcuFollowup(applicant),
    lifecycle_status: lc.lifecycle_status,
    acceptance: lc.acceptance,
    placement: lc.placement,
    completion: lc.completion,
    internship_history: lc.internship_history || [],
  };
}

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email || '').trim().toLowerCase());
}

// Data Dummy 6 Kandidat yang tersebar di Tahap A hingga F
let applicants = [
  {
    id: "e1a12345-0001-4000-8000-000000000001",
    name: "Ahmad Fauzan Pratama",
    nik: "6371012345670001",
    whatsapp_number: "081234567801",
    institution: "Universitas Lambung Mangkurat (ULM)",
    major: "Teknik Pertambangan",
    domicile: "Simpang Empat, Tanah Bumbu",
    is_local: true,
    current_stage: "STAGE_A_SCREENING",
    screening_status: "TERKIRIM",
    briefing_attended: false,
    mcu_status: "SCHEDULED",
    mine_permit_status: "PENDING",
    documents: [],
    stage_histories: [
      { from_stage: "STAGE_A_SCREENING", to_stage: "STAGE_A_SCREENING", notes: "Kandidat mengirim berkas pendaftaran melalui portal publik.", transition_at: "2026-11-15T08:30:00.000Z" }
    ],
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: "e1a12345-0002-4000-8000-000000000002",
    name: "Siti Nurhaliza Putri",
    nik: "6371012345670002",
    whatsapp_number: "081234567802",
    institution: "Politeknik Negeri Banjarmasin (Poliban)",
    major: "Teknik Mesin Otomotif",
    domicile: "Batulicin, Tanah Bumbu",
    is_local: true,
    current_stage: "STAGE_B_BRIEFING",
    screening_status: "DONE",
    briefing_date: "2026-11-18",
    briefing_attended: false,
    briefing_notes: "Dijadwalkan Briefing K3 Tambang sesi pagi di Learning Center PPA.",
    mcu_status: "SCHEDULED",
    mine_permit_status: "PENDING",
    documents: [
      { id: "doc-ktp-1", doc_type: "KTP", original_filename: "KTP_Siti_Nurhaliza.pdf", file_size_bytes: 420000, uploaded_at: "2026-11-14T10:00:00.000Z" }
    ],
    stage_histories: [
      { from_stage: "STAGE_A_SCREENING", to_stage: "STAGE_A_SCREENING", notes: "Pendaftaran awal.", transition_at: "2026-11-12T09:00:00.000Z" },
      { from_stage: "STAGE_A_SCREENING", to_stage: "STAGE_B_BRIEFING", notes: "Berkas lolos screening awal, dilanjutkan ke briefing K3.", transition_at: "2026-11-14T14:20:00.000Z" }
    ],
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: "e1a12345-0003-4000-8000-000000000003",
    name: "Budi Santoso",
    nik: "3201012345670003",
    whatsapp_number: "081234567803",
    institution: "Institut Teknologi Bandung (ITB)",
    major: "Teknik Geologi",
    domicile: "Bandung, Jawa Barat",
    is_local: false,
    current_stage: "STAGE_C_MCU",
    screening_status: "DONE",
    briefing_attended: true,
    briefing_date: "2026-11-10",
    mcu_date: "2026-11-14",
    mcu_location: "Klinik Tirta Medical Centre Batulicin",
    mcu_status: "FIT_TO_WORK",
    mcu_review_notes: "Hasil rontgen thorax dan spirometri normal. Layak bekerja di lingkungan tambang terbuka batubara.",
    mine_permit_status: "PENDING",
    documents: [
      { id: "doc-cv-1", doc_type: "CV", original_filename: "CV_Budi_Santoso_ITB.pdf", file_size_bytes: 580000, uploaded_at: "2026-11-10T11:00:00.000Z" }
    ],
    stage_histories: [
      { from_stage: "STAGE_A_SCREENING", to_stage: "STAGE_A_SCREENING", notes: "Pendaftaran awal.", transition_at: "2026-11-09T08:00:00.000Z" },
      { from_stage: "STAGE_A_SCREENING", to_stage: "STAGE_B_BRIEFING", notes: "Screening selesai.", transition_at: "2026-11-10T10:00:00.000Z" },
      { from_stage: "STAGE_B_BRIEFING", to_stage: "STAGE_C_MCU", notes: "Briefing dihadiri, rujukan MCU diterbitkan.", transition_at: "2026-11-13T16:00:00.000Z" }
    ],
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: "e1a12345-0004-4000-8000-000000000004",
    name: "Dewi Anggraini",
    nik: "6371012345670004",
    whatsapp_number: "081234567804",
    institution: "SMK Negeri 1 Simpang Empat",
    major: "Teknik Alat Berat (TAB)",
    domicile: "Kusan Hilir, Tanah Bumbu",
    is_local: true,
    current_stage: "STAGE_D_REGISTRATION",
    screening_status: "DONE",
    briefing_attended: true,
    mcu_status: "FIT_TO_WORK",
    mine_permit_status: "PENDING",
    documents: [
      { id: "doc-spdk-1", doc_type: "SPDK", original_filename: "SPDK_Dewi_Tandatangan.pdf", file_size_bytes: 850000, uploaded_at: "2026-11-14T13:00:00.000Z" },
      { id: "doc-kk-1", doc_type: "KK", original_filename: "KK_Keluarga_Dewi.pdf", file_size_bytes: 620000, uploaded_at: "2026-11-14T13:05:00.000Z" }
    ],
    stage_histories: [
      { from_stage: "STAGE_A_SCREENING", to_stage: "STAGE_D_REGISTRATION", notes: "Kandidat telah lolos MCU Fit to Work dan diundang mengunggah berkas registrasi.", transition_at: "2026-11-14T09:00:00.000Z" }
    ],
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: "e1a12345-0005-4000-8000-000000000005",
    name: "Rizky Ramadhan",
    nik: "6472012345670005",
    whatsapp_number: "081234567805",
    institution: "Universitas Mulawarman",
    major: "Teknik Lingkungan Tambang",
    domicile: "Samarinda, Kalimantan Timur",
    is_local: false,
    current_stage: "STAGE_E_MINE_PERMIT",
    screening_status: "DONE",
    briefing_attended: true,
    mcu_status: "FIT_TO_WORK",
    mine_permit_status: "PROSES_INDUKSI",
    mine_permit_number: "BIB-MP-2026-X889",
    documents: [
      { id: "doc-ktp-2", doc_type: "KTP", original_filename: "KTP_Rizky.pdf", file_size_bytes: 350000, uploaded_at: "2026-11-11T09:00:00.000Z" },
      { id: "doc-cv-2", doc_type: "CV", original_filename: "CV_Rizky.pdf", file_size_bytes: 520000, uploaded_at: "2026-11-11T09:05:00.000Z" },
      { id: "doc-spdk-2", doc_type: "SPDK", original_filename: "SPDK_Signed.pdf", file_size_bytes: 780000, uploaded_at: "2026-11-13T10:00:00.000Z" }
    ],
    stage_histories: [
      { from_stage: "STAGE_D_REGISTRATION", to_stage: "STAGE_E_MINE_PERMIT", notes: "Dokumen SPDK lengkap, diajukan pengurusan Mine Permit ke Safety BIB.", transition_at: "2026-11-14T11:00:00.000Z" }
    ],
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: "e1a12345-0006-4000-8000-000000000006",
    name: "Hendro Wicaksono",
    nik: "6371012345670006",
    whatsapp_number: "081234567806",
    institution: "Universitas Lambung Mangkurat",
    major: "Keselamatan & Kesehatan Kerja (K3)",
    domicile: "Satui, Tanah Bumbu",
    is_local: true,
    current_stage: "STAGE_F_ONSITE",
    screening_status: "DONE",
    briefing_attended: true,
    mcu_status: "FIT_TO_WORK",
    mine_permit_status: "RELEASED",
    mine_permit_number: "BIB-MP-2026-A104",
    arrival_date: "2026-11-15",
    flight_or_travel_info: "Travel Darat Batulicin - Mess BIB",
    mess_allocated: "Mess Borneo C-12",
    documents: [
      { id: "doc-ktp-3", doc_type: "KTP", original_filename: "KTP_Hendro.pdf", file_size_bytes: 400000, uploaded_at: "2026-11-05T08:00:00.000Z" },
      { id: "doc-spdk-3", doc_type: "SPDK", original_filename: "SPDK_Hendro.pdf", file_size_bytes: 810000, uploaded_at: "2026-11-08T09:00:00.000Z" }
    ],
    stage_histories: [
      { from_stage: "STAGE_E_MINE_PERMIT", to_stage: "STAGE_F_ONSITE", notes: "Mine Permit released, peserta telah tiba onsite di Mess Borneo C-12.", transition_at: "2026-11-15T08:00:00.000Z" }
    ],
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
];

const STAGE_META = [
  { stage: "STAGE_A_SCREENING", letter: "A", title: "Tahap A: Screening & Berkas Awal" },
  { stage: "STAGE_B_BRIEFING", letter: "B", title: "Tahap B: Penjadwalan Briefing" },
  { stage: "STAGE_C_MCU", letter: "C", title: "Tahap C: Medical Check Up (MCU)" },
  { stage: "STAGE_D_REGISTRATION", letter: "D", title: "Tahap D: Registrasi & Dokumen SPDK" },
  { stage: "STAGE_E_MINE_PERMIT", letter: "E", title: "Tahap E: Pengajuan Mine Permit" },
  { stage: "STAGE_F_ONSITE", letter: "F", title: "Tahap F: Kedatangan Onsite BIB" },
];

function getBoardSummary() {
  const selectionApplicants = applicants.filter((a) => getApplicantLifecycle(a).lifecycle_status === 'SELECTION');
  const columns = STAGE_META.map((meta) => {
    const list = selectionApplicants.filter((a) => a.current_stage === meta.stage).map(sanitizeApplicant);
    return {
      stage: meta.stage,
      stage_title: meta.title,
      stage_letter: meta.letter,
      count: list.length,
      applicants: list,
    };
  });
  return {
    total_applicants: selectionApplicants.length,
    columns: columns,
  };
}

// Muat seluruh data kandidat persisten dari disk saat startup (jangan timpa dengan seed)
(() => {
  const stored = readJsonStore(APPLICANTS_STORE_PATH, null);
  if (Array.isArray(stored) && stored.length > 0) {
    applicants = stored;
  }
  const saved = readJsonStore(EXTRA_APPLICANTS_PATH, []);
  if (Array.isArray(saved)) {
    saved.forEach((item) => {
      if (item && item.id && !applicants.some((a) => a.id === item.id || a.nik === item.nik)) {
        applicants.unshift(item);
      }
    });
  }
  if (!fs.existsSync(APPLICANTS_STORE_PATH)) {
    persistApplicantsState();
  }
})();

function extractUploadMetadata(body, parsedBody) {
  let docType = "SPDK";
  let filename = "";
  let contentType = "";

  const docTypeMatch = body.match(/name="doc_type"[\r\n]+([^\r\n]+)/);
  if (docTypeMatch) {
    docType = docTypeMatch[1].trim();
  } else if (parsedBody.doc_type) {
    docType = parsedBody.doc_type;
  }

  const fileMatch = body.match(/filename="([^"]+)"/);
  if (fileMatch) {
    filename = fileMatch[1].trim();
  } else if (parsedBody.original_filename) {
    filename = String(parsedBody.original_filename).trim();
  }

  const ctMatch = body.match(/filename="[^"]+"[\r\n]+Content-Type:\s*([^\r\n;]+)/i);
  if (ctMatch) {
    contentType = ctMatch[1].trim().toLowerCase();
  } else if (parsedBody.content_type) {
    contentType = String(parsedBody.content_type).trim().toLowerCase();
  }

  return { docType, filename, contentType };
}

function isValidPdfUpload(filename, contentType) {
  if (!filename || !filename.toLowerCase().endsWith('.pdf')) {
    return false;
  }
  if (contentType && contentType !== 'application/pdf') {
    return false;
  }
  return true;
}

const server = http.createServer((req, res) => {
  // CORS Headers
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PATCH, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

  if (req.method === 'OPTIONS') {
    res.writeHead(200);
    return res.end();
  }

  const url = new URL(req.url, `http://${req.headers.host}`);
  const pathname = url.pathname;

  const chunks = [];
  req.on('data', (chunk) => { chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk)); });
  req.on('end', () => {
    const rawBodyBuffer = Buffer.concat(chunks);
    const body = rawBodyBuffer.toString('utf8');
    let parsedBody = {};
    if (body) {
      try { parsedBody = JSON.parse(body); } catch (e) {}
    }

    // 1. Health Check
    if (pathname === '/' && req.method === 'GET') {
      res.writeHead(200, { 'Content-Type': 'application/json' });
      return res.end(JSON.stringify({ message: "API Sistem Magang PPA Site BIB Berjalan Normal." }));
    }

    // 2. Auth Login
    if (pathname === '/api/auth/login' && req.method === 'POST') {
      const { username, password } = parsedBody;
      if (username === 'admin_hr' && password === 'ppa_bib_internship2026') {
        res.writeHead(200, { 'Content-Type': 'application/json' });
        return res.end(JSON.stringify({
          access_token: "demo_jwt_ppa_bib_token_" + Date.now(),
          token_type: "bearer",
          expires_in_minutes: 720,
          user: {
            username: "admin_hr",
            email: "hc@ppa-bib.com",
            full_name: "HC Admin Site Borneo Indobara",
            role: "HR_ADMIN"
          }
        }));
      } else {
        res.writeHead(401, { 'Content-Type': 'application/json' });
        return res.end(JSON.stringify({ detail: "Username atau password yang Anda masukkan salah." }));
      }
    }

    // 3. Auth Me
    if (pathname === '/api/auth/me' && req.method === 'GET') {
      res.writeHead(200, { 'Content-Type': 'application/json' });
      return res.end(JSON.stringify({
        username: "admin_hr",
        email: "hc@ppa-bib.com",
        full_name: "HC Admin Site Borneo Indobara",
        role: "HR_ADMIN"
      }));
    }

    // 4. Board Summary
    if (pathname === '/api/applicants/board-summary' && req.method === 'GET') {
      res.writeHead(200, { 'Content-Type': 'application/json' });
      return res.end(JSON.stringify(getBoardSummary()));
    }

    // 5. Template SPDK Download (fallback)
    if (pathname === '/api/applicants/template/spdk' && req.method === 'GET') {
      res.writeHead(200, {
        'Content-Type': 'application/pdf',
        'Content-Disposition': 'attachment; filename="Format_SPDK_PPA_Site_BIB.pdf"'
      });
      return res.end("%PDF-1.4 Template SPDK Resmi PT Putra Perkasa Abadi Site Borneo Indobara");
    }

    // 5a. Admin HC: Manajemen Dokumen SPDK (GET / POST / PUT / DELETE /api/admin/documents/spdk)
    if (pathname === '/api/admin/documents/spdk' && req.method === 'GET') {
      if (!requireAdminAuth(req, res)) return;
      const meta = readSpdkMetadata();
      res.writeHead(200, { 'Content-Type': 'application/json' });
      return res.end(JSON.stringify({
        active: Boolean(meta),
        document: meta ? {
          original_filename: meta.original_filename,
          file_size_bytes: meta.file_size_bytes,
          uploaded_at: meta.uploaded_at,
          updated_at: meta.updated_at,
          status: 'ACTIVE',
        } : null,
      }));
    }

    if (pathname === '/api/admin/documents/spdk/download' && req.method === 'GET') {
      if (!requireAdminAuth(req, res)) return;
      const meta = readSpdkMetadata();
      if (!meta) {
        res.writeHead(404, { 'Content-Type': 'application/json' });
        return res.end(JSON.stringify({ detail: "Dokumen SPDK belum tersedia." }));
      }
      const fullPath = path.join(SPDK_STORAGE_DIR, meta.stored_filename);
      const fileData = fs.readFileSync(fullPath);
      res.writeHead(200, {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename="${meta.original_filename.replace(/"/g, '')}"`,
        'Content-Length': fileData.length,
      });
      return res.end(fileData);
    }

    if (pathname === '/api/admin/documents/spdk' && (req.method === 'POST' || req.method === 'PUT')) {
      if (!requireAdminAuth(req, res)) return;
      const parsedFile = parseMultipartFileBuffer(rawBodyBuffer, req.headers['content-type']);
      const validation = validateSpdkPdfBuffer(parsedFile);
      if (!validation.ok) {
        res.writeHead(validation.status, { 'Content-Type': 'application/json' });
        return res.end(JSON.stringify({ detail: validation.detail }));
      }

      const prevMeta = readSpdkMetadata();
      ensureSpdkDir();
      const storedFilename = `spdk_${Date.now()}_${crypto.randomBytes(4).toString('hex')}.pdf`;
      const newFullPath = path.join(SPDK_STORAGE_DIR, storedFilename);

      // Simpan file baru & metadata terlebih dahulu sebelum menghapus file lama
      fs.writeFileSync(newFullPath, parsedFile.fileBuffer);
      const now = new Date().toISOString();
      const newMeta = {
        active: true,
        original_filename: parsedFile.filename,
        stored_filename: storedFilename,
        file_size_bytes: parsedFile.fileBuffer.length,
        mime_type: 'application/pdf',
        uploaded_at: prevMeta?.uploaded_at || now,
        updated_at: now,
      };
      writeSpdkMetadata(newMeta);

      // Hapus file lama hanya setelah file baru berhasil disimpan
      if (prevMeta?.stored_filename && prevMeta.stored_filename !== storedFilename) {
        const oldPath = path.join(SPDK_STORAGE_DIR, prevMeta.stored_filename);
        try { if (fs.existsSync(oldPath)) fs.unlinkSync(oldPath); } catch {}
      }

      res.writeHead(req.method === 'POST' ? 201 : 200, { 'Content-Type': 'application/json' });
      return res.end(JSON.stringify({
        active: true,
        document: {
          original_filename: newMeta.original_filename,
          file_size_bytes: newMeta.file_size_bytes,
          uploaded_at: newMeta.uploaded_at,
          updated_at: newMeta.updated_at,
          status: 'ACTIVE',
        },
      }));
    }

    if (pathname === '/api/admin/documents/spdk' && req.method === 'DELETE') {
      if (!requireAdminAuth(req, res)) return;
      const prevMeta = readSpdkMetadata();
      if (prevMeta?.stored_filename) {
        const oldPath = path.join(SPDK_STORAGE_DIR, prevMeta.stored_filename);
        try { if (fs.existsSync(oldPath)) fs.unlinkSync(oldPath); } catch {}
      }
      writeSpdkMetadata({ active: false, deleted_at: new Date().toISOString() });
      res.writeHead(200, { 'Content-Type': 'application/json' });
      return res.end(JSON.stringify({ message: "Dokumen SPDK berhasil dihapus.", active: false }));
    }

    // 5b. Peserta (APPLICANT): Info & Unduh Dokumen SPDK Resmi
    if (pathname === '/api/applicant-auth/documents/spdk' && req.method === 'GET') {
      const token = getBearerToken(req);
      const payload = verifyToken(token);
      if (!payload || payload.role !== 'APPLICANT') {
        res.writeHead(401, { 'Content-Type': 'application/json' });
        return res.end(JSON.stringify({ detail: "Autentikasi peserta diperlukan." }));
      }
      const meta = readSpdkMetadata();
      res.writeHead(200, { 'Content-Type': 'application/json' });
      return res.end(JSON.stringify({
        active: Boolean(meta),
        document: meta ? {
          original_filename: meta.original_filename,
          file_size_bytes: meta.file_size_bytes,
          updated_at: meta.updated_at,
        } : null,
      }));
    }

    if (pathname === '/api/applicant-auth/documents/spdk/download' && req.method === 'GET') {
      const token = getBearerToken(req);
      const payload = verifyToken(token);
      if (!payload || payload.role !== 'APPLICANT') {
        res.writeHead(401, { 'Content-Type': 'application/json' });
        return res.end(JSON.stringify({ detail: "Autentikasi peserta diperlukan untuk mengunduh dokumen SPDK." }));
      }
      const meta = readSpdkMetadata();
      if (!meta) {
        res.writeHead(404, { 'Content-Type': 'application/json' });
        return res.end(JSON.stringify({ detail: "Dokumen SPDK belum tersedia. Silakan periksa kembali nanti." }));
      }
      const fullPath = path.join(SPDK_STORAGE_DIR, meta.stored_filename);
      const fileData = fs.readFileSync(fullPath);
      res.writeHead(200, {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename="${meta.original_filename.replace(/"/g, '')}"`,
        'Content-Length': fileData.length,
      });
      return res.end(fileData);
    }

    // 5c. Admin HC: View / Download / Replace / Delete Dokumen Peserta
    const adminDocActionMatch = pathname.match(/^\/api\/admin\/applicants\/([^/]+)\/documents\/([^/]+)\/(view|download)$/);
    if (adminDocActionMatch && req.method === 'GET') {
      if (!requireAdminAuth(req, res)) return;
      const applicantId = decodeURIComponent(adminDocActionMatch[1]);
      const docId = decodeURIComponent(adminDocActionMatch[2]);
      const action = adminDocActionMatch[3];
      const applicant = applicants.find((a) => a.id === applicantId);
      if (!applicant) {
        res.writeHead(404, { 'Content-Type': 'application/json' });
        return res.end(JSON.stringify({ detail: "Kandidat tidak ditemukan." }));
      }
      const doc = (applicant.documents || []).find((d) => d.id === docId);
      if (!doc) {
        res.writeHead(404, { 'Content-Type': 'application/json' });
        return res.end(JSON.stringify({ detail: "Dokumen tidak ditemukan pada kandidat ini." }));
      }
      const fileData = readApplicantDocumentBuffer(applicant.id, doc);
      const safeName = (doc.original_filename || `${doc.doc_type}.pdf`).replace(/"/g, '');
      res.writeHead(200, {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `${action === 'download' ? 'attachment' : 'inline'}; filename="${safeName}"`,
        'Content-Length': fileData.length,
      });
      return res.end(fileData);
    }

    const adminDocItemMatch = pathname.match(/^\/api\/admin\/applicants\/([^/]+)\/documents\/([^/]+)$/);
    if (adminDocItemMatch && req.method === 'PUT') {
      if (!requireAdminAuth(req, res)) return;
      const applicantId = decodeURIComponent(adminDocItemMatch[1]);
      const docId = decodeURIComponent(adminDocItemMatch[2]);
      const applicant = applicants.find((a) => a.id === applicantId);
      if (!applicant) {
        res.writeHead(404, { 'Content-Type': 'application/json' });
        return res.end(JSON.stringify({ detail: "Kandidat tidak ditemukan." }));
      }
      const doc = (applicant.documents || []).find((d) => d.id === docId);
      if (!doc) {
        res.writeHead(404, { 'Content-Type': 'application/json' });
        return res.end(JSON.stringify({ detail: "Dokumen tidak ditemukan pada kandidat ini." }));
      }

      const parsedFile = parseMultipartFileBuffer(rawBodyBuffer, req.headers['content-type']);
      const validation = validateApplicantPdfBuffer(parsedFile);
      if (!validation.ok) {
        res.writeHead(validation.status, { 'Content-Type': 'application/json' });
        return res.end(JSON.stringify({ detail: validation.detail }));
      }

      // Simpan file baru terlebih dahulu sebelum mengarsipkan file lama
      const dir = ensureApplicantDocDir(applicant.id);
      const newStoredName = `${doc.doc_type}_${Date.now()}_${crypto.randomBytes(4).toString('hex')}.pdf`;
      fs.writeFileSync(path.join(dir, newStoredName), parsedFile.fileBuffer);

      // Arsipkan file lama (jika ada di disk) agar tidak hilang & tidak tampil sebagai dokumen aktif
      if (doc.stored_filename) {
        const oldFullPath = path.join(dir, doc.stored_filename);
        if (fs.existsSync(oldFullPath)) {
          const archiveDir = path.join(dir, 'archive');
          if (!fs.existsSync(archiveDir)) fs.mkdirSync(archiveDir, { recursive: true });
          try {
            fs.renameSync(oldFullPath, path.join(archiveDir, doc.stored_filename));
          } catch {}
        }
      }

      const now = new Date().toISOString();
      const previousFilename = doc.original_filename;
      doc.original_filename = parsedFile.filename;
      doc.stored_filename = newStoredName;
      doc.file_size_bytes = parsedFile.fileBuffer.length;
      doc.updated_at = now;
      if (!doc.replacement_history) doc.replacement_history = [];
      doc.replacement_history.push({
        previous_filename: previousFilename,
        new_filename: parsedFile.filename,
        replaced_by: 'admin_hr',
        replaced_at: now,
      });

      if (!applicant.stage_histories) applicant.stage_histories = [];
      applicant.stage_histories.push({
        from_stage: applicant.current_stage,
        to_stage: applicant.current_stage,
        notes: `Admin HC (admin_hr) mengganti dokumen ${doc.doc_type}: "${previousFilename}" → "${parsedFile.filename}".`,
        transition_at: now,
      });
      applicant.updated_at = now;
      persistApplicantsState();

      res.writeHead(200, { 'Content-Type': 'application/json' });
      return res.end(JSON.stringify(doc));
    }

    if (adminDocItemMatch && req.method === 'DELETE') {
      if (!requireAdminAuth(req, res)) return;
      const applicantId = decodeURIComponent(adminDocItemMatch[1]);
      const docId = decodeURIComponent(adminDocItemMatch[2]);
      const applicant = applicants.find((a) => a.id === applicantId);
      if (!applicant) {
        res.writeHead(404, { 'Content-Type': 'application/json' });
        return res.end(JSON.stringify({ detail: "Kandidat tidak ditemukan." }));
      }
      const docIdx = (applicant.documents || []).findIndex((d) => d.id === docId);
      if (docIdx === -1) {
        res.writeHead(404, { 'Content-Type': 'application/json' });
        return res.end(JSON.stringify({ detail: "Dokumen tidak ditemukan pada kandidat ini." }));
      }
      const [removed] = applicant.documents.splice(docIdx, 1);
      if (removed.stored_filename) {
        const dir = ensureApplicantDocDir(applicant.id);
        const oldFullPath = path.join(dir, removed.stored_filename);
        if (fs.existsSync(oldFullPath)) {
          const archiveDir = path.join(dir, 'archive');
          if (!fs.existsSync(archiveDir)) fs.mkdirSync(archiveDir, { recursive: true });
          try {
            fs.renameSync(oldFullPath, path.join(archiveDir, removed.stored_filename));
          } catch {}
        }
      }
      const now = new Date().toISOString();
      if (!applicant.stage_histories) applicant.stage_histories = [];
      applicant.stage_histories.push({
        from_stage: applicant.current_stage,
        to_stage: applicant.current_stage,
        notes: `Admin HC (admin_hr) menghapus dokumen ${removed.doc_type} ("${removed.original_filename}").`,
        transition_at: now,
      });
      applicant.updated_at = now;
      persistApplicantsState();
      res.writeHead(200, { 'Content-Type': 'application/json' });
      return res.end(JSON.stringify({ message: "Dokumen berhasil dihapus.", id: docId }));
    }

    // 5d. Admin HC: Pengaturan & Pemeriksaan Follow Up MCU
    const adminMcuMatch = pathname.match(/^\/api\/admin\/applicants\/([^/]+)\/mcu-followup$/);
    if (adminMcuMatch && req.method === 'PUT') {
      if (!requireAdminAuth(req, res)) return;
      const applicantId = decodeURIComponent(adminMcuMatch[1]);
      const applicant = applicants.find((a) => a.id === applicantId);
      if (!applicant) {
        res.writeHead(404, { 'Content-Type': 'application/json' });
        return res.end(JSON.stringify({ detail: "Kandidat tidak ditemukan." }));
      }
      const allowedResults = ['NOT_DONE', 'SAFE', 'NEEDS_FOLLOWUP'];
      const result = String(parsedBody.first_mcu_result || 'NOT_DONE').toUpperCase();
      if (!allowedResults.includes(result)) {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        return res.end(JSON.stringify({ detail: "Nilai hasil MCU pertama tidak valid." }));
      }
      const current = getApplicantMcuFollowup(applicant);
      const now = new Date().toISOString();
      const updated = {
        ...current,
        first_mcu_result: result,
        instructions: result === 'NEEDS_FOLLOWUP' ? String(parsedBody.instructions || '').trim() : '',
        deadline: result === 'NEEDS_FOLLOWUP' ? String(parsedBody.deadline || '').trim() : '',
        followup_status:
          result === 'NEEDS_FOLLOWUP'
            ? (current.followup_status === 'NONE' ? 'REQUIRED' : current.followup_status)
            : 'NONE',
        updated_at: now,
        history: [
          ...(current.history || []),
          {
            action: `SET_FIRST_MCU_${result}`,
            by: 'admin_hr',
            notes: result === 'NEEDS_FOLLOWUP'
              ? `Menetapkan Perlu Follow Up. Instruksi: ${String(parsedBody.instructions || '-').trim()}`
              : `Menetapkan hasil MCU pertama: ${result}`,
            at: now,
          },
        ],
      };
      saveApplicantMcuFollowup(applicant, updated);
      res.writeHead(200, { 'Content-Type': 'application/json' });
      return res.end(JSON.stringify(updated));
    }

    const adminMcuReviewMatch = pathname.match(/^\/api\/admin\/applicants\/([^/]+)\/mcu-followup\/review$/);
    if (adminMcuReviewMatch && req.method === 'PUT') {
      if (!requireAdminAuth(req, res)) return;
      const applicantId = decodeURIComponent(adminMcuReviewMatch[1]);
      const applicant = applicants.find((a) => a.id === applicantId);
      if (!applicant) {
        res.writeHead(404, { 'Content-Type': 'application/json' });
        return res.end(JSON.stringify({ detail: "Kandidat tidak ditemukan." }));
      }
      const decision = String(parsedBody.decision || '').toUpperCase();
      if (!['APPROVED', 'REVISION_REQUIRED'].includes(decision)) {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        return res.end(JSON.stringify({ detail: "Keputusan review harus APPROVED atau REVISION_REQUIRED." }));
      }
      const current = getApplicantMcuFollowup(applicant);
      const now = new Date().toISOString();
      const reviewNotes = String(parsedBody.notes || '').trim();
      const updated = {
        ...current,
        first_mcu_result: 'NEEDS_FOLLOWUP',
        followup_status: decision,
        admin_review_notes: reviewNotes,
        updated_at: now,
        history: [
          ...(current.history || []),
          {
            action: decision,
            by: 'admin_hr',
            notes: reviewNotes || (decision === 'APPROVED' ? 'Hasil Follow Up MCU disetujui Admin HC.' : 'Admin HC meminta Follow Up ulang.'),
            at: now,
          },
        ],
      };
      saveApplicantMcuFollowup(applicant, updated);
      res.writeHead(200, { 'Content-Type': 'application/json' });
      return res.end(JSON.stringify(updated));
    }

    const adminMcuDocMatch = pathname.match(/^\/api\/admin\/applicants\/([^/]+)\/mcu-followup\/(view|download)$/);
    if (adminMcuDocMatch && req.method === 'GET') {
      if (!requireAdminAuth(req, res)) return;
      const applicantId = decodeURIComponent(adminMcuDocMatch[1]);
      const action = adminMcuDocMatch[2];
      const applicant = applicants.find((a) => a.id === applicantId);
      if (!applicant) {
        res.writeHead(404, { 'Content-Type': 'application/json' });
        return res.end(JSON.stringify({ detail: "Kandidat tidak ditemukan." }));
      }
      const current = getApplicantMcuFollowup(applicant);
      const doc = current.active_document;
      if (!doc || !doc.stored_filename) {
        res.writeHead(404, { 'Content-Type': 'application/json' });
        return res.end(JSON.stringify({ detail: "Dokumen hasil Follow Up MCU belum diunggah." }));
      }
      const fullPath = path.join(APPLICANT_DOCS_DIR, String(applicant.id), 'mcu_followup', doc.stored_filename);
      if (!fs.existsSync(fullPath)) {
        res.writeHead(404, { 'Content-Type': 'application/json' });
        return res.end(JSON.stringify({ detail: "Berkas fisik Follow Up MCU tidak ditemukan." }));
      }
      const fileData = fs.readFileSync(fullPath);
      const safeName = (doc.original_filename || 'Hasil_FollowUp_MCU.pdf').replace(/"/g, '');
      res.writeHead(200, {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `${action === 'download' ? 'attachment' : 'inline'}; filename="${safeName}"`,
        'Content-Length': fileData.length,
      });
      return res.end(fileData);
    }

    // 5e. Peserta (APPLICANT): Upload Dokumen Hasil Follow Up MCU
    if (pathname === '/api/applicant-auth/mcu-followup/upload' && req.method === 'POST') {
      const token = getBearerToken(req);
      const payload = verifyToken(token);
      if (!payload || payload.role !== 'APPLICANT') {
        res.writeHead(401, { 'Content-Type': 'application/json' });
        return res.end(JSON.stringify({ detail: "Autentikasi peserta diperlukan." }));
      }
      const applicant = applicants.find((a) => a.id === payload.sub);
      if (!applicant) {
        res.writeHead(404, { 'Content-Type': 'application/json' });
        return res.end(JSON.stringify({ detail: "Data peserta tidak ditemukan." }));
      }
      const current = getApplicantMcuFollowup(applicant);
      if (current.first_mcu_result !== 'NEEDS_FOLLOWUP') {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        return res.end(JSON.stringify({ detail: "Upload Follow Up MCU tidak diperlukan untuk status MCU Anda saat ini." }));
      }
      if (current.followup_status === 'APPROVED') {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        return res.end(JSON.stringify({ detail: "Follow Up MCU Anda sudah disetujui Admin HC. Upload baru dinonaktifkan." }));
      }

      const parsedFile = parseMultipartFileBuffer(rawBodyBuffer, req.headers['content-type']);
      const validation = validateApplicantPdfBuffer(parsedFile);
      if (!validation.ok) {
        res.writeHead(validation.status, { 'Content-Type': 'application/json' });
        return res.end(JSON.stringify({ detail: validation.detail }));
      }

      const notesMatch = body.match(/name="notes"[\r\n]+([^\r\n]+)/);
      const applicantNotes = notesMatch ? notesMatch[1].trim() : '';

      const dir = path.join(ensureApplicantDocDir(applicant.id), 'mcu_followup');
      if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
      const storedFilename = `followup_${Date.now()}_${crypto.randomBytes(4).toString('hex')}.pdf`;
      fs.writeFileSync(path.join(dir, storedFilename), parsedFile.fileBuffer);

      // Arsipkan versi lama jika ada
      if (current.active_document?.stored_filename) {
        const oldPath = path.join(dir, current.active_document.stored_filename);
        if (fs.existsSync(oldPath)) {
          const archiveDir = path.join(dir, 'archive');
          if (!fs.existsSync(archiveDir)) fs.mkdirSync(archiveDir, { recursive: true });
          try { fs.renameSync(oldPath, path.join(archiveDir, current.active_document.stored_filename)); } catch {}
        }
      }

      const now = new Date().toISOString();
      const newDoc = {
        id: 'mcu-fu-' + Date.now(),
        original_filename: parsedFile.filename,
        stored_filename: storedFilename,
        file_size_bytes: parsedFile.fileBuffer.length,
        uploaded_at: now,
        applicant_notes: applicantNotes,
      };
      const updated = {
        ...current,
        followup_status: 'SUBMITTED',
        applicant_notes: applicantNotes,
        active_document: newDoc,
        updated_at: now,
        history: [
          ...(current.history || []),
          {
            action: 'UPLOADED',
            by: applicant.email || applicant.name,
            filename: parsedFile.filename,
            notes: applicantNotes || 'Peserta mengunggah dokumen hasil Follow Up MCU.',
            at: now,
          },
        ],
      };
      saveApplicantMcuFollowup(applicant, updated);
      res.writeHead(201, { 'Content-Type': 'application/json' });
      return res.end(JSON.stringify(updated));
    }

    // 5f. Admin HC: Penerimaan Peserta Magang (Tahap F -> Peserta Magang Aktif)
    const acceptMatch = pathname.match(/^\/api\/admin\/applicants\/([^/]+)\/accept$/);
    if (acceptMatch && req.method === 'POST') {
      if (!requireAdminAuth(req, res)) return;
      const applicantId = decodeURIComponent(acceptMatch[1]);
      const applicant = applicants.find((a) => a.id === applicantId);
      if (!applicant) {
        res.writeHead(404, { 'Content-Type': 'application/json' });
        return res.end(JSON.stringify({ detail: "Kandidat tidak ditemukan." }));
      }
      const lc = getApplicantLifecycle(applicant);
      if (lc.lifecycle_status !== 'SELECTION') {
        res.writeHead(409, { 'Content-Type': 'application/json' });
        return res.end(JSON.stringify({ detail: "Peserta ini sudah pernah diproses penerimaannya." }));
      }
      const now = new Date().toISOString();
      const placement = {
        registration_number: String(parsedBody.registration_number || `PPA-BIB-${Date.now().toString().slice(-6)}`).trim(),
        position: String(parsedBody.position || '').trim(),
        department: String(parsedBody.department || '').trim(),
        site_location: String(parsedBody.site_location || 'Site Borneo Indobara (BIB)').trim(),
        mentor_name: String(parsedBody.mentor_name || '').trim(),
        start_date: String(parsedBody.start_date || '').trim(),
        planned_end_date: String(parsedBody.planned_end_date || '').trim(),
        internship_status: String(parsedBody.internship_status || 'AKTIF').toUpperCase(),
      };
      if (!placement.department || !placement.start_date || !placement.planned_end_date) {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        return res.end(JSON.stringify({ detail: "Departemen, tanggal mulai, dan rencana selesai wajib diisi." }));
      }
      const acceptance = {
        decision: 'DITERIMA',
        decision_date: String(parsedBody.decision_date || now.split('T')[0]).trim(),
        notes: String(parsedBody.notes || '').trim(),
        decided_by: 'admin_hr',
        decided_at: now,
      };
      const updatedLc = {
        ...lc,
        lifecycle_status: 'ACTIVE_INTERN',
        acceptance,
        placement,
        internship_history: [
          ...(lc.internship_history || []),
          {
            action: 'ACCEPTED_TO_ACTIVE_INTERN',
            by: 'admin_hr',
            before: { lifecycle_status: lc.lifecycle_status },
            after: { lifecycle_status: 'ACTIVE_INTERN', department: placement.department, site_location: placement.site_location },
            notes: acceptance.notes || `Peserta diterima magang di departemen ${placement.department}.`,
            at: now,
          },
        ],
      };
      saveApplicantLifecycle(applicant, updatedLc);
      if (!applicant.stage_histories) applicant.stage_histories = [];
      applicant.stage_histories.push({
        from_stage: applicant.current_stage,
        to_stage: 'ACTIVE_INTERN',
        notes: `Admin HC (admin_hr) menetapkan DITERIMA — Penempatan: ${placement.department} (${placement.site_location}).`,
        transition_at: now,
      });
      applicant.updated_at = now;
      res.writeHead(200, { 'Content-Type': 'application/json' });
      return res.end(JSON.stringify(sanitizeApplicant(applicant)));
    }

    // 5g. Admin HC: Daftar Peserta Magang Aktif
    if (pathname === '/api/admin/interns/active' && req.method === 'GET') {
      if (!requireAdminAuth(req, res)) return;
      const list = applicants
        .filter((a) => getApplicantLifecycle(a).lifecycle_status === 'ACTIVE_INTERN')
        .map(sanitizeApplicant);
      res.writeHead(200, { 'Content-Type': 'application/json' });
      return res.end(JSON.stringify({ total: list.length, interns: list }));
    }

    // 5h. Admin HC: Edit Informasi Penempatan Peserta Magang Aktif
    const placementMatch = pathname.match(/^\/api\/admin\/interns\/([^/]+)\/placement$/);
    if (placementMatch && req.method === 'PUT') {
      if (!requireAdminAuth(req, res)) return;
      const applicantId = decodeURIComponent(placementMatch[1]);
      const applicant = applicants.find((a) => a.id === applicantId);
      if (!applicant) {
        res.writeHead(404, { 'Content-Type': 'application/json' });
        return res.end(JSON.stringify({ detail: "Peserta tidak ditemukan." }));
      }
      const lc = getApplicantLifecycle(applicant);
      if (lc.lifecycle_status !== 'ACTIVE_INTERN') {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        return res.end(JSON.stringify({ detail: "Hanya peserta magang aktif yang dapat diperbarui penempatannya." }));
      }
      const beforePlacement = { ...(lc.placement || {}) };
      const now = new Date().toISOString();
      const nextPlacement = {
        ...beforePlacement,
        position: parsedBody.position !== undefined ? String(parsedBody.position).trim() : beforePlacement.position,
        department: parsedBody.department !== undefined ? String(parsedBody.department).trim() : beforePlacement.department,
        site_location: parsedBody.site_location !== undefined ? String(parsedBody.site_location).trim() : beforePlacement.site_location,
        mentor_name: parsedBody.mentor_name !== undefined ? String(parsedBody.mentor_name).trim() : beforePlacement.mentor_name,
        start_date: parsedBody.start_date !== undefined ? String(parsedBody.start_date).trim() : beforePlacement.start_date,
        planned_end_date: parsedBody.planned_end_date !== undefined ? String(parsedBody.planned_end_date).trim() : beforePlacement.planned_end_date,
        internship_status: parsedBody.internship_status ? String(parsedBody.internship_status).toUpperCase() : beforePlacement.internship_status,
      };
      const updatedLc = {
        ...lc,
        placement: nextPlacement,
        internship_history: [
          ...(lc.internship_history || []),
          {
            action: 'UPDATE_PLACEMENT',
            by: 'admin_hr',
            before: beforePlacement,
            after: nextPlacement,
            notes: String(parsedBody.notes || 'Admin HC memperbarui informasi penempatan/periode magang.').trim(),
            at: now,
          },
        ],
      };
      saveApplicantLifecycle(applicant, updatedLc);
      applicant.updated_at = now;
      res.writeHead(200, { 'Content-Type': 'application/json' });
      return res.end(JSON.stringify(sanitizeApplicant(applicant)));
    }

    // 5i. Admin HC: Selesaikan Masa Magang (Peserta Magang Aktif -> Peserta Magang Selesai / Arsip Alumni)
    const completeMatch = pathname.match(/^\/api\/admin\/interns\/([^/]+)\/complete$/);
    if (completeMatch && req.method === 'POST') {
      if (!requireAdminAuth(req, res)) return;
      const applicantId = decodeURIComponent(completeMatch[1]);
      const applicant = applicants.find((a) => a.id === applicantId);
      if (!applicant) {
        res.writeHead(404, { 'Content-Type': 'application/json' });
        return res.end(JSON.stringify({ detail: "Peserta tidak ditemukan." }));
      }
      const lc = getApplicantLifecycle(applicant);
      if (lc.lifecycle_status !== 'ACTIVE_INTERN') {
        res.writeHead(409, { 'Content-Type': 'application/json' });
        return res.end(JSON.stringify({ detail: "Peserta ini tidak berstatus Magang Aktif atau sudah diselesaikan." }));
      }
      const result = String(parsedBody.completion_result || 'SELESAI').toUpperCase();
      if (!['SELESAI', 'SELESAI_DENGAN_CATATAN'].includes(result)) {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        return res.end(JSON.stringify({ detail: "Hasil penyelesaian harus SELESAI atau SELESAI_DENGAN_CATATAN." }));
      }
      const now = new Date().toISOString();
      const completion = {
        actual_end_date: String(parsedBody.actual_end_date || now.split('T')[0]).trim(),
        completion_result: result,
        evaluation_notes: String(parsedBody.evaluation_notes || '').trim(),
        completed_by: 'admin_hr',
        completed_at: now,
      };
      const updatedLc = {
        ...lc,
        lifecycle_status: 'COMPLETED_ALUMNI',
        placement: {
          ...(lc.placement || {}),
          internship_status: 'SELESAI',
        },
        completion,
        internship_history: [
          ...(lc.internship_history || []),
          {
            action: 'COMPLETED_TO_ALUMNI',
            by: 'admin_hr',
            before: { lifecycle_status: 'ACTIVE_INTERN' },
            after: { lifecycle_status: 'COMPLETED_ALUMNI', completion_result: result, actual_end_date: completion.actual_end_date },
            notes: completion.evaluation_notes || `Masa magang selesai (${result}).`,
            at: now,
          },
        ],
      };
      saveApplicantLifecycle(applicant, updatedLc);
      applicant.updated_at = now;
      res.writeHead(200, { 'Content-Type': 'application/json' });
      return res.end(JSON.stringify(sanitizeApplicant(applicant)));
    }

    // 5j. Admin HC: Daftar Peserta Magang Selesai (Arsip Alumni)
    if (pathname === '/api/admin/interns/completed' && req.method === 'GET') {
      if (!requireAdminAuth(req, res)) return;
      const list = applicants
        .filter((a) => getApplicantLifecycle(a).lifecycle_status === 'COMPLETED_ALUMNI')
        .map(sanitizeApplicant);
      res.writeHead(200, { 'Content-Type': 'application/json' });
      return res.end(JSON.stringify({ total: list.length, alumni: list }));
    }

    // 6. Public Registration (wajib email unik lowercase + hash password)
    if (pathname === '/api/applicants' && req.method === 'POST') {
      const cleanNik = String(parsedBody.nik || '').trim();
      const cleanEmail = String(parsedBody.email || '').trim().toLowerCase();
      if (!cleanEmail || !isValidEmail(cleanEmail)) {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        return res.end(JSON.stringify({ detail: "Alamat email aktif wajib diisi dengan format yang valid." }));
      }
      if (applicants.some((a) => a.email && a.email.toLowerCase() === cleanEmail)) {
        res.writeHead(409, { 'Content-Type': 'application/json' });
        return res.end(JSON.stringify({ detail: "Alamat email ini sudah terdaftar. Gunakan alamat email lain." }));
      }
      if (applicants.some((a) => a.nik === cleanNik)) {
        res.writeHead(409, { 'Content-Type': 'application/json' });
        return res.end(JSON.stringify({ detail: "NIK ini sudah terdaftar di sistem magang PPA Site BIB." }));
      }
      if (parsedBody.password && String(parsedBody.password).length < 6) {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        return res.end(JSON.stringify({ detail: "Kata sandi minimal harus terdiri dari 6 karakter." }));
      }
      const newApplicant = {
        id: "app-" + Date.now(),
        name: parsedBody.name,
        email: cleanEmail,
        nik: cleanNik,
        whatsapp_number: parsedBody.whatsapp_number || "081234567890",
        institution: parsedBody.institution,
        major: parsedBody.major,
        domicile: parsedBody.domicile,
        is_local: Boolean(parsedBody.is_local),
        password_hash: parsedBody.password ? hashPassword(parsedBody.password) : null,
        current_stage: "STAGE_A_SCREENING",
        screening_status: "TERKIRIM",
        briefing_attended: false,
        mcu_status: "SCHEDULED",
        mine_permit_status: "PENDING",
        documents: [],
        stage_histories: [
          { from_stage: "STAGE_A_SCREENING", to_stage: "STAGE_A_SCREENING", notes: "Pendaftaran baru.", transition_at: new Date().toISOString() }
        ],
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };
      applicants.unshift(newApplicant);
      persistRegisteredApplicant(newApplicant);
      res.writeHead(201, { 'Content-Type': 'application/json' });
      return res.end(JSON.stringify(sanitizeApplicant(newApplicant)));
    }

    // 6-auth-1. Applicant Login (POST /api/applicant-auth/login) — Email + Password (Terpisah dari Portal HC Admin)
    if (pathname === '/api/applicant-auth/login' && req.method === 'POST') {
      const cleanEmail = String(parsedBody.email || '').trim().toLowerCase();
      const password = String(parsedBody.password || '');
      if (!cleanEmail || !isValidEmail(cleanEmail) || !password) {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        return res.end(JSON.stringify({ detail: "Format alamat email tidak valid atau kata sandi belum diisi. Gunakan alamat email Anda untuk masuk." }));
      }
      const applicant = applicants.find((a) => a.email && a.email.toLowerCase() === cleanEmail);
      if (!applicant) {
        res.writeHead(401, { 'Content-Type': 'application/json' });
        return res.end(JSON.stringify({ detail: "Akun peserta dengan alamat email tersebut belum terdaftar." }));
      }
      if (!applicant.password_hash) {
        res.writeHead(401, { 'Content-Type': 'application/json' });
        return res.end(JSON.stringify({ detail: "Akun peserta ini belum memiliki kata sandi. Gunakan menu Cek Status Pengajuan dengan NIK." }));
      }
      if (!verifyPassword(password, applicant.password_hash)) {
        res.writeHead(401, { 'Content-Type': 'application/json' });
        return res.end(JSON.stringify({ detail: "Email atau kata sandi yang Anda masukkan salah." }));
      }
      const accessToken = signToken({
        sub: applicant.id,
        email: applicant.email,
        nik: applicant.nik,
        role: 'APPLICANT',
      });
      res.writeHead(200, { 'Content-Type': 'application/json' });
      return res.end(JSON.stringify({
        access_token: accessToken,
        token_type: "bearer",
        user: {
          id: applicant.id,
          email: applicant.email,
          nik: applicant.nik,
          name: applicant.name,
          role: "APPLICANT",
        },
      }));
    }

    // 6-auth-2. Applicant Me & Own Application (GET /api/applicant-auth/me & /api/applicant-auth/application)
    if ((pathname === '/api/applicant-auth/me' || pathname === '/api/applicant-auth/application') && req.method === 'GET') {
      const token = getBearerToken(req);
      const payload = verifyToken(token);
      if (!payload || payload.role !== 'APPLICANT') {
        res.writeHead(401, { 'Content-Type': 'application/json' });
        return res.end(JSON.stringify({ detail: "Sesi peserta tidak valid atau telah berakhir. Silakan login kembali." }));
      }
      const applicant = applicants.find(
        (a) => a.id === payload.sub && a.email && a.email.toLowerCase() === String(payload.email || '').toLowerCase()
      );
      if (!applicant) {
        res.writeHead(404, { 'Content-Type': 'application/json' });
        return res.end(JSON.stringify({ detail: "Data peserta tidak ditemukan." }));
      }
      res.writeHead(200, { 'Content-Type': 'application/json' });
      return res.end(JSON.stringify(sanitizeApplicant(applicant)));
    }

    // 6-auth-3. Applicant Own Record by NIK (GET /api/applicant-auth/application/{nik}) — Proteksi IDOR
    const appOwnMatch = pathname.match(/^\/api\/applicant-auth\/application\/([^/]+)$/);
    if (appOwnMatch && req.method === 'GET') {
      const token = getBearerToken(req);
      const payload = verifyToken(token);
      if (!payload || payload.role !== 'APPLICANT') {
        res.writeHead(401, { 'Content-Type': 'application/json' });
        return res.end(JSON.stringify({ detail: "Autentikasi peserta diperlukan." }));
      }
      const targetNik = decodeURIComponent(appOwnMatch[1]).trim();
      if (payload.nik !== targetNik) {
        res.writeHead(403, { 'Content-Type': 'application/json' });
        return res.end(JSON.stringify({ detail: "Akses ditolak. Anda hanya dapat mengakses data pendaftaran milik Anda sendiri." }));
      }
      const applicant = applicants.find((a) => a.nik === targetNik);
      if (!applicant) {
        res.writeHead(404, { 'Content-Type': 'application/json' });
        return res.end(JSON.stringify({ detail: "Data pendaftaran tidak ditemukan." }));
      }
      res.writeHead(200, { 'Content-Type': 'application/json' });
      return res.end(JSON.stringify(sanitizeApplicant(applicant)));
    }

    // 6-auth-4. Applicant Authenticated Document Upload (POST /api/applicant-auth/documents)
    if (pathname === '/api/applicant-auth/documents' && req.method === 'POST') {
      const token = getBearerToken(req);
      const payload = verifyToken(token);
      if (!payload || payload.role !== 'APPLICANT') {
        res.writeHead(401, { 'Content-Type': 'application/json' });
        return res.end(JSON.stringify({ detail: "Autentikasi peserta diperlukan untuk mengunggah dokumen." }));
      }
      const applicant = applicants.find((a) => a.id === payload.sub);
      if (!applicant) {
        res.writeHead(404, { 'Content-Type': 'application/json' });
        return res.end(JSON.stringify({ detail: "Data peserta tidak ditemukan." }));
      }
      const allowedStages = ['STAGE_B_BRIEFING', 'STAGE_C_MCU', 'STAGE_D_REGISTRATION'];
      if (!allowedStages.includes(applicant.current_stage)) {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        return res.end(JSON.stringify({ detail: "Unggah dokumen persyaratan mandiri hanya tersedia mulai Tahap B (sebelum Briefing) hingga Tahap D (Registrasi & SPDK)." }));
      }
      const parsedFile = parseMultipartFileBuffer(rawBodyBuffer, req.headers['content-type']);
      const validation = validateApplicantPdfBuffer(parsedFile);
      if (!validation.ok) {
        res.writeHead(validation.status, { 'Content-Type': 'application/json' });
        return res.end(JSON.stringify({ detail: validation.detail }));
      }
      const { docType } = extractUploadMetadata(body, parsedBody);
      const dir = ensureApplicantDocDir(applicant.id);
      const now = new Date().toISOString();
      const storedFilename = `${docType}_${Date.now()}_${crypto.randomBytes(4).toString('hex')}.pdf`;
      fs.writeFileSync(path.join(dir, storedFilename), parsedFile.fileBuffer);

      if (!applicant.documents) applicant.documents = [];
      const existingDoc = applicant.documents.find((d) => d.doc_type === docType);
      const replacementHistory = Array.isArray(existingDoc?.replacement_history)
        ? [...existingDoc.replacement_history]
        : [];

      if (existingDoc) {
        if (existingDoc.stored_filename) {
          const oldFullPath = path.join(dir, existingDoc.stored_filename);
          if (fs.existsSync(oldFullPath)) {
            const archiveDir = path.join(dir, 'archive');
            if (!fs.existsSync(archiveDir)) fs.mkdirSync(archiveDir, { recursive: true });
            try {
              fs.renameSync(oldFullPath, path.join(archiveDir, existingDoc.stored_filename));
            } catch {}
          }
        }
        replacementHistory.push({
          previous_filename: existingDoc.original_filename,
          new_filename: parsedFile.filename,
          previous_size_bytes: existingDoc.file_size_bytes || 0,
          replaced_by: applicant.email || applicant.name || 'Peserta',
          replaced_at: now,
        });
      }

      const newDoc = {
        id: existingDoc?.id || "doc-" + Date.now(),
        doc_type: docType,
        original_filename: parsedFile.filename,
        stored_filename: storedFilename,
        file_size_bytes: parsedFile.fileBuffer.length,
        uploaded_at: now,
        updated_at: now,
        replacement_history: replacementHistory,
      };
      applicant.documents = applicant.documents.filter((d) => d.doc_type !== docType);
      applicant.documents.push(newDoc);
      applicant.updated_at = now;
      persistApplicantsState();
      res.writeHead(existingDoc ? 200 : 201, { 'Content-Type': 'application/json' });
      return res.end(JSON.stringify(newDoc));
    }

    // 6-auth-4b. Applicant Authenticated Document Preview & Download
    // (GET /api/applicant-auth/documents/:docId/view | /download)
    const applicantDocActionMatch = pathname.match(
      /^\/api\/applicant-auth\/documents\/([^/]+)\/(view|download)$/
    );
    if (applicantDocActionMatch && req.method === 'GET') {
      const token = getBearerToken(req);
      const payload = verifyToken(token);
      if (!payload || payload.role !== 'APPLICANT') {
        res.writeHead(401, { 'Content-Type': 'application/json' });
        return res.end(JSON.stringify({ detail: "Autentikasi peserta diperlukan untuk mengakses dokumen." }));
      }
      const applicant = applicants.find((a) => a.id === payload.sub);
      if (!applicant) {
        res.writeHead(404, { 'Content-Type': 'application/json' });
        return res.end(JSON.stringify({ detail: "Data peserta tidak ditemukan." }));
      }
      const docId = decodeURIComponent(applicantDocActionMatch[1]);
      const action = applicantDocActionMatch[2];
      const doc = (applicant.documents || []).find((d) => d.id === docId);
      if (!doc) {
        res.writeHead(403, { 'Content-Type': 'application/json' });
        return res.end(JSON.stringify({ detail: "Dokumen tidak ditemukan atau bukan milik akun Anda." }));
      }
      const filePath = doc.stored_filename
        ? path.join(ensureApplicantDocDir(applicant.id), doc.stored_filename)
        : null;
      if (!filePath || !fs.existsSync(filePath)) {
        res.writeHead(404, { 'Content-Type': 'application/json' });
        return res.end(JSON.stringify({ detail: "File fisik dokumen belum tersedia di server." }));
      }
      const fileBuffer = fs.readFileSync(filePath);
      const safeName = (doc.original_filename || `${doc.doc_type}.pdf`).replace(/"/g, '');
      res.writeHead(200, {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `${action === 'download' ? 'attachment' : 'inline'}; filename="${safeName}"`,
        'Content-Length': fileBuffer.length,
        'Cache-Control': 'no-store',
      });
      return res.end(fileBuffer);
    }

    // 6-auth-5. Applicant Logout (POST /api/applicant-auth/logout)
    if (pathname === '/api/applicant-auth/logout' && req.method === 'POST') {
      const token = getBearerToken(req);
      if (token) {
        revokedTokens.add(token);
      }
      res.writeHead(200, { 'Content-Type': 'application/json' });
      return res.end(JSON.stringify({ message: "Berhasil keluar dari sesi peserta." }));
    }

    // 6a. Public Track Status by NIK — DINONAKTIFKAN (diganti login email peserta)
    const trackMatch = pathname.match(/^\/api\/applicants\/track\/([^/]+)$/);
    if (trackMatch && req.method === 'GET') {
      res.writeHead(410, { 'Content-Type': 'application/json' });
      return res.end(JSON.stringify({
        detail: "Pencarian status publik berbasis NIK telah dinonaktifkan. Silakan login menggunakan email Anda untuk melihat status pengajuan."
      }));
    }

    // 6b. Public Self-Service Document Upload by NIK — DINONAKTIFKAN (diganti POST /api/applicant-auth/documents)
    const trackDocMatch = pathname.match(/^\/api\/applicants\/track\/([^/]+)\/documents$/);
    if (trackDocMatch && req.method === 'POST') {
      res.writeHead(410, { 'Content-Type': 'application/json' });
      return res.end(JSON.stringify({
        detail: "Unggah dokumen publik berbasis NIK telah dinonaktifkan. Silakan login menggunakan email Anda untuk mengunggah dokumen."
      }));
    }

    // 7. Get Single Applicant Detail (GET /api/applicants/{id})
    const singleMatch = pathname.match(/^\/api\/applicants\/([^/]+)$/);
    if (singleMatch && req.method === 'GET') {
      const applicantId = singleMatch[1];
      const applicant = applicants.find((a) => a.id === applicantId);
      if (applicant) {
        res.writeHead(200, { 'Content-Type': 'application/json' });
        return res.end(JSON.stringify(sanitizeApplicant(applicant)));
      } else {
        res.writeHead(404, { 'Content-Type': 'application/json' });
        return res.end(JSON.stringify({ detail: "Kandidat tidak ditemukan" }));
      }
    }

    // 8. Update Internal Candidate Fields (PATCH /api/applicants/{id})
    if (singleMatch && req.method === 'PATCH') {
      const applicantId = singleMatch[1];
      const applicant = applicants.find((a) => a.id === applicantId);
      if (applicant) {
        Object.assign(applicant, parsedBody);
        applicant.updated_at = new Date().toISOString();
        persistApplicantsState();
        res.writeHead(200, { 'Content-Type': 'application/json' });
        return res.end(JSON.stringify(sanitizeApplicant(applicant)));
      } else {
        res.writeHead(404, { 'Content-Type': 'application/json' });
        return res.end(JSON.stringify({ detail: "Kandidat tidak ditemukan" }));
      }
    }

    // 9. Move Card / Change Stage (PATCH /api/applicants/{id}/stage)
    const stageMatch = pathname.match(/^\/api\/applicants\/([^/]+)\/stage$/);
    if (stageMatch && req.method === 'PATCH') {
      const applicantId = stageMatch[1];
      const targetStage = parsedBody.target_stage;
      const notes = parsedBody.notes || "Perpindahan tahapan oleh Admin HC.";

      const applicant = applicants.find((a) => a.id === applicantId);
      if (applicant) {
        const fromStage = applicant.current_stage;
        applicant.current_stage = targetStage;
        applicant.updated_at = new Date().toISOString();
        if (!applicant.stage_histories) applicant.stage_histories = [];
        applicant.stage_histories.push({
          from_stage: fromStage,
          to_stage: targetStage,
          notes: notes,
          transition_at: new Date().toISOString(),
        });
        persistApplicantsState();
        res.writeHead(200, { 'Content-Type': 'application/json' });
        return res.end(JSON.stringify(sanitizeApplicant(applicant)));
      } else {
        res.writeHead(404, { 'Content-Type': 'application/json' });
        return res.end(JSON.stringify({ detail: "Kandidat tidak ditemukan" }));
      }
    }

    // 10. Upload Document (POST /api/applicants/{id}/documents)
    const docMatch = pathname.match(/^\/api\/applicants\/([^/]+)\/documents$/);
    if (docMatch && req.method === 'POST') {
      const applicantId = docMatch[1];
      const applicant = applicants.find((a) => a.id === applicantId);
      if (applicant) {
        const { docType, filename, contentType } = extractUploadMetadata(body, parsedBody);
        if (!isValidPdfUpload(filename, contentType)) {
          res.writeHead(400, { 'Content-Type': 'application/json' });
          return res.end(JSON.stringify({ detail: "Format berkas tidak valid. Hanya dokumen berformat PDF (.pdf) yang diperbolehkan." }));
        }
        const newDoc = {
          id: "doc-" + Date.now(),
          doc_type: docType,
          original_filename: filename,
          file_size_bytes: 450000,
          uploaded_at: new Date().toISOString(),
        };
        if (!applicant.documents) applicant.documents = [];
        // Replace existing doc of same type
        applicant.documents = applicant.documents.filter(d => d.doc_type !== docType);
        applicant.documents.push(newDoc);
        applicant.updated_at = new Date().toISOString();
        persistApplicantsState();
        res.writeHead(201, { 'Content-Type': 'application/json' });
        return res.end(JSON.stringify(newDoc));
      } else {
        res.writeHead(404, { 'Content-Type': 'application/json' });
        return res.end(JSON.stringify({ detail: "Kandidat tidak ditemukan" }));
      }
    }

    // 404 Fallback
    res.writeHead(404, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ detail: "Endpoint tidak ditemukan" }));
  });
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(`🚀 Standalone PPA-BIB Backend Server running at http://localhost:${PORT}`);
  console.log(`📋 Total Dummy Candidates Loaded: ${applicants.length}`);
});
