import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  Briefcase,
  Building2,
  CheckCircle2,
  ClipboardCheck,
  Compass,
  ExternalLink,
  FileCheck2,
  FileText,
  HardHat,
  HeartPulse,
  Laptop,
  Lightbulb,
  LogIn,
  MapPin,
  Menu,
  Navigation,
  Package,
  Search,
  ShieldCheck,
  Sparkles,
  Trophy,
  UserPlus,
  Users,
  Wrench,
  X,
} from 'lucide-react';

const GOOGLE_MAPS_URL =
  'https://www.google.com/maps/search/?api=1&query=PT+Putra+Perkasa+Abadi+Site+Borneo+Indobara';

const GOOGLE_MAPS_EMBED_URL =
  'https://maps.google.com/maps?q=PT+Putra+Perkasa+Abadi+Site+Borneo+Indobara&t=&z=13&ie=UTF8&iwloc=&output=embed';

const NAV_LINKS = [
  { href: '#tentang', label: 'Tentang PPA' },
  { href: '#nilai-inti', label: 'Nilai Inti' },
  { href: '#program', label: 'Program Magang' },
  { href: '#alur', label: 'Alur Seleksi' },
  { href: '#persyaratan', label: 'Persyaratan' },
  { href: '#cerita', label: 'Cerita Peserta' },
  { href: '#lokasi', label: 'Lokasi Site' },
];

const OFFICIAL_CORE_VALUES = [
  {
    number: '01',
    title: 'Ketakwaan Kepada Tuhan YME',
    icon: Sparkles,
    description:
      'Sikap yang mencerminkan keimanan, ketaatan menjalankan ibadah, dan penghormatan terhadap ajaran agama/kepercayaan yang dianut.',
  },
  {
    number: '02',
    title: 'Integritas',
    icon: ShieldCheck,
    description:
      'Konsistensi antara ucapan dengan tindakan dalam menjunjung profesionalisme serta kepatuhan terhadap aturan dan sistem yang berlaku di perusahaan.',
  },
  {
    number: '03',
    title: 'Kerja Sama Tim',
    icon: Users,
    description:
      'Sinergi dalam menciptakan kekompakan dan suasana kondusif untuk mencapai tujuan perusahaan.',
  },
  {
    number: '04',
    title: 'Kreativitas',
    icon: Lightbulb,
    description:
      'Kemampuan menghasilkan peluang perbaikan dan merealisasikan alternatif solusi dari permasalahan.',
  },
  {
    number: '05',
    title: 'Semangat untuk Menang',
    icon: Trophy,
    description:
      'Cara berpikir dan bersikap yang tekun, tangguh, pantang menyerah, dan berupaya memberikan kinerja terbaik dalam situasi apapun.',
  },
  {
    number: '06',
    title: 'Kesempurnaan Kerja',
    icon: Award,
    description:
      'Komitmen untuk mencapai hasil yang unggul dengan mengutamakan keamanan, keselamatan, dan kepatuhan pada prosedur dan aturan kerja.',
  },
];

const HERO_HIGHLIGHTS = [
  {
    icon: ClipboardCheck,
    title: '6 Tahap Seleksi Transparan',
    desc: 'Proses terstruktur dari screening hingga onsite.',
  },
  {
    icon: Search,
    title: 'Pelacakan Mandiri via NIK',
    desc: 'Pantau progres seleksi dan unggah berkas secara real-time.',
  },
  {
    icon: ShieldCheck,
    title: 'Standar K3LH & Mine Permit',
    desc: 'Pembekalan keselamatan kerja tambang berstandar tinggi.',
  },
  {
    icon: Award,
    title: 'Mentoring Profesional & Sertifikat',
    desc: 'Bimbingan langsung praktisi lapangan dan sertifikat resmi.',
  },
];

const CORE_VALUES = [
  {
    icon: ShieldCheck,
    title: 'Safety First (K3LH)',
    desc: 'Keselamatan dan kesehatan kerja menjadi prioritas utama di setiap lini operasional pertambangan.',
  },
  {
    icon: CheckCircle2,
    title: 'Integritas & Profesionalisme',
    desc: 'Menjunjung tinggi etika kerja, disiplin, dan tanggung jawab dalam setiap penugasan.',
  },
  {
    icon: Compass,
    title: 'Keunggulan Operasional',
    desc: 'Standar produktivitas dan keandalan operasional yang konsisten di Site Borneo Indobara.',
  },
  {
    icon: Users,
    title: 'Pengembangan Talenta Muda',
    desc: 'Komitmen nyata membina mahasiswa dan siswa SMK siap terjun ke dunia industri.',
  },
];

const PLACEMENT_DIVISIONS = [
  {
    icon: HardHat,
    title: 'Mine Engineering & Operation',
    desc: 'Perencanaan tambang, pengawasan operasional pit, evaluasi produksi, dan manajemen geoteknik.',
  },
  {
    icon: Wrench,
    title: 'Plant & Maintenance',
    desc: 'Pemeliharaan alat berat, inspeksi unit mekanikal-elektrikal, serta keandalan workshop.',
  },
  {
    icon: ShieldCheck,
    title: 'HSE / K3LH',
    desc: 'Implementasi keselamatan pertambangan, inspeksi K3, pengelolaan lingkungan, dan induksi.',
  },
  {
    icon: Users,
    title: 'Human Capital & General Affairs (HCGA)',
    desc: 'Pengelolaan SDM, administrasi pemagangan, pengembangan talenta, dan layanan umum site.',
  },
  {
    icon: Package,
    title: 'Supply Chain & Logistik',
    desc: 'Manajemen persediaan suku cadang, pergudangan, pengadaan, dan distribusi kebutuhan site.',
  },
  {
    icon: Laptop,
    title: 'IT & Sistem Informasi',
    desc: 'Dukungan infrastruktur jaringan, sistem pelaporan digital, dan pemeliharaan perangkat operasional.',
  },
];

