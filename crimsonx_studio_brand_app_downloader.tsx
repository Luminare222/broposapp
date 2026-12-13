import React, { useState, useEffect, useMemo, useRef } from 'react';
import { initializeApp } from 'firebase/app';
import {
  getAuth,
  signInAnonymously,
  signInWithCustomToken,
  onAuthStateChanged
} from 'firebase/auth';
import {
  getFirestore,
  collection,
  doc,
  setDoc,
  addDoc,
  updateDoc,
  deleteDoc,
  onSnapshot,
  increment
} from 'firebase/firestore';
import {
  ArrowUpRight,
  ArrowRight,
  ArrowDown,
  Download,
  Play,
  Sparkles,
  Layers,
  Code2,
  Compass,
  Smartphone,
  Monitor,
  Globe,
  Plus,
  Trash2,
  Edit3,
  CheckCircle2,
  AlertCircle,
  X,
  ExternalLink,
  ShieldCheck,
  Sliders,
  Link2,
  Image as ImageIcon,
  Github,
  Cloud,
  Lock,
  Unlock,
  Copy,
  Check,
  Terminal,
  Menu,
  Search
} from 'lucide-react';

// ============================================================================
// FIREBASE INITIALIZATION (MANDATORY SINGLE-FILE PATTERN)
// ============================================================================
const rawFirebaseConfig =
  typeof __firebase_config !== 'undefined'
    ? __firebase_config
    : null;

const firebaseConfig = rawFirebaseConfig ? JSON.parse(rawFirebaseConfig) : null;
const app = firebaseConfig ? initializeApp(firebaseConfig) : null;
const auth = app ? getAuth(app) : null;
const db = app ? getFirestore(app) : null;
const appId = typeof __app_id !== 'undefined' ? __app_id : 'crimsonx-brand-downloader';

// ============================================================================
// DEFAULT SEED DATA (URL-BASED IMAGES & DIRECT DOWNLOAD LINKS)
// ============================================================================
const DEFAULT_BRAND_CONFIG = {
  brandName: 'CrimsonX',
  badgeText: 'Digital experiences & native releases',
  heroTitleLine1: 'Design in motion.',
  heroTitleLine2: 'Built to perform.',
  heroSubtitle:
    'We craft high-velocity applications and digital experiences that are sculptural, intuitive, and engineered for direct distribution.',
  ctaPrimaryText: 'Explore Releases',
  showreelUrl: 'https://github.com',
  metric1Value: '120K+',
  metric1Label: 'Downloads delivered',
  metric2Value: '99.4%',
  metric2Label: 'Stability score',
  metric3Value: '60fps',
  metric3Label: 'Fluid interaction',
  metric4Value: '15+',
  metric4Label: 'Verified builds',
  githubRepoUrl: 'https://github.com/yourusername/crimsonx-portal',
  contactEmail: 'hello@crimsonx.studio'
};

const INITIAL_APPS = [
  {
    id: 'seed-veloce-wallet',
    name: 'Veloce Pulse Pro',
    tagline: 'Real-time telemetry & minimalist asset tracker',
    version: 'v2.4.0',
    platform: 'Android',
    fileSize: '42.8 MB',
    downloads: 4820,
    featured: true,
    accentStat: '$8,560.50',
    accentGrowth: '+12.5% this month',
    iconUrl:
      'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=300&q=80',
    bannerUrl:
      'https://images.unsplash.com/photo-1634017839464-5c339ebe3cb4?auto=format&fit=crop&w=1200&q=80',
    downloadUrl: 'https://github.com/releases/download/v2.4.0/veloce-pulse-pro.apk',
    changelog:
      'Added hardware-accelerated burgundy dark OLED shaders, instant biometric unlock, and zero-latency portfolio sync.',
    createdAt: 1734000000000
  },
  {
    id: 'seed-aether-studio',
    name: 'Aether Deck Studio',
    tagline: 'Spatial workflow & tactile macro controller',
    version: 'v1.9.2',
    platform: 'Desktop',
    fileSize: '86.4 MB',
    downloads: 3190,
    featured: false,
    accentStat: '1.2ms',
    accentGrowth: 'Ultra-low input latency',
    iconUrl:
      'https://images.unsplash.com/photo-1614850523459-c2f4c699c52e?auto=format&fit=crop&w=300&q=80',
    bannerUrl:
      'https://images.unsplash.com/photo-1620641788421-7a1c342ea42e?auto=format&fit=crop&w=1200&q=80',
    downloadUrl: 'https://github.com/releases/download/v1.9.2/aether-deck-setup.exe',
    changelog:
      'Introduced custom WebSocket bridges, multi-monitor glass widgets, and automated GitHub release checks.',
    createdAt: 1733900000000
  },
  {
    id: 'seed-noir-cam',
    name: 'NoirCine LUT Camera',
    tagline: 'Anamorphic cinema color grading & RAW capture',
    version: 'v3.1.0',
    platform: 'iOS / Web',
    fileSize: '31.5 MB',
    downloads: 6410,
    featured: false,
    accentStat: '4K 120fps',
    accentGrowth: '10-bit Log Color Engine',
    iconUrl:
      'https://images.unsplash.com/photo-1557672172-298e090bd0f1?auto=format&fit=crop&w=300&q=80',
    bannerUrl:
      'https://images.unsplash.com/photo-1618005198919-d3d4b5a92ead?auto=format&fit=crop&w=1200&q=80',
    downloadUrl: 'https://github.com/releases/download/v3.1.0/noircine-web-pwa.zip',
    changelog:
      'New velvet-crimson film emulation LUTs, live waveform histogram, and direct cloud metadata export.',
    createdAt: 1733800000000
  }
];

// ============================================================================
// HELPER COMPONENT: SMART IMAGE WITH FALLBACK (URL-ONLY SYSTEM)
// ============================================================================
function SafeUrlImage({ src, alt, className, fallbackLabel = 'CX' }) {
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    setHasError(false);
  }, [src]);

  if (!src || hasError) {
    return (
      <div
        className={`flex items-center justify-center bg-gradient-to-br from-[#3D101E] via-[#220911] to-[#120408] text-rose-200 font-semibold tracking-tight select-none border border-rose-500/20 ${className}`}
      >
        <span className="text-sm sm:text-base opacity-90">
          {fallbackLabel.slice(0, 2).toUpperCase()}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      onError={() => setHasError(true)}
      className={className}
      loading="lazy"
    />
  );
}

