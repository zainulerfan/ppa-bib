import React, { useState, useEffect, useMemo } from 'react';
import { Navbar } from '../components/Navbar';
import { CandidateDrawer } from '../components/CandidateDrawer';
import { SpdkManagementDrawer } from '../components/SpdkManagementPanel';
import { AcceptInternModal } from '../components/AcceptInternModal';
import { CompleteInternModal } from '../components/CompleteInternModal';
import { InternDetailModal } from '../components/InternDetailModal';
import { PPALoader } from '../components/PPALoader';
import { useToast, extractSafeErrorMessage } from '../context/ToastContext';
import api from '../api/axios';
import {
  Users,
  Search,
  Download,
  RefreshCw,
  FileSpreadsheet,
  ArrowRight,
  Eye,
  Building2,
  GraduationCap,
  MapPin,
  CheckCircle2,
  AlertCircle,
  FileCheck,
  ChevronRight,
  SlidersHorizontal,
  Clock,
  ShieldCheck,
  Calendar,
  Layers,
} from 'lucide-react';

const STAGE_CONFIG = [
  {
    key: 'STAGE_A_SCREENING',
    letter: 'A',
    title: 'Tahap A: Screening & Berkas Awal',
    shortTitle: 'Tahap A: Screening',
    description: 'Verifikasi kelayakan berkas awal, kesesuaian jurusan, dan validitas NIK KTP calon peserta.',
    color: 'bg-blue-600',
    badge: 'bg-blue-100 text-blue-900 border-blue-300',
  },
  {
    key: 'STAGE_B_BRIEFING',
    letter: 'B',
    title: 'Tahap B: Penjadwalan Briefing',
    shortTitle: 'Tahap B: Briefing K3',
    description: 'Penjadwalan induksi dasar keselamatan pertambangan dan tata tertib magang PT PPA Site BIB.',
    color: 'bg-purple-600',
    badge: 'bg-purple-100 text-purple-900 border-purple-300',
  },
  {
    key: 'STAGE_C_MCU',
    letter: 'C',
    title: 'Tahap C: Medical Check Up (MCU)',
    shortTitle: 'Tahap C: MCU',
    description: 'Pemeriksaan kesehatan kerja tambang (Klinik Tirta) hingga memperoleh hasil Fit to Work.',
    color: 'bg-sky-600',
    badge: 'bg-sky-100 text-sky-900 border-sky-300',
  },
  {
    key: 'STAGE_D_REGISTRATION',
    letter: 'D',
    title: 'Tahap D: Registrasi & Dokumen SPDK',
    shortTitle: 'Tahap D: Registrasi & SPDK',
    description: 'Pengunggahan berkas KTP, CV, KK, dan Surat Pernyataan Diri & Keluarga (SPDK) bermaterai.',
    color: 'bg-indigo-600',
    badge: 'bg-indigo-100 text-indigo-900 border-indigo-300',
  },
  {
    key: 'STAGE_E_MINE_PERMIT',
    letter: 'E',
    title: 'Tahap E: Pengajuan Mine Permit',
    shortTitle: 'Tahap E: Mine Permit',
    description: 'Pengurusan izin masuk area operasional tambang batubara (Mine Permit PT Borneo Indobara).',
    color: 'bg-emerald-600',
    badge: 'bg-emerald-100 text-emerald-900 border-emerald-300',
  },
  {
    key: 'STAGE_F_ONSITE',
    letter: 'F',
    title: 'Tahap F: Kedatangan Onsite BIB',
    shortTitle: 'Tahap F: Onsite BIB',
    description: 'Penyambutan, alokasi akomodasi (Mess Borneo), dan penempatan unit kerja operasional.',
    color: 'bg-teal-700',
    badge: 'bg-teal-100 text-teal-900 border-teal-300',
  },
];

const NEXT_STAGE_MAP = {
  STAGE_A_SCREENING: 'STAGE_B_BRIEFING',
  STAGE_B_BRIEFING: 'STAGE_C_MCU',
  STAGE_C_MCU: 'STAGE_D_REGISTRATION',
  STAGE_D_REGISTRATION: 'STAGE_E_MINE_PERMIT',
  STAGE_E_MINE_PERMIT: 'STAGE_F_ONSITE',
  STAGE_F_ONSITE: null,
};