const INTERN_BENEFITS = [
  'Bimbingan langsung oleh mentor lapangan berpengalaman di industri pertambangan.',
  'Pengenalan budaya keselamatan tambang (K3LH) dan proses induksi Mine Permit BIB.',
  'Keterlibatan dalam proyek dan alur kerja nyata sesuai bidang keilmuan.',
  'Sertifikat resmi penyelesaian program magang dari PT Putra Perkasa Abadi.',
];

const SELECTION_STAGES = [
  {
    letter: 'A',
    title: 'Screening & Berkas Awal',
    desc: 'Pendaftaran online melalui portal resmi dan verifikasi kelayakan awal oleh tim Human Capital.',
  },
  {
    letter: 'B',
    title: 'Penjadwalan Briefing',
    desc: 'Sesi pengarahan awal komitmen magang. Unggah 5 berkas PDF mandiri mulai dibuka pada tahap ini.',
  },
  {
    letter: 'C',
    title: 'Medical Check Up (MCU)',
    desc: 'Pemeriksaan kesehatan kerja di fasilitas rujukan untuk memastikan status Fit to Work.',
  },
  {
    letter: 'D',
    title: 'Registrasi & Dokumen SPDK',
    desc: 'Verifikasi akhir seluruh berkas persyaratan termasuk Surat Pernyataan Diri & Keluarga bermaterai.',
  },
  {
    letter: 'E',
    title: 'Pengajuan Mine Permit',
    desc: 'Proses induksi keselamatan dan penerbitan izin akses resmi area tambang PT Borneo Indobara.',
  },
  {
    letter: 'F',
    title: 'Kedatangan Onsite BIB',
    desc: 'Penempatan resmi di divisi tujuan, orientasi lokasi kerja, dan pelaksanaan magang aktif.',
  },
];

const PARTICIPANT_CRITERIA = [
  'Mahasiswa aktif (D3/D4/S1) atau Siswa SMK yang sedang menempuh program PKL/Magang wajib atau mandiri.',
  'Terbuka untuk peserta Domisili Lokal (Tanah Bumbu & Kalimantan Selatan) maupun Non-Lokal dari seluruh Indonesia.',
  'Sehat jasmani dan rohani serta siap mengikuti pemeriksaan Medical Check Up (MCU) berstandar tambang.',
  'Bersedia mematuhi seluruh peraturan keselamatan pertambangan (K3LH), Golden Rules, dan tata tertib site.',
];

const REQUIRED_DOCUMENTS = [
  {
    code: 'KTP',
    name: 'Kartu Tanda Penduduk (KTP)',
    note: 'Identitas diri resmi yang masih berlaku dan terbaca jelas.',
  },
  {
    code: 'CV',
    name: 'Curriculum Vitae (CV) Terbaru',
    note: 'Memuat profil pendidikan, keahlian, dan pengalaman organisasi.',
  },
  {
    code: 'KK',
    name: 'Kartu Keluarga (KK)',
    note: 'Dokumen keluarga untuk keperluan verifikasi data dan darurat.',
  },
  {
    code: 'SPDK',
    name: 'Format SPDK Resmi',
    note: 'Dicetak, ditandatangani di atas materai Rp 10.000, dan disetujui orang tua/wali.',
  },
  {
    code: 'SURAT PENGANTAR',
    name: 'Surat Pengantar Kampus / Sekolah',
    note: 'Surat permohonan resmi praktik kerja / magang dari institusi pendidikan.',
  },
];

const TESTIMONIALS = [
  {
    initials: 'AF',
    avatarBg: 'bg-[#282829]',
    name: 'Ahmad Fauzan',
    origin: 'Universitas Lambung Mangkurat',
    division: 'Mine Engineering & Operation',
    quote:
      'Pengalaman di Site BIB membuka wawasan saya tentang perencanaan pit dan disiplin K3LH. Mentor lapangan selalu membimbing dengan sabar dari hari pertama.',
  },
  {
    initials: 'SN',
    avatarBg: 'bg-[#E4000C]',
    name: 'Siti Nurhaliza',
    origin: 'Politeknik Negeri Banjarmasin',
    division: 'Plant & Maintenance',
    quote:
      'Saya belajar langsung prosedur inspeksi dan perawatan alat berat berstandar industri. Proses seleksinya sangat transparan karena status tiap tahap bisa dipantau mandiri.',
  },
  {
    initials: 'RR',
    avatarBg: 'bg-[#454545]',
    name: 'Rizky Ramadhan',
    origin: 'Universitas Mulawarman',
    division: 'Human Capital & General Affairs',
    quote:
      'Budaya profesionalisme dan keselamatan di PT PPA sangat terasa. Keterlibatan dalam proyek nyata di HCGA membuat saya jauh lebih siap memasuki dunia kerja.',
  },
];

