import { useState, useEffect } from "react";
import { 
  db, 
  collection, 
  doc, 
  onSnapshot, 
  getDocs 
} from "./firebase";
import { MenuItem, Category, Material, RhetoricFigure, Quiz, AppSettings } from "./types";
import { seedDatabaseIfNeeded } from "./dbSeed";
import LucideIcon from "./components/LucideIcon";
import MaterialList from "./components/MaterialList";
import MaterialDetail from "./components/MaterialDetail";
import RhetoricFigures from "./components/RhetoricFigures";
import QuizEvaluations from "./components/QuizEvaluations";
import AdminPanel from "./components/AdminPanel";
import SpeechPractice from "./components/SpeechPractice";
import { motion, AnimatePresence } from "motion/react";

export default function App() {
  // App settings & core data states
  const [settings, setSettings] = useState<AppSettings | null>(null);
  const [menus, setMenus] = useState<MenuItem[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [materials, setMaterials] = useState<Material[]>([]);
  const [figures, setFigures] = useState<RhetoricFigure[]>([]);
  const [quizzes, setQuizzes] = useState<Quiz[]>([]);

  // Navigation states
  const [currentMenu, setCurrentMenu] = useState<string>("materi");
  const [selectedMaterial, setSelectedMaterial] = useState<Material | null>(null);
  const [selectedPracticeMaterialId, setSelectedPracticeMaterialId] = useState<string>("");

  // Admin access state
  const [isAdmin, setIsAdmin] = useState(false);

  // App initialization/loading states
  const [loading, setLoading] = useState(true);
  const [isSeeding, setIsSeeding] = useState(false);
  const [seedMessage, setSeedMessage] = useState("");

  // Load and subscribe to database
  const fetchData = () => {
    setLoading(true);

    // Subscribe to settings
    const settingsUnsub = onSnapshot(doc(db, "app_settings", "general"), (docSnap) => {
      if (docSnap.exists()) {
        setSettings(docSnap.data() as AppSettings);
      }
    });

    // Subscribe to menus
    const menusUnsub = onSnapshot(collection(db, "menus"), (snap) => {
      const items: MenuItem[] = [];
      snap.forEach((d) => items.push({ id: d.id, ...d.data() } as MenuItem));
      setMenus(items.sort((a, b) => a.order - b.order));
    });

    // Subscribe to categories
    const categoriesUnsub = onSnapshot(collection(db, "categories"), (snap) => {
      const items: Category[] = [];
      snap.forEach((d) => items.push({ id: d.id, ...d.data() } as Category));
      setCategories(items.sort((a, b) => a.order - b.order));
    });

    // Subscribe to learning_materials
    const materialsUnsub = onSnapshot(collection(db, "learning_materials"), (snap) => {
      const items: Material[] = [];
      snap.forEach((d) => items.push({ id: d.id, ...d.data() } as Material));
      setMaterials(items.sort((a, b) => a.order - b.order));
    });

    // Subscribe to rhetoric_figures
    const figuresUnsub = onSnapshot(collection(db, "rhetoric_figures"), (snap) => {
      const items: RhetoricFigure[] = [];
      snap.forEach((d) => items.push({ id: d.id, ...d.data() } as RhetoricFigure));
      setFigures(items.sort((a, b) => a.order - b.order));
    });

    // Subscribe to quizzes
    const quizzesUnsub = onSnapshot(collection(db, "quizzes"), (snap) => {
      const items: Quiz[] = [];
      snap.forEach((d) => items.push({ id: d.id, ...d.data() } as Quiz));
      setQuizzes(items.sort((a, b) => a.order - b.order));
    });

    // Check if seeding is required (if DB is empty)
    getDocs(collection(db, "menus")).then((snap) => {
      if (snap.size === 0) {
        // Trigger seeding
        setIsSeeding(true);
        seedDatabaseIfNeeded((msg) => setSeedMessage(msg)).then(() => {
          setIsSeeding(false);
          setLoading(false);
        });
      } else {
        setLoading(false);
      }
    });

    return () => {
      settingsUnsub();
      menusUnsub();
      categoriesUnsub();
      materialsUnsub();
      figuresUnsub();
      quizzesUnsub();
    };
  };

  useEffect(() => {
    const unsubAll = fetchData();
    return () => unsubAll();
  }, []);

  // Sync selected practice material
  useEffect(() => {
    if (materials.length > 0 && !selectedPracticeMaterialId) {
      const activeMat = materials.find(m => m.active);
      if (activeMat) setSelectedPracticeMaterialId(activeMat.id);
    }
  }, [materials, selectedPracticeMaterialId]);

  const activeMenus = menus.filter((m) => m.active);

  // Helper to resolve category names
  const getCategoryName = (catId: string) => {
    const cat = categories.find((c) => c.id === catId);
    return cat ? cat.name : "Umum";
  };

  if (isSeeding) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
        <div className="bg-white border border-slate-100 rounded-3xl p-6 md:p-10 max-w-md w-full shadow-lg text-center space-y-6">
          <div className="animate-spin p-3 bg-indigo-50 text-indigo-600 rounded-full w-12 h-12 mx-auto flex items-center justify-center">
            <LucideIcon name="RefreshCw" size={24} />
          </div>
          <div className="space-y-2">
            <h2 className="font-extrabold text-xl text-slate-800 font-sans tracking-tight">Inisialisasi Mahir Retorika</h2>
            <p className="text-sm text-slate-500">Mempersiapkan materi belajar, tokoh, kuis, dan simulasi public speaking...</p>
          </div>
          <div className="p-4 bg-slate-50 border border-slate-100/50 rounded-2xl">
            <p className="text-xs font-mono text-indigo-700 leading-relaxed text-center">{seedMessage}</p>
          </div>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="space-y-4 text-center">
          <div className="animate-pulse bg-indigo-600 w-12 h-12 rounded-2xl mx-auto flex items-center justify-center text-white">
            <LucideIcon name="Mic" size={24} />
          </div>
          <p className="text-xs font-mono text-slate-400">Loading Cloud Firestore...</p>
        </div>
      </div>
    );
  }

  const appTitle = settings?.title || "MAHIR RETORIKA";
  const appSubtitle = settings?.subtitle || "Media Pembelajaran Komunikasi Efektif & Public Speaking";
  const appSchool = settings?.school || "SMP IT UBK Cirebon";
  const appAuthor = settings?.author || "Jundi Abdul Syahid, S.Pd.";
  const welcomeText = settings?.welcomeMessage || "Selamat datang di Mahir Retorika!";

  return (
    <div className="min-h-screen bg-md-surface text-[#1c1b1f] font-sans antialiased pb-20 selection:bg-md-primary-container selection:text-md-on-primary-container">
      
      {/* 1. Header Banner */}
      <header className="bg-md-surface-variant border-b border-md-outline-variant py-4 px-4 md:px-8 sticky top-0 z-40 shadow-sm backdrop-blur-md bg-md-surface-variant/95">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 bg-md-primary rounded-xl flex items-center justify-center text-white font-bold shadow-md">
              <LucideIcon name="Mic" size={20} />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-lg md:text-xl font-bold font-sans text-[#1c1b1f] tracking-tight uppercase">
                  {appTitle}
                </h1>
                <span className="text-[9px] font-bold font-mono px-2 py-0.5 bg-md-primary-container border border-md-outline-variant text-md-on-primary-container rounded-full">
                  PWA EDUKASI
                </span>
              </div>
              <p className="text-[10px] text-[#49454f] font-medium leading-none uppercase tracking-wider">{appSchool}</p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2 items-center">
            {/* Navigasi menu utama */}
            {activeMenus.map((m) => (
              <button
                key={m.id}
                onClick={() => {
                  setCurrentMenu(m.id);
                  setSelectedMaterial(null);
                }}
                className={`flex items-center gap-2 px-4 py-2 rounded-full text-xs font-bold transition-all cursor-pointer ${
                  currentMenu === m.id && !isAdmin
                    ? "bg-md-secondary-container text-md-on-secondary-container shadow-sm border border-md-outline/30"
                    : "bg-md-surface-variant hover:bg-md-secondary-container/40 text-[#49454f]"
                }`}
              >
                <LucideIcon name={m.icon} size={13} />
                {m.name}
              </button>
            ))}

            {/* Tombol Panel Admin */}
            <button
              onClick={() => {
                setIsAdmin(true);
              }}
              className={`flex items-center gap-2 px-4 py-2 rounded-full text-xs font-bold transition-all border cursor-pointer ${
                isAdmin
                  ? "bg-md-dark-purple text-white border-md-dark-purple shadow-sm"
                  : "bg-md-surface text-[#49454f] border-md-outline hover:bg-md-surface-variant hover:text-[#1c1b1f]"
              }`}
            >
              <LucideIcon name="Settings" size={13} />
              Admin Panel
            </button>
          </div>
        </div>
      </header>

      {/* 2. Welcome Intro Section (Saves in App settings) */}
      {!isAdmin && !selectedMaterial && (
        <section className="bg-md-primary text-white py-10 px-4 md:px-8 relative overflow-hidden">
          {/* Graphic shapes */}
          <div className="absolute top-1/2 left-1/4 -translate-y-1/2 w-64 h-64 bg-md-primary-container rounded-full blur-3xl opacity-20" />
          <div className="absolute -bottom-10 right-10 w-64 h-64 bg-md-dark-purple rounded-full blur-3xl opacity-35" />

          <div className="max-w-7xl mx-auto relative z-10 flex flex-col md:flex-row items-center justify-between gap-8">
            <div className="space-y-3 max-w-3xl">
              <span className="text-[10px] font-bold tracking-wider font-mono bg-white/20 px-3 py-1 rounded-full text-white uppercase">
                PENGUMUMAN TERBARU
              </span>
              <h2 className="text-2xl md:text-3xl font-bold tracking-tight leading-tight">
                Retorika Bukan Sekadar Kata,<br className="hidden md:block"/>Tapi Seni Menggerakkan Jiwa.
              </h2>
              <p className="text-xs text-md-primary-container/90 leading-relaxed max-w-2xl">
                {welcomeText}
              </p>
            </div>
            
            <div className="bg-md-dark-purple/70 backdrop-blur-md border border-white/10 p-4 rounded-2xl w-full md:w-80 space-y-1 text-center md:text-left shadow-md">
              <span className="text-[9px] font-mono tracking-wider font-bold text-md-primary-container uppercase">PENGAMPU MATERI</span>
              <p className="text-xs font-bold text-white">{appAuthor}</p>
              <p className="text-[11px] text-md-primary-container/80 leading-relaxed italic">{appSubtitle}</p>
            </div>
          </div>
        </section>
      )}

      {/* 3. Main Stage Content */}
      <main className="max-w-7xl mx-auto px-4 md:px-8 py-10 relative z-10">
        <AnimatePresence mode="wait">
          {isAdmin ? (
            <motion.div
              key="admin-panel-key"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
            >
              <AdminPanel
                settings={settings!}
                onRefreshData={() => fetchData()}
                isAdmin={isAdmin}
                onToggleAdmin={(val) => setIsAdmin(val)}
              />
            </motion.div>
          ) : selectedMaterial ? (
            <motion.div
              key="material-detail-key"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
            >
              <MaterialDetail
                material={selectedMaterial}
                categoryName={getCategoryName(selectedMaterial.categoryId)}
                onBack={() => setSelectedMaterial(null)}
              />
            </motion.div>
          ) : (
            <motion.div
              key={currentMenu}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
            >
              {currentMenu === "materi" && (
                <MaterialList
                  categories={categories}
                  materials={materials}
                  onSelectMaterial={(mat) => setSelectedMaterial(mat)}
                />
              )}

              {currentMenu === "latihan" && (
                <div className="space-y-8 max-w-4xl mx-auto">
                  <div>
                    <h2 className="text-xl md:text-2xl font-extrabold text-slate-800 font-sans tracking-tight">
                      Latihan & Simulasi Publik
                    </h2>
                    <p className="text-sm text-slate-500">
                      Pilih modul materi, lalu latih naskah pidato Anda dan evaluasi menggunakan AI Coach.
                    </p>
                  </div>

                  {materials.filter(m => m.active).length > 0 ? (
                    <div className="space-y-6">
                      <div className="bg-white border border-slate-100 rounded-3xl p-5 md:p-6 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                        <div className="space-y-1">
                          <label className="text-xs font-bold text-slate-400 uppercase font-mono">Pilih Modul Pembelajaran</label>
                          <select
                            id="practice-material-select"
                            className="w-full md:w-96 rounded-2xl border border-slate-200 p-3.5 text-sm focus:border-indigo-500"
                            value={selectedPracticeMaterialId}
                            onChange={(e) => setSelectedPracticeMaterialId(e.target.value)}
                          >
                            {materials.filter(m => m.active).map(m => (
                              <option key={m.id} value={m.id}>{m.title} (Kelas {m.level})</option>
                            ))}
                          </select>
                        </div>
                        <span className="text-xs text-indigo-600 bg-indigo-50 border border-indigo-100 font-semibold px-4 py-2 rounded-2xl flex items-center gap-1.5 h-fit">
                          <LucideIcon name="Sparkles" size={12} />
                          Guru AI Terhubung
                        </span>
                      </div>

                      {materials.find(m => m.id === selectedPracticeMaterialId) && (
                        <SpeechPractice
                          material={materials.find(m => m.id === selectedPracticeMaterialId)!}
                        />
                      )}
                    </div>
                  ) : (
                    <div className="bg-white border border-slate-100 rounded-3xl p-12 text-center">
                      <p className="text-sm text-slate-500 font-medium">Belum ada materi aktif yang tersedia untuk latihan.</p>
                    </div>
                  )}
                </div>
              )}

              {currentMenu === "tokoh" && (
                <RhetoricFigures figures={figures} />
              )}

              {currentMenu === "kuis" && (
                <QuizEvaluations quizzes={quizzes} />
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* 4. Elegant Footer Info */}
      <footer className="border-t border-slate-100/60 bg-white py-8 text-center text-xs text-slate-400 mt-20">
        <div className="max-w-7xl mx-auto px-4 md:px-8 space-y-2">
          <p className="font-semibold text-slate-600">{appTitle} — {appSchool}</p>
          <p>Disusun oleh: {appAuthor} • Media Pembelajaran Komunikasi Akademik</p>
          <p className="font-mono text-[10px] text-slate-300">© 2026 SMP IT Umar bin Al Khattab Cirebon</p>
        </div>
      </footer>

    </div>
  );
}