export const BoardPage = () => {
  const [boardData, setBoardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  // Filter States
  const [selectedStage, setSelectedStage] = useState('ALL'); // 'ALL' atau key stage
  const [searchQuery, setSearchQuery] = useState('');
  const [domicileFilter, setDomicileFilter] = useState('ALL'); // 'ALL' | 'LOCAL' | 'NON_LOCAL'

  // Drawer & Modal States
  const [selectedApplicant, setSelectedApplicant] = useState(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [spdkDrawerOpen, setSpdkDrawerOpen] = useState(false);

  // Lifecycle States: Peserta Magang Aktif & Peserta Magang Selesai (Arsip Alumni)
  const [activeInterns, setActiveInterns] = useState([]);
  const [completedAlumni, setCompletedAlumni] = useState([]);
  const [acceptApplicant, setAcceptApplicant] = useState(null);
  const [acceptModalOpen, setAcceptModalOpen] = useState(false);
  const [completeIntern, setCompleteIntern] = useState(null);
  const [completeModalOpen, setCompleteModalOpen] = useState(false);
  const [detailIntern, setDetailIntern] = useState(null);
  const [detailInternMode, setDetailInternMode] = useState('active');
  const [detailInternOpen, setDetailInternOpen] = useState(false);

  // Filter, Search & Sort States: Peserta Magang Aktif
  const [activeSearch, setActiveSearch] = useState('');
  const [activeDeptFilter, setActiveDeptFilter] = useState('ALL');
  const [activeSiteFilter, setActiveSiteFilter] = useState('ALL');
  const [activeStatusFilter, setActiveStatusFilter] = useState('ALL');
  const [activeSort, setActiveSort] = useState('start_desc');

  // Filter, Search & Sort States: Peserta Magang Selesai (Arsip Alumni)
  const [alumniSearch, setAlumniSearch] = useState('');
  const [alumniYearFilter, setAlumniYearFilter] = useState('ALL');
  const [alumniDeptFilter, setAlumniDeptFilter] = useState('ALL');
  const [alumniSiteFilter, setAlumniSiteFilter] = useState('ALL');
  const [alumniResultFilter, setAlumniResultFilter] = useState('ALL');
  const [alumniSort, setAlumniSort] = useState('end_desc');
  const toast = useToast();

  const showToast = (message, type = 'success') => {
    toast.show(message, type);
  };

  const fetchBoardData = async (isManual = false, showRefreshToast = false) => {
    if (isManual) setRefreshing(true);
    else setLoading(true);
    setError('');

    if (showRefreshToast) {
      toast.info('Sedang memperbarui data...', 2000);
    }

    try {
      const [boardRes, activeRes, completedRes] = await Promise.allSettled([
        api.get('/applicants/board-summary'),
        api.get('/admin/interns/active'),
        api.get('/admin/interns/completed'),
      ]);

      const failedParts = [];

      if (boardRes.status === 'fulfilled') {
        setBoardData(boardRes.value.data);
        if (selectedApplicant) {
          const allCandidates = boardRes.value.data.columns.flatMap((col) => col.applicants);
          const updated = allCandidates.find((c) => c.id === selectedApplicant.id);
          if (updated) setSelectedApplicant(updated);
        }
      } else {
        failedParts.push('data kandidat');
      }

      if (activeRes.status === 'fulfilled') {
        setActiveInterns(activeRes.value.data?.interns || []);
      } else {
        failedParts.push('data peserta magang aktif');
      }

      if (completedRes.status === 'fulfilled') {
        setCompletedAlumni(completedRes.value.data?.alumni || []);
      } else {
        failedParts.push('data arsip alumni');
      }

      if (failedParts.length === 3) {
        const msg = 'Gagal memperbarui data. Silakan coba kembali.';
        setError('Gagal memuat data dari server. Pastikan backend sedang berjalan.');
        if (showRefreshToast) toast.error(msg);
      } else if (failedParts.length > 0) {
        if (showRefreshToast) {
          toast.warning(`Sebagian data berhasil diperbarui, tetapi ${failedParts.join(', ')} gagal dimuat.`);
        }
      } else if (showRefreshToast) {
        toast.success('Data berhasil diperbarui.');
      }
    } catch (err) {
      console.error(err);
      setError('Gagal memuat data dari server. Pastikan backend sedang berjalan.');
      if (showRefreshToast) {
        toast.error(extractSafeErrorMessage(err, 'Gagal memperbarui data. Silakan coba kembali.'));
      }
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchBoardData();
  }, []);

  // Hitung agregasi count per tahapan dari boardData
  const stageCounts = useMemo(() => {
    if (!boardData) return { total: 0 };
    const counts = { total: boardData.total_applicants };
    boardData.columns.forEach((col) => {
      counts[col.stage] = col.count || col.applicants.length;
    });
    return counts;
  }, [boardData]);

  // Ekstrak semua kandidat menjadi flat array
  const allApplicants = useMemo(() => {
    if (!boardData?.columns) return [];
    return boardData.columns.flatMap((col) => col.applicants);
  }, [boardData]);

  // Filter kandidat berdasarkan: Tahap aktif, Search bar, dan Filter Domisili
  const filteredApplicants = useMemo(() => {
    return allApplicants.filter((applicant) => {
      // 1. Filter Tahap
      if (selectedStage !== 'ALL' && applicant.current_stage !== selectedStage) {
        return false;
      }

      // 2. Filter Domisili
      if (domicileFilter === 'LOCAL' && !applicant.is_local) return false;
      if (domicileFilter === 'NON_LOCAL' && applicant.is_local) return false;

      // 3. Filter Search Query
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase();
        const matchName = applicant.name.toLowerCase().includes(query);
        const matchNik = applicant.nik?.toLowerCase().includes(query);
        const matchInst = applicant.institution.toLowerCase().includes(query);
        const matchMajor = applicant.major.toLowerCase().includes(query);
        if (!matchName && !matchNik && !matchInst && !matchMajor) {
          return false;
        }
      }

      return true;
    });
  }, [allApplicants, selectedStage, domicileFilter, searchQuery]);

  // Aksi Quick Action: Pindahkan ke Tahap Berikutnya
  const handleQuickAdvance = async (applicant) => {
    const nextStage = NEXT_STAGE_MAP[applicant.current_stage];
    if (!nextStage) {
      alert(`Kandidat ${applicant.name} sudah berada pada tahap akhir (Tahap F: Kedatangan Onsite).`);
      return;
    }

    const nextConfig = STAGE_CONFIG.find((s) => s.key === nextStage);

    // Validasi syarat per tahap
    if (applicant.current_stage === 'STAGE_C_MCU' && applicant.mcu_status !== 'FIT_TO_WORK') {
      const confirmMove = window.confirm(
        `PERINGATAN: Status MCU kandidat ini saat ini adalah "${applicant.mcu_status}".\n\nStandar PPA mewajibkan status FIT_TO_WORK sebelum lanjut ke Registrasi & SPDK.\n\nTetap lanjutkan perpindahan tahap?`
      );
      if (!confirmMove) return;
    } else {
      const confirmMove = window.confirm(
        `Pindahkan kandidat "${applicant.name}" ke ${nextConfig?.title} ?`
      );
      if (!confirmMove) return;
    }

    try {
      await api.patch(`/applicants/${applicant.id}/stage`, {
        target_stage: nextStage,
        notes: `Dipromosikan ke ${nextConfig?.title} melalui Quick Action tabel.`,
      });
      await fetchBoardData(true, false);
      showToast(`Status peserta berhasil diperbarui ke ${nextConfig?.shortTitle || nextStage}.`, 'success');
    } catch (err) {
      console.error(err);
      showToast(err.response?.data?.detail || 'Gagal memindahkan tahapan kandidat.', 'error');
    }
  };

  // Export Data Tabel yang sedang tampil ke file CSV
  const handleExportCSV = () => {
    if (filteredApplicants.length === 0) {
      alert('Tidak ada data kandidat untuk diekspor.');
      return;
    }

    const headers = [
      'No',
      'Nama Kandidat',
      'NIK',
      'No. WhatsApp',
      'Institusi / Universitas',
      'Program Studi / Jurusan',
      'Alamat Domisili KTP',
      'Kategori Domisili',
      'Tahap Saat Ini',
      'Status Internal Tahap',
      'Jumlah Berkas Terunggah',
    ];

    const rows = filteredApplicants.map((app, idx) => {
      const stageName =
        STAGE_CONFIG.find((s) => s.key === app.current_stage)?.title || app.current_stage;
      const domicileLabel = app.is_local ? 'Lokal (Kalimantan Selatan)' : 'Non-Lokal';
      const docCount = app.documents?.length || 0;
      let internalStatus = app.screening_status || '-';
      if (app.current_stage === 'STAGE_C_MCU') internalStatus = app.mcu_status || '-';
      if (app.current_stage === 'STAGE_E_MINE_PERMIT') internalStatus = app.mine_permit_status || '-';

      return [
        idx + 1,
        `"${app.name.replace(/"/g, '""')}"`,
        `'${app.nik}`, // Prefix petik agar Excel tidak memotong angka 0 di depan NIK
        `'${app.whatsapp_number || '-'}`,
        `"${app.institution.replace(/"/g, '""')}"`,
        `"${app.major.replace(/"/g, '""')}"`,
        `"${app.domicile.replace(/"/g, '""')}"`,
        `"${domicileLabel}"`,
        `"${stageName}"`,
        `"${internalStatus}"`,
        docCount,
      ];
    });

    const csvContent =
      '\uFEFF' + [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    const dateStr = new Date().toISOString().split('T')[0];
    const stagePrefix = selectedStage === 'ALL' ? 'Semua_Tahap' : selectedStage;
    link.setAttribute('download', `Rekap_Peserta_Magang_PPA_BIB_${stagePrefix}_${dateStr}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const normalizeInternStatus = (raw) => {
    const val = String(raw || 'AKTIF').trim().toUpperCase().replace(/\s+/g, '_');
    if (val === 'MENUNGGU_MULAI' || val === 'WAITING') return 'MENUNGGU_MULAI';
    if (val === 'DIPERPANJANG' || val === 'EXTENDED') return 'DIPERPANJANG';
    return 'AKTIF';
  };

  const formatInternStatusLabel = (raw) => {
    const norm = normalizeInternStatus(raw);
    if (norm === 'MENUNGGU_MULAI') return 'Menunggu Mulai';
    if (norm === 'DIPERPANJANG') return 'Diperpanjang';
    return 'Aktif';
  };

  // Opsi Filter & Ringkasan Peserta Magang Aktif
  const activeInternOptions = useMemo(() => {
    const depts = new Set();
    const sites = new Set();
    activeInterns.forEach((i) => {
      if (i.placement?.department) depts.add(i.placement.department);
      if (i.placement?.site_location) sites.add(i.placement.site_location);
    });
    return {
      departments: Array.from(depts).sort((a, b) => a.localeCompare(b)),
      sites: Array.from(sites).sort((a, b) => a.localeCompare(b)),
    };
  }, [activeInterns]);

  const activeInternSummary = useMemo(() => {
    const now = new Date();
    now.setHours(0, 0, 0, 0);
    const in14Days = new Date(now);
    in14Days.setDate(in14Days.getDate() + 14);

    let waitingCount = 0;
    let ongoingCount = 0;
    let nearingEndCount = 0;
    const deptCounts = {};

    activeInterns.forEach((intern) => {
      const normStatus = normalizeInternStatus(intern.placement?.internship_status);
      if (normStatus === 'MENUNGGU_MULAI') waitingCount += 1;
      if (normStatus === 'AKTIF' || normStatus === 'DIPERPANJANG') ongoingCount += 1;

      const endStr = intern.placement?.planned_end_date;
      if (endStr) {
        const endDate = new Date(endStr);
        if (!Number.isNaN(endDate.getTime()) && endDate <= in14Days) {
          nearingEndCount += 1;
        }
      }

      const dept = intern.placement?.department || 'Belum Ditentukan';
      deptCounts[dept] = (deptCounts[dept] || 0) + 1;
    });

    const deptBreakdown = Object.entries(deptCounts).sort((a, b) => b[1] - a[1]);
    return {
      total: activeInterns.length,
      waitingCount,
      ongoingCount,
      nearingEndCount,
      deptBreakdown,
    };
  }, [activeInterns]);

  const filteredActiveInterns = useMemo(() => {
    const q = activeSearch.trim().toLowerCase();
    const list = activeInterns.filter((intern) => {
      if (q) {
        const match =
          (intern.name || '').toLowerCase().includes(q) ||
          (intern.email || '').toLowerCase().includes(q) ||
          (intern.placement?.registration_number || '').toLowerCase().includes(q) ||
          (intern.nik || '').toLowerCase().includes(q);
        if (!match) return false;
      }
      if (activeDeptFilter !== 'ALL' && (intern.placement?.department || '') !== activeDeptFilter) {
        return false;
      }
      if (activeSiteFilter !== 'ALL' && (intern.placement?.site_location || '') !== activeSiteFilter) {
        return false;
      }
      if (
        activeStatusFilter !== 'ALL' &&
        normalizeInternStatus(intern.placement?.internship_status) !== activeStatusFilter
      ) {
        return false;
      }
      return true;
    });

    return [...list].sort((a, b) => {
      if (activeSort === 'name_asc') {
        return (a.name || '').localeCompare(b.name || '');
      }
      if (activeSort === 'start_asc') {
        return (a.placement?.start_date || '9999-12-31').localeCompare(
          b.placement?.start_date || '9999-12-31'
        );
      }
      if (activeSort === 'start_desc') {
        return (b.placement?.start_date || '').localeCompare(a.placement?.start_date || '');
      }
      if (activeSort === 'end_asc') {
        return (a.placement?.planned_end_date || '9999-12-31').localeCompare(
          b.placement?.planned_end_date || '9999-12-31'
        );
      }
      if (activeSort === 'end_desc') {
        return (b.placement?.planned_end_date || '').localeCompare(
          a.placement?.planned_end_date || ''
        );
      }
      return 0;
    });
  }, [
    activeInterns,
    activeSearch,
    activeDeptFilter,
    activeSiteFilter,
    activeStatusFilter,
    activeSort,
  ]);

  // Opsi Filter & Ringkasan Peserta Magang Selesai (Arsip Alumni)
  const alumniOptions = useMemo(() => {
    const years = new Set();
    const depts = new Set();
    const sites = new Set();
    const results = new Set();
    completedAlumni.forEach((a) => {
      const yr = String(a.completion?.actual_end_date || '').slice(0, 4);
      if (/^\d{4}$/.test(yr)) years.add(yr);
      if (a.placement?.department) depts.add(a.placement.department);
      if (a.placement?.site_location) sites.add(a.placement.site_location);
      if (a.completion?.completion_result) results.add(a.completion.completion_result);
    });
    return {
      years: Array.from(years).sort((a, b) => b.localeCompare(a)),
      departments: Array.from(depts).sort((a, b) => a.localeCompare(b)),
      sites: Array.from(sites).sort((a, b) => a.localeCompare(b)),
      results: Array.from(results).sort((a, b) => a.localeCompare(b)),
    };
  }, [completedAlumni]);

  const alumniSummary = useMemo(() => {
    const yearCounts = {};
    const deptCounts = {};
    const siteCounts = {};
    completedAlumni.forEach((a) => {
      const yr = String(a.completion?.actual_end_date || '').slice(0, 4) || 'N/A';
      yearCounts[yr] = (yearCounts[yr] || 0) + 1;
      const dept = a.placement?.department || 'Belum Ditentukan';
      deptCounts[dept] = (deptCounts[dept] || 0) + 1;
      const site = a.placement?.site_location || 'Belum Ditentukan';
      siteCounts[site] = (siteCounts[site] || 0) + 1;
    });
    return {
      total: completedAlumni.length,
      yearBreakdown: Object.entries(yearCounts).sort((a, b) => b[0].localeCompare(a[0])),
      deptBreakdown: Object.entries(deptCounts).sort((a, b) => b[1] - a[1]),
      siteBreakdown: Object.entries(siteCounts).sort((a, b) => b[1] - a[1]),
    };
  }, [completedAlumni]);

  const filteredCompletedAlumni = useMemo(() => {
    const q = alumniSearch.trim().toLowerCase();
    const list = completedAlumni.filter((alumni) => {
      if (q) {
        const match =
          (alumni.name || '').toLowerCase().includes(q) ||
          (alumni.email || '').toLowerCase().includes(q) ||
          (alumni.placement?.registration_number || '').toLowerCase().includes(q) ||
          (alumni.nik || '').toLowerCase().includes(q);
        if (!match) return false;
      }
      if (alumniYearFilter !== 'ALL') {
        const yr = String(alumni.completion?.actual_end_date || '').slice(0, 4);
        if (yr !== alumniYearFilter) return false;
      }
      if (alumniDeptFilter !== 'ALL' && (alumni.placement?.department || '') !== alumniDeptFilter) {
        return false;
      }
      if (alumniSiteFilter !== 'ALL' && (alumni.placement?.site_location || '') !== alumniSiteFilter) {
        return false;
      }
      if (
        alumniResultFilter !== 'ALL' &&
        (alumni.completion?.completion_result || '') !== alumniResultFilter
      ) {
        return false;
      }
      return true;
    });

    return [...list].sort((a, b) => {
      if (alumniSort === 'name_asc') {
        return (a.name || '').localeCompare(b.name || '');
      }
      if (alumniSort === 'end_asc') {
        return (a.completion?.actual_end_date || '9999-12-31').localeCompare(
          b.completion?.actual_end_date || '9999-12-31'
        );
      }
      return (b.completion?.actual_end_date || '').localeCompare(
        a.completion?.actual_end_date || ''
      );
    });
  }, [
    completedAlumni,
    alumniSearch,
    alumniYearFilter,
    alumniDeptFilter,
    alumniSiteFilter,
    alumniResultFilter,
    alumniSort,
  ]);

  // Export CSV Arsip Alumni (UTF-8 BOM untuk Excel, mengikuti filter aktif, tanpa field sensitif)
  const handleExportAlumniCSV = () => {
    if (filteredCompletedAlumni.length === 0) {
      alert('Tidak ada data alumni yang cocok dengan filter untuk diekspor.');
      return;
    }

    const esc = (val) => `"${String(val ?? '-').replace(/"/g, '""')}"`;
    const headers = [
      'No',
      'Nama Peserta',
      'Email',
      'Nomor Registrasi',
      'Institusi',
      'Departemen',
      'Lokasi / Site',
      'Tanggal Mulai',
      'Tanggal Selesai Aktual',
      'Hasil Penyelesaian',
    ];

    const rows = filteredCompletedAlumni.map((alumni, idx) => [
      idx + 1,
      esc(alumni.name),
      esc(alumni.email || '-'),
      esc(alumni.placement?.registration_number || alumni.id),
      esc(alumni.institution || '-'),
      esc(alumni.placement?.department || '-'),
      esc(alumni.placement?.site_location || '-'),
      esc(alumni.placement?.start_date || '-'),
      esc(alumni.completion?.actual_end_date || '-'),
      esc(alumni.completion?.completion_result || 'SELESAI'),
    ]);

    const csvContent =
      '\uFEFF' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    const dateStr = new Date().toISOString().split('T')[0];
    link.setAttribute('download', `Arsip_Alumni_Magang_PPA_BIB_${dateStr}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleDownloadSPDK = () => {
    setSpdkDrawerOpen(true);
  };

  const handleOpenDetail = (applicant) => {
    setSelectedApplicant(applicant);
    setDrawerOpen(true);
  };

  // Judul & Deskripsi Header Area Kanan
  const activeStageInfo = useMemo(() => {
    if (selectedStage === 'ALL') {
      return {
        title: 'Semua Kandidat Peserta Magang (Overview)',
        description: 'Menampilkan seluruh peserta magang PT Putra Perkasa Abadi Site BIB di seluruh tahapan penerimaan.',
      };
    }
    const config = STAGE_CONFIG.find((s) => s.key === selectedStage);
    return {
      title: config?.title || 'Data Kandidat',
      description: config?.description || '',
    };
  }, [selectedStage]);

  return (
    <div className="min-h-screen bg-[#F1F1F1] flex flex-col font-sans text-[#282829]">
      <Navbar />

      <div className="flex-1 max-w-[1750px] w-full mx-auto p-4 sm:p-6 lg:p-8 flex gap-6 items-start">
        {/* ========================================================= */}
        {/* SIDEBAR KIRI: Navigasi Tahapan Magang Vertikal            */}
        {/* ========================================================= */}
        <aside className="w-72 shrink-0 bg-white rounded-2xl border border-slate-200/90 shadow-sm p-4 sticky top-20">
          <div className="flex items-center gap-2 px-3 py-2 mb-3 text-xs font-bold uppercase tracking-wider text-slate-400 border-b border-slate-100">
            <Layers className="w-4 h-4 text-[#E4000C]" />
            <span>Alur Pipeline Magang</span>
          </div>

          <nav className="space-y-1.5">
            {/* Menu: Semua Kandidat */}
            <button
              onClick={() => setSelectedStage('ALL')}
              className={`w-full flex items-center justify-between px-3.5 py-3 rounded-xl text-xs font-bold transition-all ${
                selectedStage === 'ALL'
                  ? 'bg-[#282829] text-white shadow-sm'
                  : 'text-[#454545] hover:bg-[#F5F5F5] hover:text-[#282829]'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <Users className={`w-4 h-4 ${selectedStage === 'ALL' ? 'text-[#E4000C]' : 'text-[#828890]'}`} />
                <span>Semua Kandidat</span>
              </div>
              <span
                className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${
                  selectedStage === 'ALL'
                    ? 'bg-[#E4000C] text-white'
                    : 'bg-[#F1F1F1] text-[#282829]'
                }`}
              >
                {stageCounts.total || 0}
              </span>
            </button>

            {/* Menu: 6 Tahapan Linear */}
            <div className="pt-2 pb-1 text-[11px] font-semibold text-slate-400 px-3 uppercase tracking-wider">
              Tahapan Linear (A - F)
            </div>

            {STAGE_CONFIG.map((stage) => {
              const isActive = selectedStage === stage.key;
              const count = stageCounts[stage.key] || 0;

              return (
                <button
                  key={stage.key}
                  onClick={() => setSelectedStage(stage.key)}
                  className={`w-full flex items-center justify-between px-3.5 py-3 rounded-xl text-xs font-semibold transition-all text-left group ${
                    isActive
                      ? 'bg-[#282829] text-white shadow-sm'
                      : 'text-[#454545] hover:bg-[#F5F5F5] hover:text-[#282829]'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0 pr-1">
                    <span
                      className={`w-2.5 h-2.5 rounded-full shrink-0 ${stage.color} ${
                        isActive ? 'ring-2 ring-white/40' : ''
                      }`}
                    />
                    <span className="truncate">{stage.shortTitle}</span>
                  </div>

                  <span
                    className={`text-[11px] font-bold px-2 py-0.5 rounded-full shrink-0 ${
                      isActive
                        ? 'bg-[#E4000C] text-white font-black'
                        : count > 0
                        ? 'bg-[#F1F1F1] text-[#282829]'
                        : 'text-[#828890] bg-[#F5F5F5]'
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
            {/* Menu: Peserta Magang Aktif & Peserta Magang Selesai */}
            <div className="pt-3 pb-1 text-[11px] font-semibold text-slate-400 px-3 uppercase tracking-wider">
              Manajemen Magang &amp; Alumni
            </div>
            <button
              onClick={() => { setSelectedStage('ACTIVE_INTERNS'); setDeptFilter('ALL'); }}
              className={`w-full flex items-center justify-between px-3.5 py-3 rounded-xl text-xs font-bold transition-all text-left ${
                selectedStage === 'ACTIVE_INTERNS'
                  ? 'bg-[#282829] text-white shadow-sm'
                  : 'text-[#454545] hover:bg-[#F5F5F5] hover:text-[#282829]'
              }`}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <CheckCircle2 className={`w-4 h-4 shrink-0 ${selectedStage === 'ACTIVE_INTERNS' ? 'text-[#E4000C]' : 'text-emerald-600'}`} />
                <span className="truncate">Peserta Magang Aktif</span>
              </div>
              <span className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${selectedStage === 'ACTIVE_INTERNS' ? 'bg-[#E4000C] text-white' : 'bg-emerald-100 text-emerald-800'}`}>
                {activeInterns.length}
              </span>
            </button>
            <button
              onClick={() => { setSelectedStage('COMPLETED_ALUMNI'); setDeptFilter('ALL'); }}
              className={`w-full flex items-center justify-between px-3.5 py-3 rounded-xl text-xs font-bold transition-all text-left ${
                selectedStage === 'COMPLETED_ALUMNI'
                  ? 'bg-[#282829] text-white shadow-sm'
                  : 'text-[#454545] hover:bg-[#F5F5F5] hover:text-[#282829]'
              }`}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <GraduationCap className={`w-4 h-4 shrink-0 ${selectedStage === 'COMPLETED_ALUMNI' ? 'text-[#E4000C]' : 'text-blue-600'}`} />
                <span className="truncate">Peserta Magang Selesai</span>
              </div>
              <span className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${selectedStage === 'COMPLETED_ALUMNI' ? 'bg-[#E4000C] text-white' : 'bg-blue-100 text-blue-800'}`}>
                {completedAlumni.length}
              </span>
            </button>

            {/* Menu: Manajemen Dokumen SPDK (buka ModularDrawer) */}
            <div className="pt-3 pb-1 text-[11px] font-semibold text-slate-400 px-3 uppercase tracking-wider">
              Dokumen Resmi
            </div>
            <button
              onClick={() => setSpdkDrawerOpen(true)}
              className={`w-full flex items-center justify-between px-3.5 py-3 rounded-xl text-xs font-bold transition-all text-left ${
                spdkDrawerOpen
                  ? 'bg-[#282829] text-white shadow-sm'
                  : 'text-[#454545] hover:bg-[#F5F5F5] hover:text-[#282829]'
              }`}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <FileCheck className={`w-4 h-4 shrink-0 ${spdkDrawerOpen ? 'text-[#E4000C]' : 'text-[#828890]'}`} />
                <span className="truncate">Manajemen Dokumen SPDK</span>
              </div>
            </button>
          </nav>

          {/* Quick Info Box Site BIB */}
          <div className="mt-6 pt-4 border-t border-slate-100 text-[11px] text-slate-500 space-y-1 px-2">
            <div className="font-bold text-slate-700 flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-[#E4000C]" />
              <span>PT PPA Site BIB</span>
            </div>
            <p className="text-[10px] text-slate-400 leading-relaxed">
              Kandidat wajib menyelesaikan alur linear secara bertahap sebelum bertugas onsite di area tambang batubara.
            </p>
          </div>
        </aside>

        {/* ========================================================= */}
        {/* AREA UTAMA KANAN: Toolbar, Filter & Tabel Kandidat        */}
        {/* ========================================================= */}
        <section className="flex-1 min-w-0 flex flex-col space-y-4">
          {selectedStage === 'ACTIVE_INTERNS' ? (
            <div className="space-y-4">
              {/* Header Peserta Magang Aktif */}
              <div className="bg-white rounded-2xl p-5 border border-[#DDDDDD] shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <h1 className="hc-page-title text-xl sm:text-2xl">Peserta Magang Aktif</h1>
                  <p className="text-xs sm:text-sm font-medium text-[#596579] mt-1">
                    Daftar peserta yang telah diterima dan sedang menjalani masa magang di PT PPA Site BIB.
                  </p>
                </div>
                <div className="flex items-center gap-2 self-start md:self-center">
                  <span className="px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold border border-emerald-200">
                    Menampilkan {filteredActiveInterns.length} dari {activeInterns.length} Peserta
                  </span>
                  <button
                    type="button"
                    onClick={() => fetchBoardData(true, true)}
                    disabled={refreshing}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-[#E4000C] hover:bg-[#C4141B] text-white shadow-sm transition-colors disabled:opacity-50"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`} />
                    <span>{refreshing ? 'Sinkron...' : 'Refresh'}</span>
                  </button>
                </div>
              </div>

              {/* Kartu Ringkasan Peserta Magang Aktif */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
                <div className="bg-white rounded-2xl p-4 border border-[#DDDDDD] shadow-sm">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-[#828890]">Total Peserta Aktif</div>
                  <div className="text-2xl font-black text-[#282829] mt-1">{activeInternSummary.total}</div>
                  <div className="text-[11px] text-[#828890] mt-0.5">Seluruh peserta terdaftar</div>
                </div>
                <div className="bg-white rounded-2xl p-4 border border-[#DDDDDD] shadow-sm">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-[#828890]">Menunggu Mulai</div>
                  <div className="text-2xl font-black text-amber-600 mt-1">{activeInternSummary.waitingCount}</div>
                  <div className="text-[11px] text-[#828890] mt-0.5">Status menunggu mulai</div>
                </div>
                <div className="bg-white rounded-2xl p-4 border border-[#DDDDDD] shadow-sm">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-[#828890]">Sedang Aktif</div>
                  <div className="text-2xl font-black text-emerald-700 mt-1">{activeInternSummary.ongoingCount}</div>
                  <div className="text-[11px] text-[#828890] mt-0.5">Aktif &amp; diperpanjang</div>
                </div>
                <div className="bg-white rounded-2xl p-4 border border-[#DDDDDD] shadow-sm">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-[#828890]">Mendekati Selesai</div>
                  <div className="text-2xl font-black text-[#E4000C] mt-1">{activeInternSummary.nearingEndCount}</div>
                  <div className="text-[11px] text-[#828890] mt-0.5">≤ 14 hari dari target selesai</div>
                </div>
                <div className="bg-white rounded-2xl p-4 border border-[#DDDDDD] shadow-sm">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-[#828890]">Per Departemen</div>
                  {activeInternSummary.deptBreakdown.length === 0 ? (
                    <div className="text-xs text-[#828890] mt-2">Belum ada data</div>
                  ) : (
                    <div className="mt-1.5 space-y-1 max-h-16 overflow-y-auto pr-1">
                      {activeInternSummary.deptBreakdown.slice(0, 3).map(([dept, count]) => (
                        <div key={dept} className="flex items-center justify-between text-[11px]">
                          <span className="text-[#454545] truncate mr-2" title={dept}>{dept}</span>
                          <span className="font-bold text-[#282829] shrink-0">{count}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Pencarian, Filter & Pengurutan Peserta Magang Aktif */}
              <div className="bg-white rounded-2xl p-4 border border-[#DDDDDD] shadow-sm space-y-3">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-3">
                  <div className="relative lg:col-span-2">
                    <Search className="w-4 h-4 text-[#828890] absolute left-3.5 top-2.5" />
                    <input
                      type="text"
                      value={activeSearch}
                      onChange={(e) => setActiveSearch(e.target.value)}
                      placeholder="Cari nama, email, no. registrasi, atau NIK..."
                      className="w-full bg-[#F5F5F5] border border-[#DDDDDD] rounded-xl py-2 pl-10 pr-3 text-xs text-[#282829] focus:outline-none focus:border-[#E4000C] focus:ring-2 focus:ring-[#E4000C]/20 focus:bg-white transition-colors"
                    />
                  </div>
                  <select
                    value={activeDeptFilter}
                    onChange={(e) => setActiveDeptFilter(e.target.value)}
                    aria-label="Filter Departemen"
                    className="bg-[#F5F5F5] border border-[#DDDDDD] rounded-xl py-2 px-3 text-xs font-semibold text-[#282829] focus:outline-none focus:border-[#E4000C] focus:bg-white"
                  >
                    <option value="ALL">Semua Departemen</option>
                    {activeInternOptions.departments.map((dept) => (
                      <option key={dept} value={dept}>{dept}</option>
                    ))}
                  </select>
                  <select
                    value={activeSiteFilter}
                    onChange={(e) => setActiveSiteFilter(e.target.value)}
                    aria-label="Filter Lokasi atau Site"
                    className="bg-[#F5F5F5] border border-[#DDDDDD] rounded-xl py-2 px-3 text-xs font-semibold text-[#282829] focus:outline-none focus:border-[#E4000C] focus:bg-white"
                  >
                    <option value="ALL">Semua Lokasi / Site</option>
                    {activeInternOptions.sites.map((site) => (
                      <option key={site} value={site}>{site}</option>
                    ))}
                  </select>
                  <select
                    value={activeStatusFilter}
                    onChange={(e) => setActiveStatusFilter(e.target.value)}
                    aria-label="Filter Status Magang"
                    className="bg-[#F5F5F5] border border-[#DDDDDD] rounded-xl py-2 px-3 text-xs font-semibold text-[#282829] focus:outline-none focus:border-[#E4000C] focus:bg-white"
                  >
                    <option value="ALL">Semua Status</option>
                    <option value="MENUNGGU_MULAI">Menunggu Mulai</option>
                    <option value="AKTIF">Aktif</option>
                    <option value="DIPERPANJANG">Diperpanjang</option>
                  </select>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#F1F1F1]">
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] font-semibold text-[#828890]">Urutkan:</span>
                    <select
                      value={activeSort}
                      onChange={(e) => setActiveSort(e.target.value)}
                      aria-label="Urutkan Peserta Aktif"
                      className="bg-[#F5F5F5] border border-[#DDDDDD] rounded-lg py-1.5 px-2.5 text-xs font-semibold text-[#282829] focus:outline-none focus:border-[#E4000C] focus:bg-white"
                    >
                      <option value="start_desc">Tanggal Mulai (Terbaru)</option>
                      <option value="start_asc">Tanggal Mulai (Terlama)</option>
                      <option value="end_asc">Tanggal Selesai (Terdekat)</option>
                      <option value="end_desc">Tanggal Selesai (Terjauh)</option>
                      <option value="name_asc">Nama Peserta (A – Z)</option>
                    </select>
                  </div>
                  {(activeSearch || activeDeptFilter !== 'ALL' || activeSiteFilter !== 'ALL' || activeStatusFilter !== 'ALL') && (
                    <button
                      type="button"
                      onClick={() => {
                        setActiveSearch('');
                        setActiveDeptFilter('ALL');
                        setActiveSiteFilter('ALL');
                        setActiveStatusFilter('ALL');
                      }}
                      className="text-xs font-semibold text-[#E4000C] hover:underline"
                    >
                      Reset Filter
                    </button>
                  )}
                </div>
              </div>

              {/* Tabel Peserta Magang Aktif */}
              <div className="hc-table-container overflow-x-auto">
                {activeInterns.length === 0 ? (
                  <div className="py-16 text-center text-sm font-medium text-[#596579]">
                    Belum ada peserta magang aktif. Terima kandidat pada Tahap F: Onsite BIB untuk memindahkannya ke sini.
                  </div>
                ) : filteredActiveInterns.length === 0 ? (
                  <div className="py-16 text-center text-sm font-medium text-[#596579]">
                    Tidak ada peserta magang aktif yang cocok dengan kriteria pencarian atau filter.
                  </div>
                ) : (
                  <table className="hc-table">
                    <thead>
                      <tr className="hc-table-head-row">
                        <th className="hc-table-th text-center w-12">No</th>
                        <th className="hc-table-th min-w-[230px]">Nama, Email &amp; No. Registrasi</th>
                        <th className="hc-table-th min-w-[210px]">Institusi &amp; Prodi</th>
                        <th className="hc-table-th min-w-[210px]">Departemen &amp; Site</th>
                        <th className="hc-table-th min-w-[180px]">Periode Magang</th>
                        <th className="hc-table-th min-w-[130px]">Status</th>
                        <th className="hc-table-th text-center min-w-[190px]">Aksi</th>
                      </tr>
                    </thead>
                    <tbody className="hc-table-body">
                      {filteredActiveInterns.map((intern, idx) => {
                        const normStatus = normalizeInternStatus(intern.placement?.internship_status);
                        const statusBadgeClass =
                          normStatus === 'MENUNGGU_MULAI'
                            ? 'bg-amber-100 text-amber-900 border-amber-300'
                            : normStatus === 'DIPERPANJANG'
                            ? 'bg-indigo-100 text-indigo-900 border-indigo-300'
                            : 'bg-emerald-100 text-emerald-900 border-emerald-300';
                        return (
                          <tr key={intern.id}>
                            <td className="hc-table-td text-center font-mono font-semibold text-[#596579]">{idx + 1}</td>
                            <td className="hc-table-td">
                              <div className="hc-table-name">{intern.name}</div>
                              <div className="hc-table-meta mt-0.5">{intern.email || '-'}</div>
                              <div className="hc-table-meta font-mono mt-0.5">
                                {intern.placement?.registration_number || intern.id} • NIK: {intern.nik || '-'}
                              </div>
                            </td>
                            <td className="hc-table-td">
                              <div className="hc-table-primary">{intern.institution}</div>
                              <div className="hc-table-meta mt-0.5">{intern.major}</div>
                            </td>
                            <td className="hc-table-td">
                              <div className="hc-table-primary">{intern.placement?.department || '-'}</div>
                              <div className="hc-table-meta mt-0.5">
                                {intern.placement?.site_location || '-'} • Mentor: {intern.placement?.mentor_name || '-'}
                              </div>
                            </td>
                            <td className="hc-table-td font-mono text-xs font-semibold text-[#303846]">
                              {intern.placement?.start_date || '-'} s/d {intern.placement?.planned_end_date || '-'}
                            </td>
                            <td className="hc-table-td">
                              <span className={`hc-badge ${statusBadgeClass}`}>
                                {formatInternStatusLabel(intern.placement?.internship_status)}
                              </span>
                            </td>
                            <td className="hc-table-td">
                              <div className="flex items-center justify-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => {
                                    setDetailIntern(intern);
                                    setDetailInternMode('active');
                                    setDetailInternOpen(true);
                                  }}
                                  className="px-2.5 py-1.5 rounded-lg border border-[#D5DAE1] bg-white hover:bg-[#F1F3F6] text-[#28323F] text-xs font-bold"
                                >
                                  Detail
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setCompleteIntern(intern);
                                    setCompleteModalOpen(true);
                                  }}
                                  className="px-2.5 py-1.5 rounded-lg bg-[#E4000C] hover:bg-[#C4141B] text-white text-xs font-bold"
                                >
                                  Selesaikan Magang
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                )}
              </div>
            </div>
          ) : selectedStage === 'COMPLETED_ALUMNI' ? (
            <div className="space-y-4">
              {/* Header Peserta Magang Selesai */}
              <div className="bg-white rounded-2xl p-5 border border-[#DDDDDD] shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <h1 className="hc-page-title text-xl sm:text-2xl">Peserta Magang Selesai (Arsip Alumni)</h1>
                  <p className="text-xs sm:text-sm font-medium text-[#596579] mt-1">
                    Arsip resmi seluruh peserta yang telah menyelesaikan masa magang. Seluruh data &amp; riwayat tetap tersimpan.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2 self-start md:self-center">
                  <span className="px-3 py-1 rounded-full bg-blue-100 text-blue-800 text-xs font-bold border border-blue-200">
                    Menampilkan {filteredCompletedAlumni.length} dari {completedAlumni.length} Alumni
                  </span>
                  <button
                    type="button"
                    onClick={handleExportAlumniCSV}
                    className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm transition-colors"
                    title="Ekspor data alumni sesuai filter aktif ke CSV (UTF-8)"
                  >
                    <FileSpreadsheet className="w-4 h-4" />
                    <span>Export CSV Alumni</span>
                  </button>
                </div>
              </div>

              {/* Kartu Ringkasan Arsip Alumni */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                <div className="bg-white rounded-2xl p-4 border border-[#DDDDDD] shadow-sm">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-[#828890]">Total Alumni</div>
                  <div className="text-2xl font-black text-[#282829] mt-1">{alumniSummary.total}</div>
                  <div className="text-[11px] text-[#828890] mt-0.5">Arsip permanen PT PPA BIB</div>
                </div>
                <div className="bg-white rounded-2xl p-4 border border-[#DDDDDD] shadow-sm">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-[#828890]">Berdasarkan Tahun</div>
                  {alumniSummary.yearBreakdown.length === 0 ? (
                    <div className="text-xs text-[#828890] mt-2">Belum ada data</div>
                  ) : (
                    <div className="mt-1.5 space-y-1 max-h-16 overflow-y-auto pr-1">
                      {alumniSummary.yearBreakdown.slice(0, 3).map(([yr, count]) => (
                        <div key={yr} className="flex items-center justify-between text-[11px]">
                          <span className="text-[#454545] font-mono">{yr}</span>
                          <span className="font-bold text-[#282829]">{count}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
                <div className="bg-white rounded-2xl p-4 border border-[#DDDDDD] shadow-sm">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-[#828890]">Berdasarkan Departemen</div>
                  {alumniSummary.deptBreakdown.length === 0 ? (
                    <div className="text-xs text-[#828890] mt-2">Belum ada data</div>
                  ) : (
                    <div className="mt-1.5 space-y-1 max-h-16 overflow-y-auto pr-1">
                      {alumniSummary.deptBreakdown.slice(0, 3).map(([dept, count]) => (
                        <div key={dept} className="flex items-center justify-between text-[11px]">
                          <span className="text-[#454545] truncate mr-2" title={dept}>{dept}</span>
                          <span className="font-bold text-[#282829] shrink-0">{count}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
                <div className="bg-white rounded-2xl p-4 border border-[#DDDDDD] shadow-sm">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-[#828890]">Berdasarkan Lokasi / Site</div>
                  {alumniSummary.siteBreakdown.length === 0 ? (
                    <div className="text-xs text-[#828890] mt-2">Belum ada data</div>
                  ) : (
                    <div className="mt-1.5 space-y-1 max-h-16 overflow-y-auto pr-1">
                      {alumniSummary.siteBreakdown.slice(0, 3).map(([site, count]) => (
                        <div key={site} className="flex items-center justify-between text-[11px]">
                          <span className="text-[#454545] truncate mr-2" title={site}>{site}</span>
                          <span className="font-bold text-[#282829] shrink-0">{count}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Pencarian, Filter & Pengurutan Arsip Alumni */}
              <div className="bg-white rounded-2xl p-4 border border-[#DDDDDD] shadow-sm space-y-3">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-3">
                  <div className="relative lg:col-span-2">
                    <Search className="w-4 h-4 text-[#828890] absolute left-3.5 top-2.5" />
                    <input
                      type="text"
                      value={alumniSearch}
                      onChange={(e) => setAlumniSearch(e.target.value)}
                      placeholder="Cari nama, email, no. registrasi, atau NIK..."
                      className="w-full bg-[#F5F5F5] border border-[#DDDDDD] rounded-xl py-2 pl-10 pr-3 text-xs text-[#282829] focus:outline-none focus:border-[#E4000C] focus:ring-2 focus:ring-[#E4000C]/20 focus:bg-white transition-colors"
                    />
                  </div>
                  <select
                    value={alumniYearFilter}
                    onChange={(e) => setAlumniYearFilter(e.target.value)}
                    aria-label="Filter Tahun Penyelesaian"
                    className="bg-[#F5F5F5] border border-[#DDDDDD] rounded-xl py-2 px-3 text-xs font-semibold text-[#282829] focus:outline-none focus:border-[#E4000C] focus:bg-white"
                  >
                    <option value="ALL">Semua Tahun</option>
                    {alumniOptions.years.map((yr) => (
                      <option key={yr} value={yr}>{yr}</option>
                    ))}
                  </select>
                  <select
                    value={alumniDeptFilter}
                    onChange={(e) => setAlumniDeptFilter(e.target.value)}
                    aria-label="Filter Departemen Terakhir"
                    className="bg-[#F5F5F5] border border-[#DDDDDD] rounded-xl py-2 px-3 text-xs font-semibold text-[#282829] focus:outline-none focus:border-[#E4000C] focus:bg-white"
                  >
                    <option value="ALL">Semua Departemen</option>
                    {alumniOptions.departments.map((dept) => (
                      <option key={dept} value={dept}>{dept}</option>
                    ))}
                  </select>
                  <select
                    value={alumniSiteFilter}
                    onChange={(e) => setAlumniSiteFilter(e.target.value)}
                    aria-label="Filter Lokasi Terakhir"
                    className="bg-[#F5F5F5] border border-[#DDDDDD] rounded-xl py-2 px-3 text-xs font-semibold text-[#282829] focus:outline-none focus:border-[#E4000C] focus:bg-white"
                  >
                    <option value="ALL">Semua Lokasi / Site</option>
                    {alumniOptions.sites.map((site) => (
                      <option key={site} value={site}>{site}</option>
                    ))}
                  </select>
                  <select
                    value={alumniResultFilter}
                    onChange={(e) => setAlumniResultFilter(e.target.value)}
                    aria-label="Filter Hasil Penyelesaian"
                    className="bg-[#F5F5F5] border border-[#DDDDDD] rounded-xl py-2 px-3 text-xs font-semibold text-[#282829] focus:outline-none focus:border-[#E4000C] focus:bg-white"
                  >
                    <option value="ALL">Semua Hasil</option>
                    {alumniOptions.results.map((res) => (
                      <option key={res} value={res}>{res}</option>
                    ))}
                  </select>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#F1F1F1]">
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] font-semibold text-[#828890]">Urutkan:</span>
                    <select
                      value={alumniSort}
                      onChange={(e) => setAlumniSort(e.target.value)}
                      aria-label="Urutkan Arsip Alumni"
                      className="bg-[#F5F5F5] border border-[#DDDDDD] rounded-lg py-1.5 px-2.5 text-xs font-semibold text-[#282829] focus:outline-none focus:border-[#E4000C] focus:bg-white"
                    >
                      <option value="end_desc">Tanggal Selesai (Terbaru)</option>
                      <option value="end_asc">Tanggal Selesai (Terlama)</option>
                      <option value="name_asc">Nama Peserta (A – Z)</option>
                    </select>
                  </div>
                  {(alumniSearch ||
                    alumniYearFilter !== 'ALL' ||
                    alumniDeptFilter !== 'ALL' ||
                    alumniSiteFilter !== 'ALL' ||
                    alumniResultFilter !== 'ALL') && (
                    <button
                      type="button"
                      onClick={() => {
                        setAlumniSearch('');
                        setAlumniYearFilter('ALL');
                        setAlumniDeptFilter('ALL');
                        setAlumniSiteFilter('ALL');
                        setAlumniResultFilter('ALL');
                      }}
                      className="text-xs font-semibold text-[#E4000C] hover:underline"
                    >
                      Reset Filter
                    </button>
                  )}
                </div>
              </div>

              {/* Tabel Arsip Alumni */}
              <div className="hc-table-container overflow-x-auto">
                {completedAlumni.length === 0 ? (
                  <div className="py-16 text-center text-sm font-medium text-[#596579]">
                    Belum ada arsip alumni magang.
                  </div>
                ) : filteredCompletedAlumni.length === 0 ? (
                  <div className="py-16 text-center text-sm font-medium text-[#596579]">
                    Tidak ada arsip alumni yang cocok dengan kriteria pencarian atau filter.
                  </div>
                ) : (
                  <table className="hc-table">
                    <thead>
                      <tr className="hc-table-head-row">
                        <th className="hc-table-th text-center w-12">No</th>
                        <th className="hc-table-th min-w-[230px]">Nama, Email &amp; No. Registrasi</th>
                        <th className="hc-table-th min-w-[190px]">Institusi</th>
                        <th className="hc-table-th min-w-[200px]">Departemen &amp; Site</th>
                        <th className="hc-table-th min-w-[180px]">Mulai – Selesai Aktual</th>
                        <th className="hc-table-th min-w-[120px]">Hasil</th>
                        <th className="hc-table-th text-center min-w-[130px]">Aksi</th>
                      </tr>
                    </thead>
                    <tbody className="hc-table-body">
                      {filteredCompletedAlumni.map((alumni, idx) => (
                        <tr key={alumni.id}>
                          <td className="hc-table-td text-center font-mono font-semibold text-[#596579]">{idx + 1}</td>
                          <td className="hc-table-td">
                            <div className="hc-table-name">{alumni.name}</div>
                            <div className="hc-table-meta mt-0.5">{alumni.email || '-'}</div>
                            <div className="hc-table-meta font-mono mt-0.5">
                              {alumni.placement?.registration_number || alumni.id} • NIK: {alumni.nik || '-'}
                            </div>
                          </td>
                          <td className="hc-table-td hc-table-primary">{alumni.institution}</td>
                          <td className="hc-table-td">
                            <div className="hc-table-primary">{alumni.placement?.department || '-'}</div>
                            <div className="hc-table-meta mt-0.5">{alumni.placement?.site_location || '-'}</div>
                          </td>
                          <td className="hc-table-td font-mono text-xs font-semibold text-[#303846]">
                            {alumni.placement?.start_date || '-'} s/d {alumni.completion?.actual_end_date || '-'}
                          </td>
                          <td className="hc-table-td">
                            <span className="hc-badge bg-blue-100 text-blue-900 border-blue-300">
                              {alumni.completion?.completion_result || 'SELESAI'}
                            </span>
                          </td>
                          <td className="hc-table-td text-center">
                            <button
                              type="button"
                              onClick={() => {
                                setDetailIntern(alumni);
                                setDetailInternMode('alumni');
                                setDetailInternOpen(true);
                              }}
                              className="px-3 py-1.5 rounded-lg bg-[#282829] hover:bg-[#E4000C] text-white text-xs font-bold transition-colors"
                            >
                              Detail Arsip
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            </div>
          ) : (
          <>
          {/* Header Panel */}
          <div className="bg-white rounded-2xl p-5 border border-[#DDDDDD] shadow-sm space-y-4">
            {/* Baris 1: Judul & Deskripsi */}
            <div>
              <h1 className="hc-page-title text-xl sm:text-2xl tracking-tight">
                {activeStageInfo.title}
              </h1>
              <p className="text-xs sm:text-sm font-medium text-[#596579] mt-1 max-w-3xl leading-relaxed">
                {activeStageInfo.description}
              </p>
            </div>

            {/* Baris 2: Kartu Jumlah Kandidat & Tombol Aksi Seragam */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-3 border-t border-[#F1F1F1]">
              {/* Kartu Statistik Total Kandidat */}
              <div className="inline-flex items-center gap-3 px-4 py-2 rounded-xl bg-[#F8F9FB] border border-[#D5DAE1] self-start">
                <div className="w-9 h-9 rounded-lg bg-[#E4000C]/10 text-[#E4000C] flex items-center justify-center shrink-0">
                  <Users className="w-5 h-5" />
                </div>
                <div className="flex items-baseline gap-2">
                  <span className="text-2xl font-extrabold text-[#202124] leading-none">
                    {filteredApplicants.length}
                  </span>
                  <span className="text-xs font-semibold text-[#596579] uppercase tracking-wide">
                    Total Kandidat
                  </span>
                </div>
              </div>

              {/* Tombol Aksi (Tinggi & Ukuran Konsisten) */}
              <div className="grid grid-cols-1 sm:flex sm:flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleExportCSV}
                  className="h-10 inline-flex items-center justify-center gap-1.5 px-4 rounded-xl text-xs sm:text-sm font-semibold bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-white shadow-sm transition-colors"
                  title="Unduh data tabel saat ini ke format .csv"
                >
                  <FileSpreadsheet className="w-4 h-4 shrink-0" />
                  <span>Export CSV</span>
                </button>

                <button
                  type="button"
                  onClick={handleDownloadSPDK}
                  className="h-10 inline-flex items-center justify-center gap-1.5 px-4 rounded-xl text-xs sm:text-sm font-semibold bg-[#F8F9FB] hover:bg-[#F1F3F6] text-[#28323F] border border-[#D5DAE1] transition-colors"
                  title="Kelola & unduh template Surat Pernyataan Diri & Keluarga"
                >
                  <Download className="w-4 h-4 text-[#596579] shrink-0" />
                  <span>Template SPDK</span>
                </button>

                <button
                  type="button"
                  onClick={() => fetchBoardData(true, true)}
                  disabled={refreshing}
                  className="h-10 inline-flex items-center justify-center gap-1.5 px-4 rounded-xl text-xs sm:text-sm font-semibold bg-[#E4000C] hover:bg-[#C4141B] text-white shadow-sm transition-colors disabled:opacity-50"
                >
                  <RefreshCw className={`w-4 h-4 shrink-0 ${refreshing ? 'animate-spin' : ''}`} />
                  <span>{refreshing ? 'Sinkron...' : 'Refresh'}</span>
                </button>
              </div>
            </div>
          </div>

          {/* Search & Filter Toolbar */}
          <div className="bg-white rounded-2xl p-4 border border-[#DDDDDD] shadow-sm">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
              <div className="md:col-span-8">
                <label className="block text-xs font-semibold text-[#28323F] mb-1.5">
                  Pencarian Kandidat
                </label>
                <div className="relative">
                  <Search className="w-4 h-4 text-[#596579] absolute left-3.5 top-3" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Cari nama kandidat, NIK KTP, kampus, atau jurusan..."
                    className="h-10 w-full bg-[#F8F9FB] border border-[#D5DAE1] rounded-xl pl-10 pr-4 text-xs sm:text-sm font-medium text-[#202124] placeholder:text-[#596579] focus:outline-none focus:border-[#E4000C] focus:ring-2 focus:ring-[#E4000C]/20 focus:bg-white transition-colors"
                  />
                </div>
              </div>

              {/* Dropdown Filter Domisili */}
              <div className="md:col-span-4">
                <label className="block text-xs font-semibold text-[#28323F] mb-1.5">
                  Filter Domisili
                </label>
                <select
                  value={domicileFilter}
                  onChange={(e) => setDomicileFilter(e.target.value)}
                  className="h-10 w-full bg-[#F8F9FB] border border-[#D5DAE1] rounded-xl px-3 text-xs sm:text-sm text-[#202124] font-semibold focus:outline-none focus:border-[#E4000C] focus:ring-2 focus:ring-[#E4000C]/20 focus:bg-white transition-colors"
                >
                  <option value="ALL">Semua Domisili</option>
                  <option value="LOCAL">Hanya Lokal (Kalimantan Selatan)</option>
                  <option value="NON_LOCAL">Hanya Non-Lokal (Luar Daerah)</option>
                </select>
              </div>
            </div>
          </div>

          {/* Tabel Kandidat */}
          <div className="hc-table-container flex-1">
            {loading ? (
              <div className="py-12">
                <PPALoader size="large" text="Memuat Data Pipeline Magang..." />
              </div>
            ) : error ? (
              <div className="p-12 text-center">
                <AlertCircle className="w-10 h-10 text-red-600 mx-auto mb-2" />
                <h3 className="font-bold text-[#202124] text-sm">{error}</h3>
                <button
                  onClick={() => fetchBoardData(false)}
                  className="mt-3 px-4 py-2 bg-[#282829] text-white rounded-xl text-xs font-bold"
                >
                  Muat Ulang
                </button>
              </div>
            ) : filteredApplicants.length === 0 ? (
              <div className="py-20 text-center text-[#596579]">
                <Users className="w-12 h-12 mx-auto mb-3 text-[#828890] stroke-1" />
                <h4 className="font-bold text-[#202124] text-sm mb-1">Tidak Ada Kandidat Ditemukan</h4>
                <p className="text-xs font-medium text-[#596579] max-w-sm mx-auto">
                  Tidak ada peserta magang yang cocok dengan kriteria filter atau pencarian Anda pada tahap ini.
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="hc-table">
                  <thead>
                    <tr className="hc-table-head-row">
                      <th className="hc-table-th w-12 text-center">No</th>
                      <th className="hc-table-th min-w-[230px]">Nama Lengkap &amp; NIK</th>
                      <th className="hc-table-th min-w-[250px]">Institusi &amp; Program Studi</th>
                      <th className="hc-table-th min-w-[155px]">Domisili</th>
                      <th className="hc-table-th min-w-[155px]">Berkas Dokumen</th>
                      <th className="hc-table-th min-w-[195px]">Status Tahap</th>
                      <th className="hc-table-th min-w-[185px] text-center">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="hc-table-body">
                    {filteredApplicants.map((applicant, idx) => {
                      const stageConfig = STAGE_CONFIG.find((s) => s.key === applicant.current_stage);
                      const hasNext = Boolean(NEXT_STAGE_MAP[applicant.current_stage]);

                      return (
                        <tr key={applicant.id} className="group">
                          {/* No */}
                          <td className="hc-table-td text-center font-mono text-[#596579] font-semibold">
                            {idx + 1}
                          </td>

                          {/* Nama & NIK (Full Text) */}
                          <td className="hc-table-td">
                            <div className="hc-table-name mb-1">
                              {applicant.name}
                            </div>
                            <div className="font-mono text-xs text-[#596579] flex items-center gap-1.5">
                              <span className="bg-[#F1F3F6] border border-[#D5DAE1] px-1.5 py-0.5 rounded text-[#303846] font-semibold">
                                NIK: {applicant.nik}
                              </span>
                            </div>
                          </td>

                          {/* Institusi & Jurusan */}
                          <td className="hc-table-td">
                            <div className="hc-table-primary text-[13px] mb-0.5">
                              {applicant.institution}
                            </div>
                            <div className="hc-table-meta">
                              {applicant.major}
                            </div>
                          </td>

                          {/* Domisili (Badge) */}
                          <td className="hc-table-td">
                            <span
                              className={`hc-badge ${
                                applicant.is_local
                                  ? 'bg-emerald-100 text-emerald-900 border-emerald-300'
                                  : 'bg-indigo-100 text-indigo-900 border-indigo-300'
                              }`}
                            >
                              <MapPin className="w-3 h-3 shrink-0" />
                              <span>{applicant.is_local ? 'Lokal Kalsel' : 'Non-Lokal'}</span>
                            </span>
                            <div className="hc-table-meta mt-1 pl-0.5 truncate max-w-[155px]" title={applicant.domicile}>
                              {applicant.domicile}
                            </div>
                          </td>

                          {/* Kelengkapan Berkas */}
                          <td className="hc-table-td">
                            <div className="flex items-center gap-1.5">
                              <FileCheck className="w-4 h-4 text-[#596579]" />
                              <span className="hc-table-primary text-xs">
                                {applicant.documents?.length || 0} Berkas
                              </span>
                            </div>
                            {applicant.documents && applicant.documents.length > 0 ? (
                              <div className="flex flex-wrap gap-1 mt-1">
                                {applicant.documents.map((d, dIdx) => (
                                  <span
                                    key={dIdx}
                                    className="px-1.5 py-0.5 rounded bg-[#F1F3F6] border border-[#D5DAE1] text-[#28323F] font-mono text-[10px] font-bold"
                                  >
                                    {d.doc_type}
                                  </span>
                                ))}
                              </div>
                            ) : (
                              <span className="hc-table-meta block mt-0.5">
                                Belum ada berkas
                              </span>
                            )}
                          </td>

                          {/* Status Tahap */}
                          <td className="hc-table-td">
                            <span
                              className={`hc-badge uppercase tracking-wider mb-1 ${
                                stageConfig?.badge || 'bg-[#F1F3F6] text-[#28323F] border-[#D5DAE1]'
                              }`}
                            >
                              {stageConfig?.shortTitle || applicant.current_stage}
                            </span>

                            {/* Status Internal Detail */}
                            <div className="text-xs font-semibold text-[#303846]">
                              {applicant.current_stage === 'STAGE_A_SCREENING' && (
                                <span>Status: {applicant.screening_status}</span>
                              )}
                              {applicant.current_stage === 'STAGE_B_BRIEFING' && (
                                <span>
                                  {applicant.briefing_attended ? '✓ Hadir' : 'Menunggu Jadwal'}
                                </span>
                              )}
                              {applicant.current_stage === 'STAGE_C_MCU' && (
                                <span
                                  className={
                                    applicant.mcu_status === 'FIT_TO_WORK'
                                      ? 'text-emerald-700 font-bold'
                                      : 'text-[#303846] font-bold'
                                  }
                                >
                                  MCU: {applicant.mcu_status}
                                </span>
                              )}
                              {applicant.current_stage === 'STAGE_E_MINE_PERMIT' && (
                                <span>Permit: {applicant.mine_permit_status}</span>
                              )}
                              {applicant.current_stage === 'STAGE_F_ONSITE' && (
                                <span className="text-teal-700 font-bold">
                                  {applicant.mess_allocated || 'Tiba Onsite BIB'}
                                </span>
                              )}
                            </div>
                          </td>

                          {/* Aksi */}
                          {/* Kolom Aksi */}
                          <td className="p-4 align-middle">
                            <div className="flex items-center gap-2">
                              {/* 1. Tombol Detail & Kelola (SELALU TAMPIL) */}
                              <button
                                onClick={() => handleOpenDetail(applicant)}
                                className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold border border-slate-300 flex items-center gap-1 transition-colors"
                                title="Buka drawer profil & manajemen dokumen"
                              >
                                <Eye className="w-3.5 h-3.5 text-slate-600" />
                                <span>Detail</span>
                              </button>

                              {/* 2. Tombol Lanjut (Kondisional berdasarkan hasNext) */}
                              {hasNext ? (
                                <button
                                  onClick={() => handleQuickAdvance(applicant)}
                                  className="px-3 py-1.5 rounded-xl bg-[#E4000C] hover:bg-[#C4141B] text-white text-xs font-bold shadow-sm flex items-center gap-1 transition-colors"
                                  title="Pindahkan ke tahap selanjutnya"
                                >
                                  <span>Lanjut</span>
                                  <ChevronRight className="w-3.5 h-3.5" />
                                </button>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => {
                                    setAcceptApplicant(applicant);
                                    setAcceptModalOpen(true);
                                  }}
                                  className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-sm flex items-center gap-1 transition-colors cursor-pointer"
                                  title="Konfirmasi penerimaan peserta magang"
                                >
                                  <CheckCircle2 className="w-3.5 h-3.5" />
                                  <span>Tahap Akhir</span>
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
          </>
          )}
        </section>
      </div>

      {/* ========================================================= */}
      {/* MODULAR CENTER MODALS                                     */}
      {/* ========================================================= */}
      <CandidateDrawer
        applicant={selectedApplicant}
        isOpen={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        onRefresh={async () => {
          await fetchBoardData(true, false);
          showToast('Data berhasil disimpan.', 'success');
        }}
      />

      <SpdkManagementDrawer
        isOpen={spdkDrawerOpen}
        onClose={() => setSpdkDrawerOpen(false)}
      />

      <AcceptInternModal
        applicant={acceptApplicant}
        isOpen={acceptModalOpen}
        onClose={() => setAcceptModalOpen(false)}
        onSuccess={async () => {
          await fetchBoardData(true, false);
          showToast('Peserta berhasil diterima dan dipindahkan ke Peserta Magang Aktif.', 'success');
        }}
      />

      <CompleteInternModal
        intern={completeIntern}
        isOpen={completeModalOpen}
        onClose={() => setCompleteModalOpen(false)}
        onSuccess={async () => {
          await fetchBoardData(true, false);
          showToast('Masa magang berhasil diselesaikan dan data alumni berhasil diarsipkan.', 'success');
        }}
      />

      <InternDetailModal
        intern={detailIntern}
        mode={detailInternMode}
        isOpen={detailInternOpen}
        onClose={() => setDetailInternOpen(false)}
        onRefresh={async () => {
          await fetchBoardData(true, false);
          showToast('Data berhasil disimpan.', 'success');
        }}
      />
    </div>
  );
};