export const LandingPage = () => {
  const [menuOpen, setMenuOpen] = useState(false);
  const headerRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (headerRef.current && !headerRef.current.contains(event.target)) {
        setMenuOpen(false);
      }
    };

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setMenuOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  return (
    <div className="min-h-screen bg-[#F1F1F1] text-[#282829] flex flex-col">
      {/* 1. Navbar Putih Bersih dengan Tombol Aksi Terpisah & Floating Dropdown Menu */}
      <header
        ref={headerRef}
        className="sticky top-0 z-40 border-t-4 border-[#E4000C] bg-white/95 backdrop-blur border-b border-[#DDDDDD]"
      >
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-2 sm:gap-4">
          {/* Kiri: Logo & Nama Perusahaan + Tombol Menu di sebelah kanannya */}
          <div className="flex items-center gap-3 sm:gap-5 shrink-0">
            <Link
              to="/"
              onClick={() => setMenuOpen(false)}
              className="flex items-center gap-2.5 sm:gap-3.5 shrink-0"
            >
              <img
                src="/ppa-logo.png"
                alt="Logo PT Putra Perkasa Abadi"
                className="h-9 sm:h-11 w-auto object-contain"
              />
              <div className="leading-tight">
                <span className="block text-xs sm:text-base font-extrabold text-[#282829] tracking-tight">
                  PT Putra Perkasa Abadi
                </span>
                <span className="block text-[10px] sm:text-[11px] font-semibold text-[#E4000C] uppercase tracking-wider">
                  Site Borneo Indobara
                </span>
              </div>
            </Link>

            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-label={menuOpen ? 'Tutup Menu Navigasi' : 'Buka Menu Navigasi'}
              aria-expanded={menuOpen}
              aria-controls="floating-nav-dropdown"
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 sm:px-3.5 sm:py-2 rounded-lg border text-[11px] sm:text-xs font-bold transition-colors shrink-0 ${
                menuOpen
                  ? 'bg-[#E4000C] border-[#E4000C] text-white'
                  : 'bg-white border-[#DDDDDD] text-[#282829] hover:border-[#E4000C] hover:text-[#E4000C]'
              }`}
            >
              {menuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
              <span>Menu</span>
            </button>
          </div>

          {/* Kanan: Daftar | Login | Cek Status Pengajuan */}
          <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
            <Link
              to="/register"
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 sm:px-4 sm:py-2 rounded-lg bg-[#E4000C] hover:bg-[#C4141B] text-white text-[11px] sm:text-xs font-bold shadow-sm transition-colors whitespace-nowrap"
            >
              <UserPlus className="w-3.5 h-3.5 shrink-0" />
              <span>Daftar</span>
            </Link>
            <Link
              to="/login"
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 sm:px-3.5 sm:py-2 rounded-lg border border-[#282829] text-[#282829] hover:bg-[#282829]/5 text-[11px] sm:text-xs font-bold transition-colors whitespace-nowrap"
            >
              <LogIn className="w-3.5 h-3.5 shrink-0" />
              <span>Login</span>
            </Link>
            <Link
              to="/cek-status"
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 sm:px-3.5 sm:py-2 rounded-lg border border-[#DDDDDD] text-[#282829] hover:border-[#E4000C] hover:text-[#E4000C] text-[11px] sm:text-xs font-bold transition-colors whitespace-nowrap"
            >
              <Search className="w-3.5 h-3.5 shrink-0" />
              <span className="hidden md:inline">Cek Status Pengajuan</span>
              <span className="md:hidden">Cek Status</span>
            </Link>
          </div>
        </div>

        {/* Floating Dropdown Menu (position: absolute, tidak menggeser landing page, hanya 7 menu tanpa panah) */}
        <div
          id="floating-nav-dropdown"
          className={`absolute left-3 sm:left-6 lg:left-8 top-full mt-2 w-64 sm:w-72 z-50 rounded-2xl bg-white border border-[#DDDDDD] shadow-xl p-2 transition-all duration-200 ease-out origin-top-left ${
            menuOpen
              ? 'opacity-100 scale-100 translate-y-0 pointer-events-auto'
              : 'opacity-0 scale-95 -translate-y-2 pointer-events-none'
          }`}
        >
          <nav aria-label="Navigasi Utama" className="flex flex-col space-y-1">
            {NAV_LINKS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMenuOpen(false)}
                className="px-3.5 py-2.5 rounded-xl text-sm font-semibold text-[#282829] hover:bg-[#F1F1F1] hover:text-[#E4000C] transition-colors block"
              >
                {item.label}
              </a>
            ))}
          </nav>
        </div>
      </header>

      <main className="flex-1">
        {/* 2. Hero Section (Korporat Industrial ppa.co.id: Charcoal #282829 + Brand Red #E4000C) */}
        <section className="relative overflow-hidden bg-gradient-to-br from-[#282829] via-[#1E1E1F] to-[#3A3A3C] text-white">
          <div
            aria-hidden="true"
            className="absolute inset-0 opacity-10"
            style={{
              backgroundImage:
                'radial-gradient(circle at 1px 1px, rgba(255,255,255,0.45) 1px, transparent 0)',
              backgroundSize: '28px 28px',
            }}
          />
          <div
            aria-hidden="true"
            className="absolute -top-24 -right-24 w-96 h-96 rounded-full bg-[#E4000C]/20 blur-3xl pointer-events-none"
          />
          <div
            aria-hidden="true"
            className="absolute bottom-0 left-1/4 w-80 h-80 rounded-full bg-[#E4000C]/10 blur-3xl pointer-events-none"
          />

          <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-14 lg:pt-24 lg:pb-20">
            <div className="max-w-3xl space-y-6">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 border border-white/20 text-[#F1F1F1] text-xs font-bold tracking-wide">
                <MapPin className="w-3.5 h-3.5 text-[#E4000C] shrink-0" />
                <span>Program Pemagangan &amp; PKL Resmi • Site Borneo Indobara, Kalimantan Selatan</span>
              </div>

              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold leading-tight tracking-tight text-white">
                Bangun Karier dan Pengalaman Nyata di Industri Pertambangan Bersama PT Putra Perkasa Abadi
              </h1>

              <p className="text-sm sm:text-base lg:text-lg text-[#F1F1F1]/85 leading-relaxed max-w-2xl">
                PT Putra Perkasa Abadi (PPA) berkomitmen membina talenta muda dari kalangan Mahasiswa dan Siswa SMK melalui praktik kerja lapangan langsung di operasional Site Borneo Indobara dengan standar keselamatan kerja (K3LH) tertinggi.
              </p>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5 pt-2">
                <Link
                  to="/register"
                  className="px-6 py-3.5 rounded-xl bg-[#E4000C] hover:bg-[#C4141B] text-white text-sm font-bold inline-flex items-center justify-center gap-2 shadow-lg shadow-[#E4000C]/25 transition-all"
                >
                  <span>Daftar Magang Sekarang</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  to="/cek-status"
                  className="px-6 py-3.5 rounded-xl border border-white/70 hover:bg-white/10 text-white text-sm font-bold inline-flex items-center justify-center gap-2 transition-all"
                >
                  <Search className="w-4 h-4" />
                  <span>Cek Status Pendaftaran</span>
                </Link>
              </div>
            </div>

            {/* Strip 4 Kartu Sorotan Ringkas */}
            <div className="mt-12 lg:mt-16 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {HERO_HIGHLIGHTS.map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.title}
                    className="rounded-2xl bg-white/10 backdrop-blur-sm border border-white/15 p-5 flex items-start gap-3.5 hover:bg-white/15 transition-colors"
                  >
                    <div className="w-10 h-10 rounded-xl bg-[#E4000C] text-white flex items-center justify-center shrink-0">
                      <Icon className="w-5 h-5" />
                    </div>
                    <div>
                      <h2 className="text-sm font-bold text-white leading-snug">{item.title}</h2>
                      <p className="text-xs text-[#F1F1F1]/80 mt-1 leading-relaxed">{item.desc}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* 3. Tentang PT Putra Perkasa Abadi (#tentang) */}
        <section id="tentang" className="bg-white py-16 lg:py-24 border-b border-[#DDDDDD]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
              {/* Profil Ringkas Kiri */}
              <div className="lg:col-span-5 space-y-5">
                <div className="w-12 h-1 bg-[#E4000C] rounded-full" />
                <span className="block text-xs font-bold uppercase tracking-widest text-[#E4000C]">
                  Tentang Perusahaan
                </span>
                <h2 className="text-2xl sm:text-3xl font-extrabold text-[#282829] tracking-tight">
                  PT Putra Perkasa Abadi – Site Borneo Indobara
                </h2>
                <p className="text-sm sm:text-base text-[#454545] leading-relaxed">
                  PT Putra Perkasa Abadi (PPA) adalah perusahaan jasa kontraktor pertambangan terkemuka di Indonesia yang mengedepankan keunggulan operasional dan budaya keselamatan kerja (<em>Safety First</em>) di setiap proyek strategis, termasuk operasional di Site Borneo Indobara, Kabupaten Tanah Bumbu, Kalimantan Selatan.
                </p>
                <p className="text-sm text-[#454545] leading-relaxed">
                  Melalui Program Pemagangan &amp; PKL resmi, PPA berperan aktif dalam pengembangan sumber daya manusia berkualitas—memberikan kesempatan bagi generasi muda untuk memahami standar industri tambang modern secara langsung.
                </p>
                <div className="pt-2">
                  <a
                    href="https://ppa.co.id/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#282829] hover:bg-[#E4000C] text-white text-xs sm:text-sm font-bold transition-colors shadow-sm"
                  >
                    <span>Kunjungi Situs Resmi ppa.co.id</span>
                    <ExternalLink className="w-4 h-4" />
                  </a>
                </div>
              </div>

              {/* 4 Kartu Nilai Utama Kanan */}
              <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-5">
                {CORE_VALUES.map((val) => {
                  const Icon = val.icon;
                  return (
                    <div
                      key={val.title}
                      className="rounded-2xl bg-[#F5F5F5] border border-[#DDDDDD] p-6 hover:border-[#E4000C] transition-colors"
                    >
                      <div className="w-11 h-11 rounded-xl bg-[#282829] text-white flex items-center justify-center mb-4">
                        <Icon className="w-5 h-5" />
                      </div>
                      <h3 className="text-base font-bold text-[#282829]">{val.title}</h3>
                      <p className="text-xs sm:text-sm text-[#454545] mt-2 leading-relaxed">
                        {val.desc}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        {/* 3b. Nilai Inti (Core Values) Resmi PT Putra Perkasa Abadi (#nilai-inti) */}
        <section id="nilai-inti" className="bg-[#282829] text-white py-16 lg:py-24 border-b border-white/10">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
            {/* Header & Infografis Pilar Korporat */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
              <div className="lg:col-span-7 space-y-4">
                <div className="w-12 h-1 bg-[#E4000C] rounded-full" />
                <span className="block text-xs font-bold uppercase tracking-widest text-[#E4000C]">
                  Nilai Inti Perusahaan
                </span>
                <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-white">
                  Nilai-nilai di Balik Setiap Langkah Kami
                </h2>
                <p className="text-sm sm:text-base text-[#F1F1F1]/80 leading-relaxed max-w-2xl">
                  Nilai yang menjadi cara bekerja, berkolaborasi, dan menghasilkan kinerja terbaik di setiap langkah bisnis PT Putra Perkasa Abadi — sekaligus menjadi pedoman budaya kerja bagi seluruh peserta magang di Site Borneo Indobara.
                </p>
              </div>

              {/* Visual / Grafik Infografis 6 Pilar Korporat (SVG) */}
              <div className="lg:col-span-5 bg-white/[0.04] border border-white/10 rounded-3xl p-6">
                <div className="flex items-center justify-between mb-4">
                  <span className="text-xs font-bold uppercase tracking-wider text-[#F1F1F1]">
                    6 Pilar Budaya Kerja PPA
                  </span>
                  <span className="text-[11px] font-mono font-bold px-2.5 py-0.5 rounded-full bg-[#E4000C] text-white">
                    CORE VALUES
                  </span>
                </div>
                <svg
                  viewBox="0 0 360 150"
                  className="w-full h-auto"
                  role="img"
                  aria-label="Grafik 6 Pilar Nilai Inti PT Putra Perkasa Abadi"
                >
                  {/* Baseline */}
                  <line x1="16" y1="126" x2="344" y2="126" stroke="#454545" strokeWidth="2" />
                  {/* 6 Pillar Bars */}
                  {[
                    { x: 24, h: 72, label: '01', tag: 'Takwa', fill: '#E4000C' },
                    { x: 78, h: 92, label: '02', tag: 'Integritas', fill: '#FFFFFF' },
                    { x: 132, h: 80, label: '03', tag: 'Tim', fill: '#E4000C' },
                    { x: 186, h: 86, label: '04', tag: 'Kreatif', fill: '#FFFFFF' },
                    { x: 240, h: 96, label: '05', tag: 'Menang', fill: '#E4000C' },
                    { x: 294, h: 108, label: '06', tag: 'Unggul', fill: '#E4000C' },
                  ].map((bar) => (
                    <g key={bar.label}>
                      <rect
                        x={bar.x}
                        y={124 - bar.h}
                        width="38"
                        height={bar.h}
                        rx="6"
                        fill={bar.fill}
                        opacity={bar.fill === '#FFFFFF' ? '0.9' : '1'}
                      />
                      <text
                        x={bar.x + 19}
                        y={124 - bar.h - 8}
                        textAnchor="middle"
                        fill="#F1F1F1"
                        fontSize="10"
                        fontWeight="700"
                      >
                        {bar.label}
                      </text>
                      <text
                        x={bar.x + 19}
                        y="141"
                        textAnchor="middle"
                        fill="#828890"
                        fontSize="9"
                        fontWeight="600"
                      >
                        {bar.tag}
                      </text>
                    </g>
                  ))}
                </svg>
              </div>
            </div>

            {/* Grid 6 Kartu Nilai Inti Resmi */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {OFFICIAL_CORE_VALUES.map((val) => {
                const Icon = val.icon;
                return (
                  <div
                    key={val.number}
                    className="rounded-2xl bg-white/[0.04] border border-white/10 p-6 flex flex-col gap-4 hover:border-[#E4000C] hover:bg-white/[0.07] transition-all"
                  >
                    <div className="flex items-center justify-between">
                      <div className="w-11 h-11 rounded-xl bg-[#E4000C] text-white flex items-center justify-center shrink-0">
                        <Icon className="w-5 h-5" />
                      </div>
                      <span className="text-lg font-extrabold font-mono text-white/30">
                        {val.number}
                      </span>
                    </div>
                    <div>
                      <h3 className="text-base font-bold text-white">{val.title}</h3>
                      <p className="text-xs sm:text-sm text-[#F1F1F1]/75 mt-2 leading-relaxed">
                        {val.description}
                      </p>
                    </div>
                    <div className="mt-auto pt-2">
                      <div className="h-1 w-full bg-white/10 rounded-full overflow-hidden">
                        <div className="h-full w-2/3 bg-[#E4000C] rounded-full" />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* 4. Mengenal Program & Penempatan Peserta Magang (#program) */}
        <section id="program" className="bg-[#F1F1F1] py-16 lg:py-24">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
            <div className="max-w-2xl space-y-3">
              <div className="w-12 h-1 bg-[#E4000C] rounded-full" />
              <span className="block text-xs font-bold uppercase tracking-widest text-[#E4000C]">
                Bidang Penempatan
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#282829] tracking-tight">
                Mengenal Program &amp; Penempatan Peserta Magang
              </h2>
              <p className="text-sm sm:text-base text-[#454545] leading-relaxed">
                Peserta akan ditempatkan pada unit kerja relevan di Site Borneo Indobara sesuai latar belakang program studi atau kompetensi keahlian.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {PLACEMENT_DIVISIONS.map((div) => {
                const Icon = div.icon;
                return (
                  <div
                    key={div.title}
                    className="bg-white rounded-2xl border border-[#DDDDDD] p-6 shadow-sm hover:shadow-md hover:border-[#E4000C] transition-all"
                  >
                    <div className="w-11 h-11 rounded-xl bg-[#E4000C]/10 border border-[#E4000C]/20 text-[#E4000C] flex items-center justify-center mb-4">
                      <Icon className="w-5 h-5" />
                    </div>
                    <h3 className="text-base font-bold text-[#282829]">{div.title}</h3>
                    <p className="text-xs sm:text-sm text-[#454545] mt-2 leading-relaxed">
                      {div.desc}
                    </p>
                  </div>
                );
              })}
            </div>

            {/* Box Ringkasan Manfaat Bagi Peserta Magang */}
            <div className="bg-white rounded-3xl border border-[#DDDDDD] p-6 sm:p-8 shadow-sm">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                <div className="lg:max-w-sm space-y-2">
                  <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#E4000C]">
                    <Sparkles className="w-4 h-4 text-[#E4000C]" />
                    <span>Nilai Tambah Program</span>
                  </div>
                  <h3 className="text-xl font-extrabold text-[#282829]">
                    Manfaat Bagi Peserta Magang
                  </h3>
                  <p className="text-xs sm:text-sm text-[#454545]">
                    Dirancang agar peserta memperoleh pengalaman teknis sekaligus kesiapan budaya kerja industri.
                  </p>
                </div>

                <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  {INTERN_BENEFITS.map((benefit) => (
                    <div
                      key={benefit}
                      className="flex items-start gap-3 p-3.5 rounded-xl bg-[#F5F5F5] border border-[#DDDDDD]"
                    >
                      <CheckCircle2 className="w-4 h-4 text-[#E4000C] mt-0.5 shrink-0" />
                      <span className="text-xs sm:text-sm font-medium text-[#282829] leading-relaxed">
                        {benefit}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 5. Alur Seleksi 6 Tahap Transparan (#alur) */}
        <section id="alur" className="bg-white py-16 lg:py-24 border-y border-[#DDDDDD]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
            <div className="max-w-2xl space-y-3">
              <div className="w-12 h-1 bg-[#E4000C] rounded-full" />
              <span className="block text-xs font-bold uppercase tracking-widest text-[#E4000C]">
                Pipeline Resmi
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#282829] tracking-tight">
                Alur Seleksi 6 Tahap Transparan
              </h2>
              <p className="text-sm sm:text-base text-[#454545] leading-relaxed">
                Setiap tahapan seleksi tercatat secara sistematis dan dapat dipantau langsung melalui halaman pelacakan status mandiri menggunakan 16 digit NIK Anda.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {SELECTION_STAGES.map((stg) => (
                <div
                  key={stg.letter}
                  className="rounded-2xl bg-[#F5F5F5] border border-[#DDDDDD] p-6 flex flex-col gap-3 hover:border-[#E4000C] transition-colors"
                >
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center justify-center w-9 h-9 rounded-xl bg-[#282829] text-white text-sm font-extrabold">
                      {stg.letter}
                    </span>
                    <span className="text-[11px] font-bold uppercase tracking-wider text-[#E4000C] bg-[#E4000C]/10 px-2.5 py-1 rounded-full">
                      Tahap {stg.letter}
                    </span>
                  </div>
                  <h3 className="text-base font-bold text-[#282829]">{stg.title}</h3>
                  <p className="text-xs sm:text-sm text-[#454545] leading-relaxed">{stg.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 6. Persyaratan & Dokumen Wajib (#persyaratan) */}
        <section id="persyaratan" className="bg-[#F1F1F1] py-16 lg:py-24">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
            <div className="max-w-2xl space-y-3">
              <div className="w-12 h-1 bg-[#E4000C] rounded-full" />
              <span className="block text-xs font-bold uppercase tracking-widest text-[#E4000C]">
                Kualifikasi &amp; Berkas
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#282829] tracking-tight">
                Persyaratan &amp; Dokumen Wajib
              </h2>
              <p className="text-sm sm:text-base text-[#454545] leading-relaxed">
                Pastikan Anda memenuhi kriteria peserta dan menyiapkan seluruh berkas persyaratan dalam format PDF sebelum memasuki Tahap B.
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Kolom Kiri: Kriteria Peserta */}
              <div className="bg-white rounded-3xl border border-[#DDDDDD] p-6 sm:p-8 shadow-sm space-y-5">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-[#282829] text-white flex items-center justify-center shrink-0">
                    <Briefcase className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-lg font-extrabold text-[#282829]">Kriteria Peserta</h3>
                    <p className="text-xs text-[#828890]">Kualifikasi umum calon peserta magang / PKL</p>
                  </div>
                </div>

                <ul className="space-y-3.5">
                  {PARTICIPANT_CRITERIA.map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-3 p-3.5 rounded-2xl bg-[#F5F5F5] border border-[#DDDDDD]"
                    >
                      <CheckCircle2 className="w-4 h-4 text-[#E4000C] mt-0.5 shrink-0" />
                      <span className="text-xs sm:text-sm text-[#454545] leading-relaxed">{item}</span>
                    </li>
                  ))}
                </ul>

                <div className="p-4 rounded-2xl bg-[#F5F5F5] border border-[#DDDDDD] flex items-start gap-3 text-xs text-[#282829]">
                  <HeartPulse className="w-4 h-4 text-[#E4000C] mt-0.5 shrink-0" />
                  <span className="leading-relaxed">
                    Pemeriksaan kesehatan kerja (MCU) dilaksanakan pada Tahap C untuk memastikan kesiapan fisik bekerja di area operasional pertambangan.
                  </span>
                </div>
              </div>

              {/* Kolom Kanan: 5 Berkas Wajib PDF */}
              <div className="bg-white rounded-3xl border border-[#DDDDDD] p-6 sm:p-8 shadow-sm space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-[#E4000C] text-white flex items-center justify-center shrink-0">
                      <FileCheck2 className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-lg font-extrabold text-[#282829]">
                        5 Berkas Wajib (Mulai Tahap B)
                      </h3>
                      <p className="text-xs text-[#828890]">
                        Diunggah mandiri melalui portal <span className="font-semibold text-[#282829]">/cek-status</span>
                      </p>
                    </div>
                  </div>
                  <span className="px-3 py-1 rounded-full bg-[#E4000C]/10 border border-[#E4000C]/25 text-[#E4000C] text-[11px] font-bold">
                    Khusus PDF (.pdf) • Maks. 5 MB
                  </span>
                </div>

                <div className="space-y-3">
                  {REQUIRED_DOCUMENTS.map((doc, index) => (
                    <div
                      key={doc.code}
                      className="flex items-start gap-3.5 p-3.5 rounded-2xl bg-[#F5F5F5] border border-[#DDDDDD]"
                    >
                      <span className="w-7 h-7 rounded-lg bg-[#282829] text-white text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                        {index + 1}
                      </span>
                      <div className="flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-sm font-bold text-[#282829]">{doc.name}</span>
                          <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-white border border-[#DDDDDD] text-[#454545]">
                            .PDF
                          </span>
                        </div>
                        <p className="text-xs text-[#454545] mt-1">{doc.note}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 7. Cerita & Pengalaman Peserta Magang (#cerita) */}
        <section id="cerita" className="bg-white py-16 lg:py-24 border-t border-[#DDDDDD]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
            <div className="max-w-2xl space-y-3">
              <div className="w-12 h-1 bg-[#E4000C] rounded-full" />
              <span className="block text-xs font-bold uppercase tracking-widest text-[#E4000C]">
                Testimoni Peserta
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#282829] tracking-tight">
                Cerita &amp; Pengalaman Peserta Magang
              </h2>
              <p className="text-sm sm:text-base text-[#454545] leading-relaxed">
                Kesan peserta dan alumni program magang yang telah merasakan langsung atmosfer kerja profesional di PT Putra Perkasa Abadi Site Borneo Indobara.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {TESTIMONIALS.map((item) => (
                <article
                  key={item.name}
                  className="rounded-2xl bg-[#F5F5F5] border border-[#DDDDDD] p-6 flex flex-col justify-between gap-6 hover:border-[#E4000C] transition-colors"
                >
                  <div className="space-y-3">
                    <div className="inline-flex items-center gap-1.5 text-[11px] font-bold text-[#E4000C] uppercase tracking-wider">
                      <FileText className="w-3.5 h-3.5 text-[#E4000C]" />
                      <span>{item.division}</span>
                    </div>
                    <p className="text-sm text-[#454545] leading-relaxed italic">
                      &ldquo;{item.quote}&rdquo;
                    </p>
                  </div>

                  <div className="flex items-center gap-3 pt-4 border-t border-[#DDDDDD]">
                    <div
                      className={`w-10 h-10 rounded-full ${item.avatarBg} text-white text-xs font-extrabold flex items-center justify-center shrink-0`}
                    >
                      {item.initials}
                    </div>
                    <div>
                      <div className="text-sm font-bold text-[#282829]">{item.name}</div>
                      <div className="text-xs text-[#828890]">{item.origin}</div>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* 7b. Lokasi & Alamat Operasional (#lokasi) */}
        <section id="lokasi" className="bg-[#F1F1F1] py-16 lg:py-24 border-t border-[#DDDDDD]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
              {/* Kolom Kiri: Info Alamat & Akses */}
              <div className="lg:col-span-5 space-y-5">
                <div className="w-12 h-1 bg-[#E4000C] rounded-full" />
                <span className="block text-xs font-bold uppercase tracking-widest text-[#E4000C]">
                  Lokasi &amp; Alamat Operasional
                </span>
                <h2 className="text-2xl sm:text-3xl font-extrabold text-[#282829] tracking-tight">
                  PT Putra Perkasa Abadi – Site Borneo Indobara (BIB)
                </h2>

                <div className="bg-white rounded-2xl border border-[#DDDDDD] p-5 space-y-4 shadow-sm">
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-xl bg-[#E4000C]/10 border border-[#E4000C]/20 text-[#E4000C] flex items-center justify-center shrink-0">
                      <MapPin className="w-5 h-5" />
                    </div>
                    <div>
                      <span className="text-[11px] font-bold uppercase tracking-wider text-[#828890] block">
                        Alamat Lokasi Site Operasional
                      </span>
                      <a
                        href={GOOGLE_MAPS_URL}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-sm font-bold text-[#282829] hover:text-[#E4000C] transition-colors leading-relaxed block mt-0.5"
                      >
                        Area Tambang PT Borneo Indobara, Kec. Angsana, Kab. Tanah Bumbu, Kalimantan Selatan
                      </a>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-[#DDDDDD] flex items-start gap-3">
                    <div className="w-10 h-10 rounded-xl bg-[#F5F5F5] border border-[#DDDDDD] text-[#282829] flex items-center justify-center shrink-0">
                      <Building2 className="w-5 h-5" />
                    </div>
                    <div>
                      <span className="text-[11px] font-bold uppercase tracking-wider text-[#828890] block">
                        Head Office Jakarta (ppa.co.id)
                      </span>
                      <p className="text-xs sm:text-sm text-[#454545] leading-relaxed mt-0.5">
                        Office 8, Lantai 8, SCBD Lot 28 / Senopati Raya 8B, Senayan, Kebayoran Baru, Jakarta Selatan 12190
                      </p>
                    </div>
                  </div>
                </div>

                <div className="pt-1 flex flex-wrap items-center gap-3">
                  <a
                    href={GOOGLE_MAPS_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-5 py-3.5 rounded-xl bg-[#E4000C] hover:bg-[#C4141B] text-white text-xs sm:text-sm font-bold shadow-sm transition-colors"
                  >
                    <MapPin className="w-4 h-4" />
                    <span>Buka di Google Maps</span>
                    <ExternalLink className="w-4 h-4" />
                  </a>
                </div>
              </div>

              {/* Kolom Kanan: Visual Peta Interaktif Google Maps */}
              <div className="lg:col-span-7">
                <div className="rounded-2xl overflow-hidden border border-[#DDDDDD] shadow-sm bg-white">
                  <div className="relative h-72 sm:h-96 w-full bg-[#F5F5F5]">
                    <iframe
                      title="Peta Lokasi PT Putra Perkasa Abadi Site Borneo Indobara"
                      src={GOOGLE_MAPS_EMBED_URL}
                      className="w-full h-full border-0"
                      loading="lazy"
                      referrerPolicy="no-referrer-when-downgrade"
                      allowFullScreen
                    />
                  </div>
                  <div className="px-4 py-3 bg-white border-t border-[#DDDDDD] flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-[#454545] flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-[#E4000C] shrink-0" />
                      <span>Site Borneo Indobara • Kec. Angsana, Kab. Tanah Bumbu</span>
                    </span>
                    <a
                      href={GOOGLE_MAPS_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs font-bold text-[#E4000C] hover:text-[#C4141B] transition-colors shrink-0"
                    >
                      <Navigation className="w-3.5 h-3.5" />
                      <span>Lihat Rute di Google Maps</span>
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 8. Banner CTA */}
        <section className="bg-gradient-to-r from-[#282829] via-[#1E1E1F] to-[#282829] border-t-4 border-[#E4000C] text-white py-14 lg:py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="max-w-2xl space-y-2">
              <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                Siap Memulai Pengalaman Magang di Site Borneo Indobara?
              </h2>
              <p className="text-sm sm:text-base text-[#F1F1F1]/85">
                Daftarkan diri Anda secara online atau pantau progres seleksi Anda kapan saja melalui portal pelacakan mandiri berbasis NIK.
              </p>
            </div>
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0">
              <Link
                to="/register"
                className="px-6 py-3.5 rounded-xl bg-[#E4000C] hover:bg-[#C4141B] text-white text-sm font-bold inline-flex items-center justify-center gap-2 shadow-lg transition-colors"
              >
                <span>Daftar Magang</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/cek-status"
                className="px-6 py-3.5 rounded-xl border border-white/75 hover:bg-white/10 text-white text-sm font-bold inline-flex items-center justify-center gap-2 transition-colors"
              >
                <Search className="w-4 h-4" />
                <span>Cek Status</span>
              </Link>
            </div>
          </div>
        </section>
      </main>

      {/* Footer Korporat (#282829) */}
      <footer className="bg-[#282829] text-[#F1F1F1]/80 border-t border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-white rounded-xl p-1 flex items-center justify-center shrink-0">
                <img
                  src="/ppa-logo.png"
                  alt="Logo PT Putra Perkasa Abadi"
                  className="h-full w-full object-contain"
                />
              </div>
              <div>
                <div className="text-sm font-extrabold text-white">PT Putra Perkasa Abadi</div>
                <div className="text-[11px] font-semibold text-[#E4000C] uppercase tracking-wider">
                  Site Borneo Indobara
                </div>
              </div>
            </div>
            <p className="text-xs text-[#F1F1F1]/75 leading-relaxed max-w-sm">
              Portal resmi pendaftaran dan pelacakan status Program Pemagangan &amp; Praktik Kerja Lapangan PT Putra Perkasa Abadi – Site Borneo Indobara, Tanah Bumbu, Kalimantan Selatan.
            </p>
          </div>

          <div className="space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-white">Navigasi Cepat</h3>
            <ul className="space-y-2 text-xs">
              <li>
                <Link to="/register" className="hover:text-[#E4000C] transition-colors">
                  Formulir Pendaftaran Magang
                </Link>
              </li>
              <li>
                <Link to="/cek-status" className="hover:text-[#E4000C] transition-colors">
                  Cek Status Pendaftaran (NIK)
                </Link>
              </li>
              <li>
                <Link to="/hc-login" className="hover:text-[#E4000C] transition-colors">
                  Portal HC Admin
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-white">Informasi Resmi</h3>
            <div className="flex items-start gap-2 text-xs text-[#F1F1F1]/80">
              <Building2 className="w-4 h-4 text-[#E4000C] shrink-0 mt-0.5" />
              <div>
                <a
                  href={GOOGLE_MAPS_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[#E4000C] transition-colors block"
                >
                  Area Tambang PT Borneo Indobara, Kec. Angsana, Kab. Tanah Bumbu, Kalimantan Selatan
                </a>
                <a
                  href={GOOGLE_MAPS_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-[11px] font-bold text-[#E4000C] hover:text-white mt-1 transition-colors"
                >
                  <MapPin className="w-3 h-3" />
                  <span>Buka Lokasi di Google Maps</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            </div>
            <div>
              <a
                href="https://ppa.co.id/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-bold text-[#E4000C] hover:text-white transition-colors"
              >
                <span>https://ppa.co.id/</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        </div>

        <div className="border-t border-white/10">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] text-[#828890]">
            <span>&copy; 2026 PT Putra Perkasa Abadi – Site Borneo Indobara. Seluruh hak cipta dilindungi.</span>
            <span>Human Capital &amp; General Affairs • Internship Portal</span>
          </div>
        </div>
      </footer>
    </div>
  );
};