// ============================================================================
// MAIN APPLICATION COMPONENT
// ============================================================================
export default function App() {
  // Auth & Firestore State
  const [user, setUser] = useState(null);
  const [dbReady, setDbReady] = useState(false);
  const [apps, setApps] = useState(INITIAL_APPS);
  const [brandConfig, setBrandConfig] = useState(DEFAULT_BRAND_CONFIG);

  // Interactive UI State
  const [activeCategory, setActiveCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedPhoneAppId, setSelectedPhoneAppId] = useState('seed-veloce-wallet');
  const [activePillarIndex, setActivePillarIndex] = useState(1);
  const [mousePos, setMousePos] = useState({ x: 50, y: 25 });
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Modals & Drawers
  const [adminOpen, setAdminOpen] = useState(false);
  const [adminUnlocked, setAdminUnlocked] = useState(false);
  const [pinInput, setPinInput] = useState('');
  const [adminTab, setAdminTab] = useState('apps'); // 'apps' | 'brand' | 'deploy'
  const [editingApp, setEditingApp] = useState(null);
  const [detailModalApp, setDetailModalApp] = useState(null);
  const [showreelModalOpen, setShowreelModalOpen] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const [copiedKey, setCopiedKey] = useState('');

  // Toast Notification Queue
  const [toast, setToast] = useState(null);
  const toastTimerRef = useRef(null);

  const showToast = (message, type = 'success') => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setToast({ message, type });
    toastTimerRef.current = setTimeout(() => {
      setToast(null);
    }, 3800);
  };

  // App Form State (Link-based images & download URLs)
  const emptyForm = {
    name: '',
    tagline: '',
    version: 'v1.0.0',
    platform: 'Android',
    fileSize: '25.0 MB',
    accentStat: 'v1.0 Stable',
    accentGrowth: 'Verified Direct Build',
    iconUrl: '',
    bannerUrl: '',
    downloadUrl: '',
    changelog: ''
  };
  const [formState, setFormState] = useState(emptyForm);

  // --------------------------------------------------------------------------
  // 1. FIREBASE AUTHENTICATION (RUNS ONCE ON MOUNT)
  // --------------------------------------------------------------------------
  useEffect(() => {
    if (!auth) {
      setDbReady(false);
      return;
    }

    const initAuth = async () => {
      try {
        if (typeof __initial_auth_token !== 'undefined' && __initial_auth_token) {
          await signInWithCustomToken(auth, __initial_auth_token);
        } else {
          await signInAnonymously(auth);
        }
      } catch (err) {
        console.error('Firebase Auth initialization failed:', err);
      }
    };

    initAuth();
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
    });

    return () => unsubscribe();
  }, []);

  // --------------------------------------------------------------------------
  // 2. FIREBASE FIRESTORE REAL-TIME LISTENERS (GUARDED BY USER)
  // --------------------------------------------------------------------------
  useEffect(() => {
    if (!user || !db) return;

    // Listener A: Public Apps Collection
    const appsColRef = collection(db, 'artifacts', appId, 'public', 'data', 'apps');
    const unsubApps = onSnapshot(
      appsColRef,
      (snapshot) => {
        setDbReady(true);
        if (snapshot.empty) {
          // Seed initial demo releases into Firestore so the user has live editable records
          INITIAL_APPS.forEach(async (item) => {
            try {
              const { id, ...data } = item;
              await setDoc(doc(db, 'artifacts', appId, 'public', 'data', 'apps', id), data);
            } catch (seedErr) {
              console.error('Seed app error:', seedErr);
            }
          });
        } else {
          const list = snapshot.docs.map((docSnap) => ({
            id: docSnap.id,
            ...docSnap.data()
          }));
          // Sort in JavaScript memory (newest first) per Firestore rules
          list.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
          setApps(list);
        }
      },
      (error) => {
        console.error('Firestore apps listener error:', error);
        setDbReady(false);
      }
    );

    // Listener B: Brand Identity Settings Document
    const brandDocRef = doc(db, 'artifacts', appId, 'public', 'data', 'brand_config', 'main');
    const unsubBrand = onSnapshot(
      brandDocRef,
      (docSnap) => {
        if (docSnap.exists()) {
          setBrandConfig((prev) => ({ ...prev, ...docSnap.data() }));
        } else {
          setDoc(brandDocRef, DEFAULT_BRAND_CONFIG).catch((e) =>
            console.error('Seed brand config error:', e)
          );
        }
      },
      (error) => {
        console.error('Firestore brand listener error:', error);
      }
    );

    return () => {
      unsubApps();
      unsubBrand();
    };
  }, [user]);

  // Keep selected phone preview synced with available apps
  useEffect(() => {
    if (apps.length > 0 && !apps.some((a) => a.id === selectedPhoneAppId)) {
      setSelectedPhoneAppId(apps[0].id);
    }
  }, [apps, selectedPhoneAppId]);

  // Interactive ambient burgundy cursor spotlight
  const handleMouseMove = (e) => {
    const x = (e.clientX / window.innerWidth) * 100;
    const y = (e.clientY / window.innerHeight) * 100;
    setMousePos({ x, y });
  };

  // Filtered apps in memory
  const filteredApps = useMemo(() => {
    return apps.filter((item) => {
      const matchesCat =
        activeCategory === 'All' ||
        (item.platform && item.platform.toLowerCase().includes(activeCategory.toLowerCase()));
      const matchesSearch =
        !searchQuery.trim() ||
        item.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.tagline?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.version?.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesCat && matchesSearch;
    });
  }, [apps, activeCategory, searchQuery]);

  const activePhoneApp = useMemo(() => {
    return apps.find((a) => a.id === selectedPhoneAppId) || apps[0] || INITIAL_APPS[0];
  }, [apps, selectedPhoneAppId]);

  const totalLiveDownloads = useMemo(() => {
    return apps.reduce((sum, item) => sum + (Number(item.downloads) || 0), 0);
  }, [apps]);

  // --------------------------------------------------------------------------
  // DOWNLOAD HANDLER (INCREMENTS FIRESTORE + TRIGGERS EXTERNAL LINK)
  // --------------------------------------------------------------------------
  const handleDownloadApp = async (targetApp) => {
    if (!targetApp) return;

    // Optimistic local state update
    setApps((prev) =>
      prev.map((item) =>
        item.id === targetApp.id ? { ...item, downloads: (item.downloads || 0) + 1 } : item
      )
    );

    // Increment counter in Firestore
    if (db && user) {
      try {
        const ref = doc(db, 'artifacts', appId, 'public', 'data', 'apps', targetApp.id);
        await updateDoc(ref, {
          downloads: increment(1)
        });
      } catch (err) {
        console.error('Failed to increment download count:', err);
      }
    }

    showToast(`Memulai unduhan ${targetApp.name} (${targetApp.version})...`, 'success');

    if (targetApp.downloadUrl) {
      window.open(targetApp.downloadUrl, '_blank', 'noopener,noreferrer');
    }
  };

  // --------------------------------------------------------------------------
  // ADMIN CRUD OPERATIONS (URL-BASED IMAGES & DOWNLOAD LINKS)
  // --------------------------------------------------------------------------
  const handleUnlockAdmin = (e) => {
    e.preventDefault();
    if (pinInput.trim() === '2026' || pinInput.trim().toLowerCase() === 'admin') {
      setAdminUnlocked(true);
      setPinInput('');
      showToast('Studio Admin Panel terbuka.', 'success');
    } else {
      showToast('PIN salah. Gunakan PIN demo: 2026', 'error');
    }
  };

  const openCreateForm = () => {
    setEditingApp(null);
    setFormState(emptyForm);
    setAdminTab('apps');
  };

  const openEditForm = (appItem) => {
    setEditingApp(appItem);
    setFormState({
      name: appItem.name || '',
      tagline: appItem.tagline || '',
      version: appItem.version || 'v1.0.0',
      platform: appItem.platform || 'Android',
      fileSize: appItem.fileSize || '25.0 MB',
      accentStat: appItem.accentStat || 'v1.0 Stable',
      accentGrowth: appItem.accentGrowth || 'Verified Build',
      iconUrl: appItem.iconUrl || '',
      bannerUrl: appItem.bannerUrl || '',
      downloadUrl: appItem.downloadUrl || '',
      changelog: appItem.changelog || ''
    });
    setAdminTab('apps');
  };

  const handleSaveApp = async (e) => {
    e.preventDefault();
    if (!formState.name.trim() || !formState.downloadUrl.trim()) {
      showToast('Nama aplikasi dan Link Download wajib diisi.', 'error');
      return;
    }

    const payload = {
      name: formState.name.trim(),
      tagline: formState.tagline.trim() || 'High-performance release build',
      version: formState.version.trim() || 'v1.0.0',
      platform: formState.platform,
      fileSize: formState.fileSize.trim() || '24 MB',
      accentStat: formState.accentStat.trim() || formState.version,
      accentGrowth: formState.accentGrowth.trim() || 'Direct Cloud Release',
      iconUrl: formState.iconUrl.trim(),
      bannerUrl: formState.bannerUrl.trim(),
      downloadUrl: formState.downloadUrl.trim(),
      changelog: formState.changelog.trim() || 'Initial public release.',
      updatedAt: Date.now()
    };

    try {
      if (editingApp) {
        if (db && user) {
          const docRef = doc(db, 'artifacts', appId, 'public', 'data', 'apps', editingApp.id);
          await updateDoc(docRef, payload);
        } else {
          setApps((prev) =>
            prev.map((item) => (item.id === editingApp.id ? { ...item, ...payload } : item))
          );
        }
        showToast(`Aplikasi "${payload.name}" berhasil diperbarui!`, 'success');
      } else {
        const newRecord = {
          ...payload,
          downloads: 0,
          featured: false,
          createdAt: Date.now()
        };
        if (db && user) {
          await addDoc(collection(db, 'artifacts', appId, 'public', 'data', 'apps'), newRecord);
        } else {
          setApps((prev) => [{ id: `local-${Date.now()}`, ...newRecord }, ...prev]);
        }
        showToast(`Aplikasi "${payload.name}" ditambahkan ke Firebase!`, 'success');
      }
      setEditingApp(null);
      setFormState(emptyForm);
    } catch (err) {
      console.error('Save app error:', err);
      showToast('Gagal menyimpan data ke database.', 'error');
    }
  };

  const handleConfirmDelete = async () => {
    if (!confirmDeleteId) return;
    try {
      if (db && user) {
        await deleteDoc(doc(db, 'artifacts', appId, 'public', 'data', 'apps', confirmDeleteId));
      } else {
        setApps((prev) => prev.filter((item) => item.id !== confirmDeleteId));
      }
      showToast('Aplikasi berhasil dihapus.', 'success');
    } catch (err) {
      console.error('Delete app error:', err);
      showToast('Gagal menghapus aplikasi.', 'error');
    } finally {
      setConfirmDeleteId(null);
    }
  };

  const handleSaveBrandSettings = async (e) => {
    e.preventDefault();
    try {
      if (db && user) {
        const brandDocRef = doc(db, 'artifacts', appId, 'public', 'data', 'brand_config', 'main');
        await setDoc(brandDocRef, brandConfig, { merge: true });
      }
      showToast('Identitas Brand berhasil disimpan ke Firebase!', 'success');
    } catch (err) {
      console.error('Save brand config error:', err);
      showToast('Gagal memperbarui pengaturan brand.', 'error');
    }
  };

  const copyToClipboard = (text, key) => {
    navigator.clipboard?.writeText(text);
    setCopiedKey(key);
    showToast('Teks disalin ke clipboard.', 'success');
    setTimeout(() => setCopiedKey(''), 2000);
  };

  // Interactive Strategy Pillars (Inspired by Section 01 in reference image)
  const pillars = [
    {
      title: 'Discover',
      desc: 'Uncover architectural insights and telemetry that drive measurable product adoption.',
      icon: Compass
    },
    {
      title: 'Design',
      desc: 'Craft tactile, high-contrast burgundy dark interfaces that feel alive on every frame.',
      icon: Layers
    },
    {
      title: 'Deploy',
      desc: 'Distribute signed builds instantly via Firebase & Vercel with zero-upload link architecture.',
      icon: Code2
    }
  ];

  return (
    <div
      onMouseMove={handleMouseMove}
      className="min-h-screen bg-[#0A0406] text-[#FAF5F6] selection:bg-rose-600 selection:text-white overflow-x-hidden relative font-sans"
    >
      {/* Custom Styles for Sculptural Animation & Smooth Scroll */}
      <style>{`
        html { scroll-behavior: smooth; }
        @keyframes spinSlow {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        @keyframes floatRibbon {
          0%, 100% { transform: translateY(0px) rotate(0deg) scale(1); }
          50% { transform: translateY(-16px) rotate(2deg) scale(1.02); }
        }
        .animate-spin-slow {
          animation: spinSlow 18s linear infinite;
        }
        .animate-ribbon {
          animation: floatRibbon 9s ease-in-out infinite;
        }
      `}</style>

      {/* Interactive Ambient Burgundy Spotlight Following Pointer */}
      <div
        className="pointer-events-none fixed inset-0 z-0 transition-opacity duration-500"
        style={{
          background: `radial-gradient(650px circle at ${mousePos.x}% ${mousePos.y}%, rgba(190, 18, 60, 0.14), transparent 70%)`
        }}
      />

      {/* ====================================================================
          TOP NAVIGATION BAR (INSPIRED BY REFERENCE HEADER)
      ==================================================================== */}
      <header className="sticky top-0 z-40 backdrop-blur-xl bg-[#0A0406]/80 border-b border-rose-200/10">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 h-20 flex items-center justify-between">
          {/* Brand Mark */}
          <a href="#top" className="flex items-center gap-2.5 group">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-rose-600 to-[#590D22] flex items-center justify-center shadow-lg shadow-rose-950/60 border border-rose-400/30 group-hover:scale-105 transition-transform">
              <span className="font-black text-white tracking-tighter text-base">
                {brandConfig.brandName.slice(0, 2)}
              </span>
            </div>
            <span className="font-bold text-lg sm:text-xl tracking-tight text-[#FAF5F6]">
              {brandConfig.brandName}
            </span>
            <span
              title={dbReady ? 'Firebase Firestore Connected' : 'Local Preview Mode'}
              className={`hidden sm:inline-flex items-center gap-1.5 text-[11px] px-2.5 py-0.5 rounded-full border ${
                dbReady
                  ? 'bg-rose-950/60 border-rose-500/30 text-rose-200'
                  : 'bg-zinc-900/80 border-zinc-700 text-zinc-400'
              }`}
            >
              <span
                className={`w-1.5 h-1.5 rounded-full ${
                  dbReady ? 'bg-emerald-400 animate-pulse' : 'bg-amber-400'
                }`}
              />
              {dbReady ? 'Firebase Live' : 'Syncing'}
            </span>
          </a>

          {/* Center Navigation Links */}
          <nav className="hidden md:flex items-center gap-9 text-sm font-medium text-[#D6C2C7]">
            <a href="#releases" className="hover:text-white transition-colors">
              Releases
            </a>
            <a href="#architecture" className="hover:text-white transition-colors">
              Architecture
            </a>
            <a href="#metrics" className="hover:text-white transition-colors">
              Metrics
            </a>
            <a href="#showcase" className="hover:text-white transition-colors">
              Showcase
            </a>
          </nav>

          {/* Right Pill Action + Menu */}
          <div className="flex items-center gap-3">
            <button
              onClick={() => setAdminOpen(true)}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-gradient-to-r from-[#881337] to-[#BE123C] hover:from-[#9F1239] hover:to-[#E11D48] text-white text-xs sm:text-sm font-semibold shadow-lg shadow-rose-950/70 border border-rose-400/25 transition-all active:scale-95 cursor-pointer"
            >
              <Sliders className="w-3.5 h-3.5" />
              <span>Studio CMS</span>
            </button>

            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label="Toggle Menu"
              className="p-2.5 rounded-full bg-[#19090E] border border-rose-200/15 text-rose-100 hover:bg-[#290E17] transition-colors md:hidden cursor-pointer"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Dropdown Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden bg-[#12060A] border-b border-rose-200/10 px-6 py-5 space-y-3">
            <a
              href="#releases"
              onClick={() => setMobileMenuOpen(false)}
              className="block py-2 text-sm text-rose-100 hover:text-rose-400"
            >
              Releases & Downloader
            </a>
            <a
              href="#architecture"
              onClick={() => setMobileMenuOpen(false)}
              className="block py-2 text-sm text-rose-100 hover:text-rose-400"
            >
              01 — Strategy & Engineering
            </a>
            <a
              href="#metrics"
              onClick={() => setMobileMenuOpen(false)}
              className="block py-2 text-sm text-rose-100 hover:text-rose-400"
            >
              Performance Metrics
            </a>
            <a
              href="#showcase"
              onClick={() => setMobileMenuOpen(false)}
              className="block py-2 text-sm text-rose-100 hover:text-rose-400"
            >
              02 — Interactive Mobile Showcase
            </a>
          </div>
        )}
      </header>

      {/* ====================================================================
          HERO SECTION (SCULPTURAL EDITORIAL LAYOUT + BURGUNDY 3D RIBBON)
      ==================================================================== */}
      <section id="top" className="relative z-10 pt-12 pb-20 sm:pt-20 sm:pb-28 overflow-hidden">
        {/* Abstract Sculptural 3D Burgundy Silk Ribbon Artwork (Right Background) */}
        <div className="pointer-events-none absolute -right-24 top-0 sm:right-0 lg:right-8 w-[460px] sm:w-[680px] lg:w-[820px] h-[540px] sm:h-[660px] opacity-85 animate-ribbon">
          <svg viewBox="0 0 800 700" fill="none" className="w-full h-full">
            <defs>
              <linearGradient id="burgundyRibbon1" x1="120" y1="60" x2="720" y2="620" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#FDA4AF" stopOpacity="0.55" />
                <stop offset="30%" stopColor="#BE123C" stopOpacity="0.88" />
                <stop offset="70%" stopColor="#4C0519" stopOpacity="0.96" />
                <stop offset="100%" stopColor="#140509" stopOpacity="0.9" />
              </linearGradient>
              <linearGradient id="burgundyRibbon2" x1="650" y1="80" x2="180" y2="590" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#FECDD3" stopOpacity="0.4" />
                <stop offset="45%" stopColor="#881337" stopOpacity="0.85" />
                <stop offset="100%" stopColor="#1F070E" stopOpacity="0.95" />
              </linearGradient>
              <radialGradient id="burgundyOrb" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#E11D48" stopOpacity="0.55" />
                <stop offset="60%" stopColor="#4C0519" stopOpacity="0.2" />
                <stop offset="100%" stopColor="#0A0406" stopOpacity="0" />
              </radialGradient>
            </defs>
            <circle cx="480" cy="340" r="290" fill="url(#burgundyOrb)" />
            <path
              d="M170 490C110 350 230 140 430 110C630 80 760 220 690 380C620 540 410 620 270 550C130 480 340 270 530 290C720 310 740 530 570 610"
              stroke="url(#burgundyRibbon1)"
              strokeWidth="92"
              strokeLinecap="round"
            />
            <path
              d="M250 160C410 90 640 180 630 350C620 520 390 580 250 470C110 360 220 200 410 230C600 260 680 440 520 560"
              stroke="url(#burgundyRibbon2)"
              strokeWidth="54"
              strokeLinecap="round"
            />
          </svg>
        </div>

        <div className="max-w-7xl mx-auto px-5 sm:px-8 relative">
          <div className="max-w-2xl">
            {/* Small Dot Eyebrow */}
            <div className="inline-flex items-center gap-2.5 text-xs sm:text-sm font-medium text-rose-200/90 mb-6 px-3.5 py-1.5 rounded-full bg-[#1C0910]/90 border border-rose-400/20 backdrop-blur-md">
              <span className="w-2 h-2 rounded-full bg-rose-500 shadow-[0_0_10px_#f43f5e]" />
              <span>{brandConfig.badgeText}</span>
            </div>

            {/* Bold Editorial Display Title */}
            <h1 className="text-4xl sm:text-6xl lg:text-[72px] font-bold tracking-[-0.035em] leading-[1.03] text-[#FAF5F6]">
              {brandConfig.heroTitleLine1}
              <br />
              <span className="bg-gradient-to-r from-[#FAF5F6] via-[#FECDD3] to-[#FB7185] bg-clip-text text-transparent">
                {brandConfig.heroTitleLine2}
              </span>
            </h1>

            {/* Subtitle */}
            <p className="mt-6 text-base sm:text-lg text-[#D6C2C7] max-w-lg leading-relaxed font-normal">
              {brandConfig.heroSubtitle}
            </p>

            {/* Primary & Secondary Action Pills */}
            <div className="mt-9 flex flex-wrap items-center gap-4">
              <a
                href="#releases"
                className="inline-flex items-center gap-3 px-7 py-4 rounded-full bg-[#FAF5F6] hover:bg-rose-100 text-[#140509] font-semibold text-sm sm:text-base shadow-xl shadow-black/40 transition-all hover:-translate-y-0.5 active:translate-y-0"
              >
                <span>{brandConfig.ctaPrimaryText}</span>
                <span className="w-6 h-6 rounded-full bg-[#140509] text-white flex items-center justify-center">
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </span>
              </a>

              <button
                onClick={() => {
                  setAdminOpen(true);
                  setAdminTab('deploy');
                }}
                className="inline-flex items-center gap-2.5 px-6 py-4 rounded-full bg-[#1C0910]/90 hover:bg-[#2B0E18] text-rose-100 font-medium text-sm border border-rose-300/20 transition-all cursor-pointer"
              >
                <Github className="w-4 h-4 text-rose-400" />
                <span>Vercel + Firebase Blueprint</span>
              </button>
            </div>
          </div>

          {/* Bottom Row: Scroll Indicator (Left) & Rotating Play Showreel Badge (Right) */}
          <div className="mt-16 sm:mt-24 flex items-end justify-between">
            <a
              href="#architecture"
              className="inline-flex items-center gap-4 group text-xs text-[#C4A8B0] hover:text-white transition-colors"
            >
              <div className="w-px h-14 bg-gradient-to-b from-rose-500 to-rose-200/20 relative overflow-hidden">
                <div className="w-full h-1/2 bg-white animate-bounce" />
              </div>
              <span className="leading-snug tracking-wide">
                Scroll
                <br />
                to explore
              </span>
            </a>

            {/* Circular Rotating Showreel / Interactive Preview Trigger */}
            <button
              onClick={() => setShowreelModalOpen(true)}
              className="relative w-28 h-28 sm:w-32 sm:h-32 flex items-center justify-center group cursor-pointer"
              aria-label="Play Brand Showreel"
            >
              <svg
                viewBox="0 0 120 120"
                className="w-full h-full animate-spin-slow text-rose-200/80"
              >
                <defs>
                  <path
                    id="circleTextPath"
                    d="M 60, 60 m -44, 0 a 44,44 0 1,1 88,0 a 44,44 0 1,1 -88,0"
                  />
                </defs>
                <text fontSize="10.2" fontWeight="600" letterSpacing="2.4" fill="currentColor">
                  <textPath href="#circleTextPath">
                    PLAY SHOWREEL • BRAND REEL •
                  </textPath>
                </text>
              </svg>
              <div className="absolute w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-[#FAF5F6] text-[#140509] flex items-center justify-center shadow-2xl group-hover:scale-110 group-hover:bg-rose-500 group-hover:text-white transition-all">
                <Play className="w-5 h-5 fill-current ml-0.5" />
              </div>
            </button>
          </div>
        </div>
      </section>

      {/* ====================================================================
          SECTION 01: STRATEGY LED CREATIVE & INTERACTIVE PILLAR CARDS
      ==================================================================== */}
      <section
        id="architecture"
        className="relative z-10 bg-[#12060A] border-y border-rose-200/10 py-20 sm:py-28"
      >
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-center">
            {/* Left Editorial Column */}
            <div className="lg:col-span-5">
              <div className="flex items-center gap-3 text-xs font-mono tracking-widest text-rose-300/80 mb-5">
                <span>01</span>
                <span className="w-8 h-px bg-rose-400/40" />
                <span>ARCHITECTURE</span>
              </div>

              <h2 className="text-3xl sm:text-5xl font-bold tracking-tight leading-[1.1] text-[#FAF5F6]">
                Strategy led
                <br />
                engineering
              </h2>

              <p className="mt-5 text-sm sm:text-base text-[#C4A8B0] leading-relaxed max-w-md">
                We combine clarity of product architecture with high-contrast burgundy dark
                interaction—powered by Firebase real-time sync and zero-upload external image URLs.
              </p>

              <button
                onClick={() => setAdminOpen(true)}
                className="mt-8 inline-flex items-center gap-3 text-sm font-semibold text-[#FAF5F6] pb-1.5 border-b border-rose-400/50 hover:border-rose-400 hover:text-rose-300 transition-colors cursor-pointer"
              >
                <span>Manage app links in Studio CMS</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            {/* Right Interactive 3-Card Overlapping Glass Stack */}
            <div className="lg:col-span-7">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-5 items-center">
                {pillars.map((pillar, idx) => {
                  const IconComp = pillar.icon;
                  const isActive = activePillarIndex === idx;
                  return (
                    <div
                      key={pillar.title}
                      onMouseEnter={() => setActivePillarIndex(idx)}
                      onClick={() => setActivePillarIndex(idx)}
                      className={`rounded-3xl p-6 sm:p-7 transition-all duration-300 cursor-pointer border backdrop-blur-xl ${
                        isActive
                          ? 'bg-gradient-to-b from-[#330E1A] to-[#1B070E] border-rose-400/50 shadow-2xl shadow-rose-950/80 sm:-translate-y-3 sm:scale-[1.03]'
                          : 'bg-[#19080E]/80 border-rose-200/10 hover:border-rose-300/30 opacity-85'
                      }`}
                    >
                      <div
                        className={`w-11 h-11 rounded-2xl flex items-center justify-center mb-6 border ${
                          isActive
                            ? 'bg-rose-500/20 border-rose-400/40 text-rose-200'
                            : 'bg-white/5 border-white/10 text-rose-300/70'
                        }`}
                      >
                        <IconComp className="w-5 h-5" />
                      </div>
                      <h3 className="text-xl font-semibold text-[#FAF5F6] tracking-tight">
                        {pillar.title}
                      </h3>
                      <p className="mt-3 text-xs sm:text-sm text-[#C4A8B0] leading-relaxed">
                        {pillar.desc}
                      </p>
                    </div>
                  );
                })}
              </div>

              {/* Interactive Pagination Dots (Matching Reference) */}
              <div className="mt-7 flex items-center justify-center gap-2.5">
                {pillars.map((p, idx) => (
                  <button
                    key={p.title}
                    onClick={() => setActivePillarIndex(idx)}
                    aria-label={`Select ${p.title}`}
                    className={`h-2 rounded-full transition-all cursor-pointer ${
                      activePillarIndex === idx
                        ? 'w-7 bg-rose-400'
                        : 'w-2 bg-rose-200/25 hover:bg-rose-200/50'
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ====================================================================
          METRICS BAND (LUMINOUS BURGUNDY SILK CONTRAST STRIP)
      ==================================================================== */}
      <section
        id="metrics"
        className="relative z-10 bg-gradient-to-r from-[#240912] via-[#3A0E1D] to-[#240912] border-b border-rose-300/15 py-14 sm:py-16"
      >
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-4 text-center">
            <div className="lg:border-r lg:border-rose-200/15 px-4">
              <div className="text-3xl sm:text-5xl font-bold tracking-tight text-[#FAF5F6]">
                {totalLiveDownloads > 0
                  ? `${totalLiveDownloads.toLocaleString()}+`
                  : brandConfig.metric1Value}
              </div>
              <div className="mt-2 text-xs sm:text-sm text-rose-200/75 font-medium">
                {brandConfig.metric1Label}
              </div>
            </div>

            <div className="lg:border-r lg:border-rose-200/15 px-4">
              <div className="text-3xl sm:text-5xl font-bold tracking-tight text-[#FAF5F6]">
                {brandConfig.metric2Value}
              </div>
              <div className="mt-2 text-xs sm:text-sm text-rose-200/75 font-medium">
                {brandConfig.metric2Label}
              </div>
            </div>

            <div className="lg:border-r lg:border-rose-200/15 px-4">
              <div className="text-3xl sm:text-5xl font-bold tracking-tight text-[#FAF5F6]">
                {brandConfig.metric3Value}
              </div>
              <div className="mt-2 text-xs sm:text-sm text-rose-200/75 font-medium">
                {brandConfig.metric3Label}
              </div>
            </div>

            <div className="px-4">
              <div className="text-3xl sm:text-5xl font-bold tracking-tight text-[#FAF5F6]">
                {apps.length}
              </div>
              <div className="mt-2 text-xs sm:text-sm text-rose-200/75 font-medium">
                Active Cloud Releases
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ====================================================================
          SECTION 02: INTERACTIVE SMARTPHONE SHOWCASE + APP DOWNLOADER VAULT
      ==================================================================== */}
      <section id="showcase" className="relative z-10 py-20 sm:py-28">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          {/* Top Split Showcase (Inspired by Section 02 Smartphone Mockup in Reference) */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center mb-24">
            {/* Left Copy & Interactive App Switcher */}
            <div className="lg:col-span-6">
              <div className="flex items-center gap-3 text-xs font-mono tracking-widest text-rose-300/80 mb-5">
                <span>02</span>
                <span className="w-8 h-px bg-rose-400/40" />
                <span>LIVE DEVICE PREVIEW</span>
              </div>

              <h2 className="text-3xl sm:text-5xl font-bold tracking-tight leading-[1.1] text-[#FAF5F6]">
                Experiences
                <br />
                that move
              </h2>

              <p className="mt-5 text-sm sm:text-base text-[#C4A8B0] leading-relaxed max-w-md">
                Subtle motion guides attention, brings interfaces to life, and lets your users
                inspect every release before downloading directly from your verified link.
              </p>

              {/* Quick Selector Pills for Smartphone Mockup */}
              <div className="mt-8">
                <div className="text-xs uppercase tracking-wider text-rose-300/70 font-semibold mb-3">
                  Select build to preview on device:
                </div>
                <div className="flex flex-wrap gap-2.5">
                  {apps.slice(0, 4).map((item) => {
                    const active = item.id === activePhoneApp?.id;
                    return (
                      <button
                        key={item.id}
                        onClick={() => setSelectedPhoneAppId(item.id)}
                        className={`px-4 py-2 rounded-full text-xs sm:text-sm font-medium transition-all cursor-pointer border ${
                          active
                            ? 'bg-rose-600 text-white border-rose-400 shadow-lg shadow-rose-950/70'
                            : 'bg-[#18080D] text-rose-200/80 border-rose-200/15 hover:border-rose-400/40'
                        }`}
                      >
                        {item.name}
                      </button>
                    );
                  })}
                </div>
              </div>

              {activePhoneApp && (
                <div className="mt-8 flex flex-wrap items-center gap-4">
                  <button
                    onClick={() => handleDownloadApp(activePhoneApp)}
                    className="inline-flex items-center gap-2.5 px-6 py-3.5 rounded-full bg-gradient-to-r from-rose-600 to-[#9F1239] hover:from-rose-500 hover:to-[#BE123C] text-white font-semibold text-sm shadow-xl shadow-rose-950/80 transition-all active:scale-95 cursor-pointer"
                  >
                    <Download className="w-4 h-4" />
                    <span>
                      Download {activePhoneApp.name} ({activePhoneApp.version})
                    </span>
                  </button>

                  <button
                    onClick={() => setDetailModalApp(activePhoneApp)}
                    className="inline-flex items-center gap-2 text-sm font-semibold text-rose-200 hover:text-white pb-1 border-b border-rose-300/40 transition-colors cursor-pointer"
                  >
                    <span>Release notes</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>

            {/* Right Interactive Tilted Smartphone Frame (Direct Visual Homage to Reference) */}
            <div className="lg:col-span-6 flex justify-center relative">
              {/* Soft Burgundy Halo Behind Phone */}
              <div className="absolute w-72 h-72 sm:w-96 sm:h-96 rounded-full bg-gradient-to-tr from-[#590D22] to-[#BE123C]/40 blur-3xl opacity-70 pointer-events-none" />

              {activePhoneApp && (
                <div className="relative w-[290px] sm:w-[320px] rounded-[44px] p-3 bg-gradient-to-b from-[#3A121F] via-[#1B070D] to-[#0E0407] border border-rose-300/25 shadow-[0_30px_80px_rgba(0,0,0,0.85)] transform -rotate-2 hover:rotate-0 transition-transform duration-500">
                  {/* Inner Screen */}
                  <div className="rounded-[34px] bg-[#12060A] overflow-hidden border border-rose-200/10 p-5">
                    {/* Top Notch & Status */}
                    <div className="flex items-center justify-between mb-5">
                      <span className="text-[11px] font-semibold text-rose-200/70">
                        {activePhoneApp.platform}
                      </span>
                      <div className="w-20 h-4 rounded-full bg-black/90 border border-rose-200/10" />
                      <span className="text-[11px] font-mono text-rose-300">
                        {activePhoneApp.version}
                      </span>
                    </div>

                    {/* App Header inside Phone */}
                    <div className="flex items-center gap-3.5 mb-5">
                      <SafeUrlImage
                        src={activePhoneApp.iconUrl}
                        alt={activePhoneApp.name}
                        fallbackLabel={activePhoneApp.name}
                        className="w-12 h-12 rounded-2xl object-cover shadow-md"
                      />
                      <div className="min-w-0">
                        <div className="text-sm font-bold text-white truncate">
                          {activePhoneApp.name}
                        </div>
                        <div className="text-xs text-rose-200/70 truncate">
                          {activePhoneApp.fileSize} • Verified
                        </div>
                      </div>
                    </div>

                    {/* Telemetry Card inside Phone (Echoing the Reference Phone Chart) */}
                    <div className="rounded-2xl bg-[#1C0A10] border border-rose-300/15 p-4 mb-4">
                      <div className="text-[11px] text-rose-200/70 font-medium">
                        Live Release Metric
                      </div>
                      <div className="text-2xl font-bold text-white tracking-tight mt-0.5">
                        {activePhoneApp.accentStat || `${activePhoneApp.downloads} DL`}
                      </div>
                      <div className="text-[11px] text-emerald-400 font-medium mt-0.5">
                        ↑ {activePhoneApp.accentGrowth || 'Active release'}
                      </div>

                      {/* Interactive Equalizer / Activity Bars */}
                      <div className="mt-5 flex items-end justify-between gap-2 h-24 pt-4">
                        {[38, 52, 68, 92, 60, 78, 86].map((heightPct, idx) => (
                          <div key={idx} className="flex-1 flex flex-col items-center gap-1.5">
                            {idx === 3 && (
                              <span className="px-1.5 py-0.5 rounded bg-rose-600 text-[9px] font-bold text-white shadow">
                                Peak
                              </span>
                            )}
                            <div
                              style={{ height: `${heightPct}%` }}
                              className={`w-full rounded-full transition-all duration-500 ${
                                idx === 3
                                  ? 'bg-gradient-to-t from-rose-700 to-rose-400 shadow-[0_0_12px_rgba(244,63,94,0.6)]'
                                  : 'bg-rose-300/20'
                              }`}
                            />
                            <span className="text-[9px] text-rose-200/50">
                              {['S', 'M', 'T', 'W', 'T', 'F', 'S'][idx]}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Direct Download CTA inside Phone Mockup */}
                    <button
                      onClick={() => handleDownloadApp(activePhoneApp)}
                      className="w-full py-3 rounded-2xl bg-[#FAF5F6] hover:bg-rose-100 text-[#140509] font-bold text-xs flex items-center justify-center gap-2 transition-colors cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Install Now ({activePhoneApp.fileSize})</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* ================================================================
              APP DOWNLOADER REPOSITORY GRID (FIREBASE REAL-TIME CATALOG)
          ================================================================ */}
          <div id="releases" className="pt-8 border-t border-rose-200/10">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
              <div>
                <div className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-widest text-rose-400 mb-2">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Direct Distribution Vault</span>
                </div>
                <h3 className="text-2xl sm:text-4xl font-bold tracking-tight text-[#FAF5F6]">
                  Official Application Releases
                </h3>
              </div>

              {/* Filter & Search Bar */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                <div className="relative">
                  <Search className="w-4 h-4 text-rose-300/50 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Cari aplikasi atau versi..."
                    className="pl-10 pr-4 py-2.5 rounded-full bg-[#16070C] border border-rose-200/15 text-sm text-white placeholder-rose-200/40 focus:outline-none focus:border-rose-400/60 w-full sm:w-60"
                  />
                </div>

                <div className="flex items-center gap-1.5 bg-[#16070C] p-1 rounded-full border border-rose-200/15 overflow-x-auto">
                  {['All', 'Android', 'Desktop', 'iOS / Web'].map((cat) => (
                    <button
                      key={cat}
                      onClick={() => setActiveCategory(cat)}
                      className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                        activeCategory === cat
                          ? 'bg-rose-600 text-white shadow'
                          : 'text-rose-200/70 hover:text-white'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Cards Grid */}
            {filteredApps.length === 0 ? (
              <div className="rounded-3xl bg-[#14070B] border border-rose-200/10 p-12 text-center">
                <p className="text-rose-200/75 text-sm">
                  Tidak ada aplikasi yang cocok dengan filter saat ini.
                </p>
                <button
                  onClick={() => {
                    setActiveCategory('All');
                    setSearchQuery('');
                  }}
                  className="mt-4 px-5 py-2 rounded-full bg-rose-600/20 border border-rose-400/30 text-rose-200 text-xs font-semibold hover:bg-rose-600/30 cursor-pointer"
                >
                  Reset Filter
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredApps.map((item) => (
                  <article
                    key={item.id}
                    className="group rounded-3xl bg-gradient-to-b from-[#1B080F] to-[#110509] border border-rose-200/10 hover:border-rose-400/40 overflow-hidden flex flex-col justify-between transition-all duration-300 hover:-translate-y-1.5 hover:shadow-2xl hover:shadow-rose-950/60"
                  >
                    <div>
                      {/* Banner Preview (Loaded from External Image URL) */}
                      <div className="relative h-44 w-full overflow-hidden bg-[#1E0A11]">
                        <SafeUrlImage
                          src={item.bannerUrl}
                          alt={`${item.name} preview`}
                          fallbackLabel={item.name}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-[#18070D] via-transparent to-black/30" />

                        {/* Platform & Version Badges */}
                        <div className="absolute top-3.5 left-3.5 right-3.5 flex items-center justify-between">
                          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-black/65 backdrop-blur-md border border-white/10 text-[11px] font-semibold text-rose-100">
                            {item.platform === 'Android' && <Smartphone className="w-3 h-3 text-rose-400" />}
                            {item.platform === 'Desktop' && <Monitor className="w-3 h-3 text-rose-400" />}
                            {item.platform !== 'Android' && item.platform !== 'Desktop' && (
                              <Globe className="w-3 h-3 text-rose-400" />
                            )}
                            {item.platform}
                          </span>

                          <span className="px-2.5 py-1 rounded-full bg-rose-600/90 text-white text-[11px] font-mono font-bold shadow">
                            {item.version}
                          </span>
                        </div>
                      </div>

                      {/* Card Body */}
                      <div className="p-6">
                        <div className="flex items-start gap-3.5">
                          <SafeUrlImage
                            src={item.iconUrl}
                            alt={item.name}
                            fallbackLabel={item.name}
                            className="w-12 h-12 rounded-2xl object-cover shrink-0 border border-rose-300/20 shadow-md"
                          />
                          <div className="min-w-0">
                            <h4 className="text-lg font-bold text-[#FAF5F6] truncate group-hover:text-rose-200 transition-colors">
                              {item.name}
                            </h4>
                            <p className="text-xs text-[#C4A8B0] line-clamp-2 mt-1 leading-relaxed">
                              {item.tagline}
                            </p>
                          </div>
                        </div>

                        {/* Metadata Strip */}
                        <div className="mt-5 pt-4 border-t border-rose-200/10 flex items-center justify-between text-xs text-rose-200/70">
                          <span>Size: {item.fileSize}</span>
                          <span className="inline-flex items-center gap-1 font-medium text-rose-200">
                            <Download className="w-3.5 h-3.5 text-rose-400" />
                            {(item.downloads || 0).toLocaleString()} downloads
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Card Footer Actions */}
                    <div className="px-6 pb-6 flex items-center gap-2.5">
                      <button
                        onClick={() => handleDownloadApp(item)}
                        className="flex-1 py-3 px-4 rounded-2xl bg-gradient-to-r from-[#9F1239] to-[#E11D48] hover:from-[#BE123C] hover:to-[#F43F5E] text-white font-semibold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-lg shadow-rose-950/70 transition-all active:scale-95 cursor-pointer"
                      >
                        <Download className="w-4 h-4" />
                        <span>Download</span>
                      </button>

                      <button
                        onClick={() => setDetailModalApp(item)}
                        title="Detail & Changelog"
                        className="p-3 rounded-2xl bg-[#240B14] hover:bg-[#33101C] border border-rose-200/15 text-rose-200 transition-colors cursor-pointer"
                      >
                        <ExternalLink className="w-4 h-4" />
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* ====================================================================
          FOOTER
      ==================================================================== */}
      <footer className="relative z-10 bg-[#080305] border-t border-rose-200/10 py-12">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-rose-700 flex items-center justify-center font-bold text-white text-sm">
              {brandConfig.brandName.slice(0, 2)}
            </div>
            <div>
              <div className="font-bold text-sm text-white">{brandConfig.brandName}</div>
              <div className="text-xs text-rose-200/50">
                Powered by Firebase Firestore • Ready for GitHub & Vercel
              </div>
            </div>
          </div>

          <div className="flex items-center gap-6 text-xs text-rose-200/70">
            <a href="#top" className="hover:text-white inline-flex items-center gap-1">
              <span>Back to top</span>
              <ArrowDown className="w-3.5 h-3.5 rotate-180" />
            </a>
            <button
              onClick={() => setAdminOpen(true)}
              className="hover:text-white underline underline-offset-4 cursor-pointer"
            >
              Studio Admin
            </button>
          </div>
        </div>
      </footer>

      {/* ====================================================================
          MODAL 1: APP DETAIL & CHANGELOG MODAL
      ==================================================================== */}
      {detailModalApp && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <div className="w-full max-w-xl rounded-3xl bg-[#16070C] border border-rose-400/25 overflow-hidden shadow-2xl">
            <div className="relative h-48 bg-[#240B14]">
              <SafeUrlImage
                src={detailModalApp.bannerUrl}
                alt={detailModalApp.name}
                fallbackLabel={detailModalApp.name}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#16070C] via-[#16070C]/40 to-transparent" />
              <button
                onClick={() => setDetailModalApp(null)}
                className="absolute top-4 right-4 p-2 rounded-full bg-black/60 text-white hover:bg-rose-600 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 sm:p-8 -mt-10 relative">
              <div className="flex items-end gap-4">
                <SafeUrlImage
                  src={detailModalApp.iconUrl}
                  alt={detailModalApp.name}
                  fallbackLabel={detailModalApp.name}
                  className="w-16 h-16 rounded-2xl object-cover border-2 border-[#16070C] shadow-xl"
                />
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-xl sm:text-2xl font-bold text-white">
                      {detailModalApp.name}
                    </h3>
                    <span className="px-2.5 py-0.5 rounded-full bg-rose-600 text-xs font-mono font-bold text-white">
                      {detailModalApp.version}
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm text-rose-200/75 mt-0.5">
                    {detailModalApp.tagline}
                  </p>
                </div>
              </div>

              <div className="mt-6 grid grid-cols-3 gap-3 text-center">
                <div className="p-3 rounded-2xl bg-[#210A12] border border-rose-200/10">
                  <div className="text-[11px] text-rose-200/60">Platform</div>
                  <div className="text-sm font-bold text-white mt-0.5">
                    {detailModalApp.platform}
                  </div>
                </div>
                <div className="p-3 rounded-2xl bg-[#210A12] border border-rose-200/10">
                  <div className="text-[11px] text-rose-200/60">Package Size</div>
                  <div className="text-sm font-bold text-white mt-0.5">
                    {detailModalApp.fileSize}
                  </div>
                </div>
                <div className="p-3 rounded-2xl bg-[#210A12] border border-rose-200/10">
                  <div className="text-[11px] text-rose-200/60">Downloads</div>
                  <div className="text-sm font-bold text-white mt-0.5">
                    {(detailModalApp.downloads || 0).toLocaleString()}
                  </div>
                </div>
              </div>

              <div className="mt-6">
                <div className="text-xs font-semibold uppercase tracking-wider text-rose-300/80 mb-2">
                  Release Notes & Changelog
                </div>
                <div className="p-4 rounded-2xl bg-[#100408] border border-rose-200/10 text-xs sm:text-sm text-rose-100/85 leading-relaxed">
                  {detailModalApp.changelog || 'No release notes provided.'}
                </div>
              </div>

              <div className="mt-5 p-3 rounded-xl bg-black/40 border border-rose-200/10 flex items-center justify-between gap-2 text-xs text-rose-200/70">
                <span className="truncate font-mono">{detailModalApp.downloadUrl}</span>
                <button
                  onClick={() => copyToClipboard(detailModalApp.downloadUrl, 'dl-link')}
                  className="shrink-0 p-1.5 rounded-lg hover:bg-white/10 text-rose-200 cursor-pointer"
                  title="Copy Direct URL"
                >
                  {copiedKey === 'dl-link' ? (
                    <Check className="w-4 h-4 text-emerald-400" />
                  ) : (
                    <Copy className="w-4 h-4" />
                  )}
                </button>
              </div>

              <div className="mt-6 flex items-center gap-3">
                <button
                  onClick={() => handleDownloadApp(detailModalApp)}
                  className="flex-1 py-3.5 rounded-full bg-gradient-to-r from-rose-600 to-[#9F1239] hover:from-rose-500 hover:to-[#BE123C] text-white font-semibold text-sm flex items-center justify-center gap-2 shadow-xl cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                  <span>Download Now</span>
                </button>
                <button
                  onClick={() => setDetailModalApp(null)}
                  className="px-6 py-3.5 rounded-full bg-[#240B14] text-rose-100 text-sm font-medium hover:bg-[#310F1B] cursor-pointer"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ====================================================================
          MODAL 2: BRAND SHOWREEL / INTERACTIVE ARCHITECTURE OVERVIEW
      ==================================================================== */}
      {showreelModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md">
          <div className="w-full max-w-lg rounded-3xl bg-[#16070C] border border-rose-400/30 p-6 sm:p-8 shadow-2xl relative">
            <button
              onClick={() => setShowreelModalOpen(false)}
              className="absolute top-5 right-5 p-2 rounded-full bg-white/5 hover:bg-rose-600 text-white transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-rose-500/15 border border-rose-400/30 text-rose-200 text-xs font-semibold mb-4">
              <ShieldCheck className="w-3.5 h-3.5 text-rose-400" />
              <span>{brandConfig.brandName} Ecosystem</span>
            </div>

            <h3 className="text-2xl font-bold text-white tracking-tight">
              Zero-Storage Link Architecture
            </h3>
            <p className="mt-3 text-sm text-[#C4A8B0] leading-relaxed">
              Seluruh aset ikon, screenshot banner, dan file installer (.apk, .exe, .dmg, .zip)
              disimpan menggunakan <strong className="text-rose-200">tautan URL eksternal</strong>{' '}
              (GitHub Releases, CDN, atau Cloud Link) di dalam{' '}
              <strong className="text-rose-200">Firebase Firestore</strong>—membuat hosting di
              Vercel tetap ultra-cepat dan bebas biaya storage besar.
            </p>

            <div className="mt-6 flex flex-wrap gap-3">
              <a
                href="#releases"
                onClick={() => setShowreelModalOpen(false)}
                className="flex-1 py-3 px-5 rounded-full bg-[#FAF5F6] text-[#140509] font-semibold text-sm text-center hover:bg-rose-100 transition-colors"
              >
                Lihat Daftar Aplikasi
              </a>
              <button
                onClick={() => {
                  setShowreelModalOpen(false);
                  setAdminOpen(true);
                }}
                className="py-3 px-5 rounded-full bg-rose-600 text-white font-semibold text-sm hover:bg-rose-500 transition-colors cursor-pointer"
              >
                Buka Studio CMS
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ====================================================================
          MODAL 3: STUDIO ADMIN CMS & VERCEL/GITHUB DEPLOYMENT BLUEPRINT
      ==================================================================== */}
      {adminOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/85 backdrop-blur-md">
          <div className="w-full max-w-4xl max-h-[92vh] rounded-3xl bg-[#13060A] border border-rose-400/25 shadow-2xl flex flex-col overflow-hidden">
            {/* CMS Header */}
            <div className="px-6 py-4 bg-[#1C080F] border-b border-rose-200/10 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <Sliders className="w-5 h-5 text-rose-400" />
                <span className="font-bold text-base sm:text-lg text-white">
                  {brandConfig.brandName} — Studio CMS & Cloud Config
                </span>
              </div>
              <button
                onClick={() => setAdminOpen(false)}
                className="p-2 rounded-full bg-white/5 hover:bg-rose-600 text-white transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Lock Screen or Unlocked Tabs */}
            {!adminUnlocked ? (
              <div className="p-8 sm:p-12 flex flex-col items-center justify-center text-center overflow-y-auto">
                <div className="w-14 h-14 rounded-2xl bg-rose-600/20 border border-rose-400/30 flex items-center justify-center text-rose-300 mb-4">
                  <Lock className="w-6 h-6" />
                </div>
                <h4 className="text-xl font-bold text-white">Akses Studio Admin</h4>
                <p className="text-xs sm:text-sm text-[#C4A8B0] max-w-sm mt-2">
                  Masukkan PIN admin untuk mengelola daftar aplikasi (URL gambar & link download),
                  identitas brand, atau melihat panduan deploy Vercel & GitHub.
                </p>

                <form onSubmit={handleUnlockAdmin} className="mt-6 w-full max-w-xs space-y-3">
                  <input
                    type="password"
                    value={pinInput}
                    onChange={(e) => setPinInput(e.target.value)}
                    placeholder="Masukkan PIN (Demo: 2026)"
                    className="w-full px-4 py-3 rounded-2xl bg-[#0B0306] border border-rose-300/25 text-center text-white tracking-widest focus:outline-none focus:border-rose-400"
                  />
                  <button
                    type="submit"
                    className="w-full py-3 rounded-2xl bg-gradient-to-r from-rose-600 to-[#9F1239] text-white font-semibold text-sm hover:from-rose-500 hover:to-[#BE123C] transition-all cursor-pointer"
                  >
                    Buka Panel Admin
                  </button>
                </form>

                <button
                  type="button"
                  onClick={() => {
                    setAdminUnlocked(true);
                    setAdminTab('deploy');
                  }}
                  className="mt-5 text-xs text-rose-300 hover:text-white underline underline-offset-4 cursor-pointer"
                >
                  Langsung lihat panduan GitHub + Vercel + Firebase →
                </button>
              </div>
            ) : (
              <>
                {/* Navigation Tabs */}
                <div className="px-6 pt-3 bg-[#18070D] border-b border-rose-200/10 flex items-center gap-2 overflow-x-auto">
                  <button
                    onClick={() => setAdminTab('apps')}
                    className={`px-4 py-2.5 text-xs sm:text-sm font-semibold border-b-2 transition-colors whitespace-nowrap cursor-pointer ${
                      adminTab === 'apps'
                        ? 'border-rose-500 text-white'
                        : 'border-transparent text-rose-200/60 hover:text-white'
                    }`}
                  >
                    Kelola Aplikasi ({apps.length})
                  </button>
                  <button
                    onClick={() => setAdminTab('brand')}
                    className={`px-4 py-2.5 text-xs sm:text-sm font-semibold border-b-2 transition-colors whitespace-nowrap cursor-pointer ${
                      adminTab === 'brand'
                        ? 'border-rose-500 text-white'
                        : 'border-transparent text-rose-200/60 hover:text-white'
                    }`}
                  >
                    Identitas Brand
                  </button>
                  <button
                    onClick={() => setAdminTab('deploy')}
                    className={`px-4 py-2.5 text-xs sm:text-sm font-semibold border-b-2 transition-colors whitespace-nowrap cursor-pointer ${
                      adminTab === 'deploy'
                        ? 'border-rose-500 text-white'
                        : 'border-transparent text-rose-200/60 hover:text-white'
                    }`}
                  >
                    Deploy GitHub & Vercel
                  </button>
                </div>

                {/* Tab Body */}
                <div className="p-6 overflow-y-auto flex-1 space-y-8">
                  {/* TAB 1: MANAGE APPS (URL-BASED IMAGES & DOWNLOAD LINKS) */}
                  {adminTab === 'apps' && (
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                      {/* Left Form */}
                      <form onSubmit={handleSaveApp} className="lg:col-span-7 space-y-4">
                        <div className="flex items-center justify-between">
                          <h4 className="text-base font-bold text-white">
                            {editingApp ? `Edit: ${editingApp.name}` : 'Tambah Rilis Aplikasi Baru'}
                          </h4>
                          {editingApp && (
                            <button
                              type="button"
                              onClick={openCreateForm}
                              className="text-xs text-rose-300 hover:text-white underline cursor-pointer"
                            >
                              + Buat Baru
                            </button>
                          )}
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                          <div>
                            <label className="block text-xs text-rose-200/80 mb-1">
                              Nama Aplikasi *
                            </label>
                            <input
                              type="text"
                              required
                              value={formState.name}
                              onChange={(e) =>
                                setFormState({ ...formState, name: e.target.value })
                              }
                              placeholder="Contoh: Crimson Note Pro"
                              className="w-full px-3.5 py-2.5 rounded-xl bg-[#0B0306] border border-rose-200/15 text-sm text-white focus:outline-none focus:border-rose-400"
                            />
                          </div>

                          <div>
                            <label className="block text-xs text-rose-200/80 mb-1">
                              Versi & Ukuran File
                            </label>
                            <div className="grid grid-cols-2 gap-2">
                              <input
                                type="text"
                                value={formState.version}
                                onChange={(e) =>
                                  setFormState({ ...formState, version: e.target.value })
                                }
                                placeholder="v1.0.0"
                                className="w-full px-3 py-2.5 rounded-xl bg-[#0B0306] border border-rose-200/15 text-sm text-white focus:outline-none focus:border-rose-400"
                              />
                              <input
                                type="text"
                                value={formState.fileSize}
                                onChange={(e) =>
                                  setFormState({ ...formState, fileSize: e.target.value })
                                }
                                placeholder="32 MB"
                                className="w-full px-3 py-2.5 rounded-xl bg-[#0B0306] border border-rose-200/15 text-sm text-white focus:outline-none focus:border-rose-400"
                              />
                            </div>
                          </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                          <div>
                            <label className="block text-xs text-rose-200/80 mb-1">Platform</label>
                            <select
                              value={formState.platform}
                              onChange={(e) =>
                                setFormState({ ...formState, platform: e.target.value })
                              }
                              className="w-full px-3.5 py-2.5 rounded-xl bg-[#0B0306] border border-rose-200/15 text-sm text-white focus:outline-none focus:border-rose-400"
                            >
                              <option value="Android">Android (.APK)</option>
                              <option value="Desktop">Desktop (Windows / macOS)</option>
                              <option value="iOS / Web">iOS / Web PWA</option>
                            </select>
                          </div>

                          <div>
                            <label className="block text-xs text-rose-200/80 mb-1">
                              Tagline Singkat
                            </label>
                            <input
                              type="text"
                              value={formState.tagline}
                              onChange={(e) =>
                                setFormState({ ...formState, tagline: e.target.value })
                              }
                              placeholder="Deskripsi singkat aplikasi..."
                              className="w-full px-3.5 py-2.5 rounded-xl bg-[#0B0306] border border-rose-200/15 text-sm text-white focus:outline-none focus:border-rose-400"
                            />
                          </div>
                        </div>

                        {/* External Image URLs (No File Upload!) */}
                        <div className="p-4 rounded-2xl bg-[#1C080F] border border-rose-400/20 space-y-3">
                          <div className="flex items-center gap-2 text-xs font-semibold text-rose-200">
                            <ImageIcon className="w-4 h-4 text-rose-400" />
                            <span>Sistem Tautan Gambar Eksternal (Tempel URL Langsung)</span>
                          </div>

                          <div>
                            <label className="block text-[11px] text-rose-200/70 mb-1">
                              URL Gambar Icon Aplikasi (https://...)
                            </label>
                            <input
                              type="url"
                              value={formState.iconUrl}
                              onChange={(e) =>
                                setFormState({ ...formState, iconUrl: e.target.value })
                              }
                              placeholder="https://raw.githubusercontent.com/.../icon.png"
                              className="w-full px-3.5 py-2 rounded-xl bg-[#0B0306] border border-rose-200/15 text-xs text-white focus:outline-none focus:border-rose-400"
                            />
                          </div>

                          <div>
                            <label className="block text-[11px] text-rose-200/70 mb-1">
                              URL Gambar Banner / Screenshot Preview (https://...)
                            </label>
                            <input
                              type="url"
                              value={formState.bannerUrl}
                              onChange={(e) =>
                                setFormState({ ...formState, bannerUrl: e.target.value })
                              }
                              placeholder="https://images.unsplash.com/... atau GitHub raw URL"
                              className="w-full px-3.5 py-2 rounded-xl bg-[#0B0306] border border-rose-200/15 text-xs text-white focus:outline-none focus:border-rose-400"
                            />
                          </div>

                          {/* Live URL Preview Box */}
                          {(formState.iconUrl || formState.bannerUrl) && (
                            <div className="pt-2 flex items-center gap-3">
                              <SafeUrlImage
                                src={formState.iconUrl}
                                alt="Icon preview"
                                fallbackLabel={formState.name || 'IC'}
                                className="w-11 h-11 rounded-xl object-cover border border-rose-300/20"
                              />
                              <SafeUrlImage
                                src={formState.bannerUrl}
                                alt="Banner preview"
                                fallbackLabel="BANNER"
                                className="h-11 flex-1 rounded-xl object-cover border border-rose-300/20"
                              />
                            </div>
                          )}
                        </div>

                        {/* Direct Download Link */}
                        <div>
                          <label className="block text-xs text-rose-200/80 mb-1">
                            Link Download File Aplikasi (GitHub Releases / Drive / CDN) *
                          </label>
                          <div className="relative">
                            <Link2 className="w-4 h-4 text-rose-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                            <input
                              type="url"
                              required
                              value={formState.downloadUrl}
                              onChange={(e) =>
                                setFormState({ ...formState, downloadUrl: e.target.value })
                              }
                              placeholder="https://github.com/user/repo/releases/download/v1.0/app.apk"
                              className="w-full pl-10 pr-3.5 py-2.5 rounded-xl bg-[#0B0306] border border-rose-200/15 text-xs text-white focus:outline-none focus:border-rose-400"
                            />
                          </div>
                        </div>

                        <div>
                          <label className="block text-xs text-rose-200/80 mb-1">
                            Catatan Rilis (Changelog)
                          </label>
                          <textarea
                            rows={2}
                            value={formState.changelog}
                            onChange={(e) =>
                              setFormState({ ...formState, changelog: e.target.value })
                            }
                            placeholder="Fitur baru, perbaikan bug, dan peningkatan performa..."
                            className="w-full px-3.5 py-2 rounded-xl bg-[#0B0306] border border-rose-200/15 text-xs text-white focus:outline-none focus:border-rose-400"
                          />
                        </div>

                        <button
                          type="submit"
                          className="w-full py-3 rounded-2xl bg-gradient-to-r from-rose-600 to-[#9F1239] hover:from-rose-500 hover:to-[#BE123C] text-white font-semibold text-sm flex items-center justify-center gap-2 shadow-lg cursor-pointer"
                        >
                          <Plus className="w-4 h-4" />
                          <span>
                            {editingApp ? 'Simpan Perubahan ke Firebase' : 'Publikasikan ke Firebase'}
                          </span>
                        </button>
                      </form>

                      {/* Right List of Existing Apps */}
                      <div className="lg:col-span-5 space-y-3">
                        <h4 className="text-base font-bold text-white">
                          Daftar Rilis di Database
                        </h4>
                        <div className="space-y-2.5 max-h-[440px] overflow-y-auto pr-1">
                          {apps.map((item) => (
                            <div
                              key={item.id}
                              className="p-3.5 rounded-2xl bg-[#1B080F] border border-rose-200/10 flex items-center justify-between gap-3"
                            >
                              <div className="flex items-center gap-3 min-w-0">
                                <SafeUrlImage
                                  src={item.iconUrl}
                                  alt={item.name}
                                  fallbackLabel={item.name}
                                  className="w-10 h-10 rounded-xl object-cover shrink-0"
                                />
                                <div className="min-w-0">
                                  <div className="text-sm font-bold text-white truncate">
                                    {item.name}
                                  </div>
                                  <div className="text-[11px] text-rose-200/65">
                                    {item.version} • {item.platform} •{' '}
                                    {(item.downloads || 0).toLocaleString()} DL
                                  </div>
                                </div>
                              </div>

                              <div className="flex items-center gap-1.5 shrink-0">
                                <button
                                  type="button"
                                  onClick={() => openEditForm(item)}
                                  className="p-2 rounded-xl bg-white/5 hover:bg-rose-600/30 text-rose-200 cursor-pointer"
                                  title="Edit"
                                >
                                  <Edit3 className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteId(item.id)}
                                  className="p-2 rounded-xl bg-white/5 hover:bg-red-600/40 text-red-300 cursor-pointer"
                                  title="Hapus"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* TAB 2: BRAND IDENTITY SETTINGS */}
                  {adminTab === 'brand' && (
                    <form onSubmit={handleSaveBrandSettings} className="max-w-2xl space-y-4">
                      <h4 className="text-base font-bold text-white">
                        Kustomisasi Brand & Hero Section (Tersimpan di Firebase)
                      </h4>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs text-rose-200/80 mb-1">Nama Brand</label>
                          <input
                            type="text"
                            value={brandConfig.brandName}
                            onChange={(e) =>
                              setBrandConfig({ ...brandConfig, brandName: e.target.value })
                            }
                            className="w-full px-3.5 py-2.5 rounded-xl bg-[#0B0306] border border-rose-200/15 text-sm text-white"
                          />
                        </div>
                        <div>
                          <label className="block text-xs text-rose-200/80 mb-1">Badge Atas</label>
                          <input
                            type="text"
                            value={brandConfig.badgeText}
                            onChange={(e) =>
                              setBrandConfig({ ...brandConfig, badgeText: e.target.value })
                            }
                            className="w-full px-3.5 py-2.5 rounded-xl bg-[#0B0306] border border-rose-200/15 text-sm text-white"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs text-rose-200/80 mb-1">
                            Headline Baris 1
                          </label>
                          <input
                            type="text"
                            value={brandConfig.heroTitleLine1}
                            onChange={(e) =>
                              setBrandConfig({ ...brandConfig, heroTitleLine1: e.target.value })
                            }
                            className="w-full px-3.5 py-2.5 rounded-xl bg-[#0B0306] border border-rose-200/15 text-sm text-white"
                          />
                        </div>
                        <div>
                          <label className="block text-xs text-rose-200/80 mb-1">
                            Headline Baris 2
                          </label>
                          <input
                            type="text"
                            value={brandConfig.heroTitleLine2}
                            onChange={(e) =>
                              setBrandConfig({ ...brandConfig, heroTitleLine2: e.target.value })
                            }
                            className="w-full px-3.5 py-2.5 rounded-xl bg-[#0B0306] border border-rose-200/15 text-sm text-white"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs text-rose-200/80 mb-1">
                          Subheadline Brand
                        </label>
                        <textarea
                          rows={2}
                          value={brandConfig.heroSubtitle}
                          onChange={(e) =>
                            setBrandConfig({ ...brandConfig, heroSubtitle: e.target.value })
                          }
                          className="w-full px-3.5 py-2.5 rounded-xl bg-[#0B0306] border border-rose-200/15 text-sm text-white"
                        />
                      </div>

                      <button
                        type="submit"
                        className="px-6 py-3 rounded-2xl bg-gradient-to-r from-rose-600 to-[#9F1239] text-white font-semibold text-sm cursor-pointer"
                      >
                        Simpan Pengaturan Brand
                      </button>
                    </form>
                  )}

                  {/* TAB 3: GITHUB + VERCEL + FIREBASE DEPLOYMENT BLUEPRINT */}
                  {adminTab === 'deploy' && (
                    <div className="space-y-5 text-sm text-[#D6C2C7]">
                      <div className="flex items-center gap-2.5 text-white font-bold text-base">
                        <Cloud className="w-5 h-5 text-rose-400" />
                        <span>Panduan Hosting Vercel + GitHub + Firebase</span>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div className="p-4 rounded-2xl bg-[#1B080F] border border-rose-200/10">
                          <div className="text-xs font-mono text-rose-400 font-bold">LANGKAH 1</div>
                          <div className="font-bold text-white mt-1">Setup Firebase Console</div>
                          <p className="text-xs mt-2 leading-relaxed">
                            Buat project di Firebase Console, aktifkan{' '}
                            <strong>Authentication (Anonymous)</strong> dan{' '}
                            <strong>Cloud Firestore</strong>. Salin objek{' '}
                            <code>firebaseConfig</code> Anda.
                          </p>
                        </div>

                        <div className="p-4 rounded-2xl bg-[#1B080F] border border-rose-200/10">
                          <div className="text-xs font-mono text-rose-400 font-bold">LANGKAH 2</div>
                          <div className="font-bold text-white mt-1">Push ke GitHub</div>
                          <p className="text-xs mt-2 leading-relaxed">
                            Inisialisasi project Vite React (<code>npm create vite@latest</code>),
                            instal <code>firebase</code> dan <code>lucide-react</code>, lalu push
                            kode ini ke repository GitHub Anda.
                          </p>
                        </div>

                        <div className="p-4 rounded-2xl bg-[#1B080F] border border-rose-200/10">
                          <div className="text-xs font-mono text-rose-400 font-bold">LANGKAH 3</div>
                          <div className="font-bold text-white mt-1">Import ke Vercel</div>
                          <p className="text-xs mt-2 leading-relaxed">
                            Hubungkan repo GitHub Anda di Vercel, tambahkan Environment Variable{' '}
                            <code>VITE_FIREBASE_CONFIG</code>, lalu klik <strong>Deploy</strong>.
                          </p>
                        </div>
                      </div>

                      <div className="p-4 rounded-2xl bg-[#0B0306] border border-rose-200/15">
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-xs font-mono text-rose-300 flex items-center gap-1.5">
                            <Terminal className="w-3.5 h-3.5" />
                            <span>Firestore Security Rules (Production Ready)</span>
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              copyToClipboard(
                                `rules_version = '2';\nservice cloud.firestore {\n  match /databases/{database}/documents {\n    match /artifacts/{appId}/public/data/{document=**} {\n      allow read: if true;\n      allow write: if request.auth != null;\n    }\n  }\n}`,
                                'rules'
                              )
                            }
                            className="text-xs text-rose-300 hover:text-white inline-flex items-center gap-1 cursor-pointer"
                          >
                            {copiedKey === 'rules' ? (
                              <Check className="w-3.5 h-3.5 text-emerald-400" />
                            ) : (
                              <Copy className="w-3.5 h-3.5" />
                            )}
                            <span>Salin Rules</span>
                          </button>
                        </div>
                        <pre className="text-[11px] font-mono text-rose-100/80 overflow-x-auto leading-relaxed">
{`rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /artifacts/{appId}/public/data/{document=**} {
      allow read: if true;
      allow write: if request.auth != null;
    }
  }
}`}
                        </pre>
                      </div>
                    </div>
                  )}
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* ====================================================================
          CUSTOM CONFIRMATION DIALOG (REPLACES window.confirm)
      ==================================================================== */}
      {confirmDeleteId && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="w-full max-w-sm rounded-3xl bg-[#1A070D] border border-rose-400/30 p-6 text-center shadow-2xl">
            <h4 className="text-lg font-bold text-white">Hapus Rilis Aplikasi?</h4>
            <p className="text-xs text-rose-200/75 mt-2">
              Data rilis ini akan dihapus secara permanen dari Firebase Firestore.
            </p>
            <div className="mt-6 flex items-center gap-3">
              <button
                onClick={() => setConfirmDeleteId(null)}
                className="flex-1 py-2.5 rounded-full bg-white/10 text-white text-xs font-semibold hover:bg-white/15 cursor-pointer"
              >
                Batal
              </button>
              <button
                onClick={handleConfirmDelete}
                className="flex-1 py-2.5 rounded-full bg-red-600 text-white text-xs font-semibold hover:bg-red-500 cursor-pointer"
              >
                Ya, Hapus
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ====================================================================
          FLOATING TOAST NOTIFICATION (REPLACES window.alert)
      ==================================================================== */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-[70] max-w-sm px-4 py-3 rounded-2xl bg-[#220911] border border-rose-400/40 shadow-2xl flex items-center gap-3 text-xs sm:text-sm text-white">
          {toast.type === 'error' ? (
            <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
          ) : (
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          )}
          <span>{toast.message}</span>
        </div>
      )}
    </div>
  );
}