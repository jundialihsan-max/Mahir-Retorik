import { useState, useEffect } from "react";
import { 
  db, 
  collection, 
  doc, 
  getDocs, 
  setDoc, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  query, 
  orderBy 
} from "../firebase";
import { MenuItem, Category, Material, RhetoricFigure, Quiz, AppSettings, QuizQuestion } from "../types";
import LucideIcon from "./LucideIcon";
import { seedDatabaseIfNeeded } from "../dbSeed";
import { motion } from "motion/react";

interface AdminPanelProps {
  settings: AppSettings;
  onRefreshData: () => void;
  isAdmin: boolean;
  onToggleAdmin: (val: boolean) => void;
}

type AdminTab = "settings" | "menus" | "categories" | "materials" | "figures" | "quizzes";

export default function AdminPanel({ settings, onRefreshData, isAdmin, onToggleAdmin }: AdminPanelProps) {
  const [passcode, setPasscode] = useState("");
  const [activeTab, setActiveTab] = useState<AdminTab>("settings");
  
  // States for lists
  const [menus, setMenus] = useState<MenuItem[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [materials, setMaterials] = useState<Material[]>([]);
  const [figures, setFigures] = useState<RhetoricFigure[]>([]);
  const [quizzes, setQuizzes] = useState<Quiz[]>([]);

  // States for Forms / Modals / Editing
  const [editingSettings, setEditingSettings] = useState<AppSettings>({ ...settings });
  
  // Generic Loading states
  const [loading, setLoading] = useState(false);
  const [seedStatus, setSeedStatus] = useState("");

  // Menu Form
  const [menuForm, setMenuForm] = useState<Partial<MenuItem>>({ name: "", icon: "BookOpen", order: 1, active: true, description: "" });
  const [editingMenuId, setEditingMenuId] = useState<string | null>(null);

  // Category Form
  const [categoryForm, setCategoryForm] = useState<Partial<Category>>({ name: "", order: 1, active: true });
  const [editingCategoryId, setEditingCategoryId] = useState<string | null>(null);

  // Material Form
  const [materialForm, setMaterialForm] = useState<Partial<Material>>({
    title: "", categoryId: "", level: "VII", order: 1, active: true, content: "", practicalExercise: "", caseStudy: ""
  });
  const [editingMaterialId, setEditingMaterialId] = useState<string | null>(null);

  // Figures Form
  const [figureForm, setFigureForm] = useState<Partial<RhetoricFigure>>({
    name: "", era: "", biography: "", keyTeachings: "", famousQuote: "", active: true, order: 1
  });
  const [editingFigureId, setEditingFigureId] = useState<string | null>(null);

  // Quizzes Form
  const [quizForm, setQuizForm] = useState<Partial<Quiz>>({
    title: "", description: "", active: true, order: 1, questions: []
  });
  const [editingQuizId, setEditingQuizId] = useState<string | null>(null);
  
  // Quiz Question Form (sub-form)
  const [questionForm, setQuestionForm] = useState<QuizQuestion>({
    questionText: "", options: ["", "", "", ""], correctIndex: 0, explanation: ""
  });
  const [editingQuestionIdx, setEditingQuestionIdx] = useState<number | null>(null);

  // Fetch all lists on load
  const loadAdminData = async () => {
    try {
      const menuSnap = await getDocs(query(collection(db, "menus"), orderBy("order", "asc")));
      setMenus(menuSnap.docs.map(d => ({ id: d.id, ...d.data() } as MenuItem)));

      const catSnap = await getDocs(query(collection(db, "categories"), orderBy("order", "asc")));
      setCategories(catSnap.docs.map(d => ({ id: d.id, ...d.data() } as Category)));

      const matSnap = await getDocs(query(collection(db, "learning_materials"), orderBy("order", "asc")));
      setMaterials(matSnap.docs.map(d => ({ id: d.id, ...d.data() } as Material)));

      const figSnap = await getDocs(query(collection(db, "rhetoric_figures"), orderBy("order", "asc")));
      setFigures(figSnap.docs.map(d => ({ id: d.id, ...d.data() } as RhetoricFigure)));

      const quizSnap = await getDocs(query(collection(db, "quizzes"), orderBy("order", "asc")));
      setQuizzes(quizSnap.docs.map(d => ({ id: d.id, ...d.data() } as Quiz)));
    } catch (err) {
      console.error("Error loading admin lists:", err);
    }
  };

  useEffect(() => {
    if (isAdmin) {
      loadAdminData();
      setEditingSettings({ ...settings });
    }
  }, [isAdmin, settings]);

  // Handle passcode auth (Passcode: UBK_RETORIKA_2026)
  const handleVerifyPasscode = (e: React.FormEvent) => {
    e.preventDefault();
    if (passcode.trim() === "UBK_RETORIKA_2026") {
      onToggleAdmin(true);
      alert("Akses Administrator Mahir Retorika terbuka!");
    } else {
      alert("Passcode salah! Silakan coba lagi.");
    }
  };

  const handleQuickDemoAccess = () => {
    onToggleAdmin(true);
    alert("Masuk sebagai administrator demo.");
  };

  // 1. Settings Save
  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await setDoc(doc(db, "app_settings", "general"), editingSettings);
      alert("Pengaturan aplikasi berhasil disimpan!");
      onRefreshData();
    } catch (err: any) {
      alert("Gagal menyimpan: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  // 2. Database Seeder Reset
  const handleResetDatabase = async () => {
    if (!confirm("Apakah Anda yakin ingin mengatur ulang database? Tindakan ini akan menghapus semua perubahan Anda dan mengembalikan materi bawaan (seed data).")) {
      return;
    }
    setLoading(true);
    setSeedStatus("Menghapus data lama...");
    try {
      // Delete old
      const colNames = ["menus", "categories", "learning_materials", "rhetoric_figures", "quizzes", "app_settings"];
      for (const colName of colNames) {
        const snap = await getDocs(collection(db, colName));
        for (const d of snap.docs) {
          await deleteDoc(doc(db, colName, d.id));
        }
      }
      setSeedStatus("Memasang data default baru...");
      await seedDatabaseIfNeeded((msg) => setSeedStatus(msg));
      alert("Database berhasil diatur ulang!");
      onRefreshData();
      loadAdminData();
    } catch (err: any) {
      alert("Gagal mengatur ulang: " + err.message);
    } finally {
      setLoading(false);
      setSeedStatus("");
    }
  };

  // 3. Menus CRUD
  const handleSaveMenu = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!menuForm.name) return;
    try {
      const id = editingMenuId || menuForm.name.toLowerCase().replace(/\s+/g, "-");
      const data: MenuItem = {
        id,
        name: menuForm.name,
        icon: menuForm.icon || "BookOpen",
        order: Number(menuForm.order || 1),
        active: menuForm.active !== false,
        description: menuForm.description || ""
      };
      await setDoc(doc(db, "menus", id), data);
      alert("Menu berhasil disimpan!");
      setMenuForm({ name: "", icon: "BookOpen", order: 1, active: true, description: "" });
      setEditingMenuId(null);
      loadAdminData();
      onRefreshData();
    } catch (err: any) {
      alert("Gagal: " + err.message);
    }
  };

  const handleEditMenu = (menu: MenuItem) => {
    setEditingMenuId(menu.id);
    setMenuForm({ ...menu });
  };

  const handleDeleteMenu = async (id: string) => {
    if (!confirm("Hapus menu ini?")) return;
    await deleteDoc(doc(db, "menus", id));
    loadAdminData();
    onRefreshData();
  };

  // 4. Categories CRUD
  const handleSaveCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!categoryForm.name) return;
    try {
      const id = editingCategoryId || categoryForm.name.toLowerCase().replace(/\s+/g, "-");
      const data: Category = {
        id,
        name: categoryForm.name,
        order: Number(categoryForm.order || 1),
        active: categoryForm.active !== false
      };
      await setDoc(doc(db, "categories", id), data);
      alert("Kategori berhasil disimpan!");
      setCategoryForm({ name: "", order: 1, active: true });
      setEditingCategoryId(null);
      loadAdminData();
      onRefreshData();
    } catch (err: any) {
      alert("Gagal: " + err.message);
    }
  };

  const handleEditCategory = (cat: Category) => {
    setEditingCategoryId(cat.id);
    setCategoryForm({ ...cat });
  };

  const handleDeleteCategory = async (id: string) => {
    if (!confirm("Hapus kategori ini?")) return;
    await deleteDoc(doc(db, "categories", id));
    loadAdminData();
    onRefreshData();
  };

  // 5. Materials CRUD
  const handleSaveMaterial = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!materialForm.title || !materialForm.categoryId) {
      alert("Judul dan Kategori wajib diisi!");
      return;
    }
    try {
      const id = editingMaterialId || "mat-" + Date.now();
      const data: Material = {
        id,
        title: materialForm.title,
        categoryId: materialForm.categoryId,
        level: materialForm.level || "VII",
        order: Number(materialForm.order || 1),
        active: materialForm.active !== false,
        content: materialForm.content || "",
        practicalExercise: materialForm.practicalExercise || "",
        caseStudy: materialForm.caseStudy || ""
      };
      await setDoc(doc(db, "learning_materials", id), data);
      alert("Materi berhasil disimpan!");
      setMaterialForm({ title: "", categoryId: "", level: "VII", order: 1, active: true, content: "", practicalExercise: "", caseStudy: "" });
      setEditingMaterialId(null);
      loadAdminData();
      onRefreshData();
    } catch (err: any) {
      alert("Gagal: " + err.message);
    }
  };

  const handleEditMaterial = (mat: Material) => {
    setEditingMaterialId(mat.id);
    setMaterialForm({ ...mat });
  };

  const handleDeleteMaterial = async (id: string) => {
    if (!confirm("Hapus materi ini?")) return;
    await deleteDoc(doc(db, "learning_materials", id));
    loadAdminData();
    onRefreshData();
  };

  // 6. Figures CRUD
  const handleSaveFigure = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!figureForm.name) return;
    try {
      const id = editingFigureId || "fig-" + Date.now();
      const data: RhetoricFigure = {
        id,
        name: figureForm.name,
        era: figureForm.era || "",
        biography: figureForm.biography || "",
        keyTeachings: figureForm.keyTeachings || "",
        famousQuote: figureForm.famousQuote || "",
        active: figureForm.active !== false,
        order: Number(figureForm.order || 1)
      };
      await setDoc(doc(db, "rhetoric_figures", id), data);
      alert("Profil tokoh berhasil disimpan!");
      setFigureForm({ name: "", era: "", biography: "", keyTeachings: "", famousQuote: "", active: true, order: 1 });
      setEditingFigureId(null);
      loadAdminData();
      onRefreshData();
    } catch (err: any) {
      alert("Gagal: " + err.message);
    }
  };

  const handleEditFigure = (fig: RhetoricFigure) => {
    setEditingFigureId(fig.id);
    setFigureForm({ ...fig });
  };

  const handleDeleteFigure = async (id: string) => {
    if (!confirm("Hapus tokoh ini?")) return;
    await deleteDoc(doc(db, "rhetoric_figures", id));
    loadAdminData();
    onRefreshData();
  };

  // 7. Quizzes CRUD
  const handleSaveQuiz = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!quizForm.title) return;
    try {
      const id = editingQuizId || "quiz-" + Date.now();
      const data: Quiz = {
        id,
        title: quizForm.title,
        description: quizForm.description || "",
        active: quizForm.active !== false,
        order: Number(quizForm.order || 1),
        questions: quizForm.questions || []
      };
      await setDoc(doc(db, "quizzes", id), data);
      alert("Kuis berhasil disimpan!");
      setQuizForm({ title: "", description: "", active: true, order: 1, questions: [] });
      setEditingQuizId(null);
      loadAdminData();
      onRefreshData();
    } catch (err: any) {
      alert("Gagal: " + err.message);
    }
  };

  const handleEditQuiz = (qz: Quiz) => {
    setEditingQuizId(qz.id);
    setQuizForm({ ...qz });
  };

  const handleDeleteQuiz = async (id: string) => {
    if (!confirm("Hapus kuis ini?")) return;
    await deleteDoc(doc(db, "quizzes", id));
    loadAdminData();
    onRefreshData();
  };

  // Sub-question manager
  const handleAddQuestion = () => {
    if (!questionForm.questionText || questionForm.options.some(o => !o)) {
      alert("Teks pertanyaan dan semua opsi wajib diisi!");
      return;
    }
    const currentQs = quizForm.questions || [];
    if (editingQuestionIdx !== null) {
      // Edit
      const updated = [...currentQs];
      updated[editingQuestionIdx] = { ...questionForm };
      setQuizForm({ ...quizForm, questions: updated });
      setEditingQuestionIdx(null);
    } else {
      // Add
      setQuizForm({ ...quizForm, questions: [...currentQs, { ...questionForm }] });
    }
    // Reset question form
    setQuestionForm({ questionText: "", options: ["", "", "", ""], correctIndex: 0, explanation: "" });
  };

  const handleEditQuestion = (idx: number) => {
    setEditingQuestionIdx(idx);
    setQuestionForm({ ...quizForm.questions![idx] });
  };

  const handleDeleteQuestion = (idx: number) => {
    const updated = (quizForm.questions || []).filter((_, i) => i !== idx);
    setQuizForm({ ...quizForm, questions: updated });
  };


  if (!isAdmin) {
    return (
      <div className="max-w-md mx-auto bg-[#fef7ff] border border-md-outline-variant rounded-2xl p-5 md:p-6 shadow-sm">
        <div className="text-center space-y-3 mb-5">
          <div className="p-2.5 bg-md-primary-container text-md-on-primary-container rounded-full w-10 h-10 mx-auto flex items-center justify-center">
            <LucideIcon name="Lock" size={18} />
          </div>
          <h2 className="font-bold text-base text-[#1c1b1f] font-sans tracking-tight uppercase">Panel Administrator</h2>
          <p className="text-xs text-[#49454f] leading-relaxed">
            Halaman ini dilindungi. Masukkan passcode khusus atau masuk langsung untuk melakukan demonstrasi edit isi aplikasi.
          </p>
        </div>

        <form onSubmit={handleVerifyPasscode} className="space-y-3">
          <div className="space-y-1.5">
            <label className="text-[10px] font-bold text-[#49454f] uppercase font-mono">Passcode Administrator</label>
            <input
              type="password"
              className="w-full bg-md-surface rounded-xl border border-md-outline-variant p-3 text-xs focus:border-md-primary focus:ring-1 focus:ring-md-primary text-[#1c1b1f]"
              placeholder="Masukkan kode rahasia"
              value={passcode}
              onChange={(e) => setPasscode(e.target.value)}
            />
            <p className="text-[10px] text-slate-400 font-mono">Petunjuk: UBK_RETORIKA_2026</p>
          </div>

          <div className="pt-1 space-y-1.5">
            <button
              type="submit"
              className="w-full py-2.5 bg-md-primary hover:bg-md-primary-hover text-white rounded-full font-bold text-xs shadow-sm transition-all cursor-pointer"
            >
              Buka Akses Admin
            </button>
            <button
              type="button"
              onClick={handleQuickDemoAccess}
              className="w-full py-2 bg-md-surface hover:bg-md-surface-variant border border-md-outline-variant text-[#49454f] rounded-full font-bold text-xs transition-all cursor-pointer"
            >
              Akses Demo Cepat
            </button>
          </div>
        </form>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Admin header */}
      <div className="bg-[#fef7ff] border border-md-outline-variant rounded-2xl p-4 md:p-5 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-md-primary-container text-md-on-primary-container rounded-xl">
            <LucideIcon name="Settings" size={20} />
          </div>
          <div>
            <h2 className="text-base font-bold text-[#1c1b1f] font-sans tracking-tight uppercase">
              Sistem Admin & Konfigurasi Konten
            </h2>
            <p className="text-[10px] text-[#49454f] font-mono font-bold tracking-wider">HAK AKSES PENUH • CLOUD FIRESTORE</p>
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5">
          <button
            onClick={handleResetDatabase}
            disabled={loading}
            className="px-3.5 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 rounded-full font-bold text-[10px] border border-rose-200 transition-all flex items-center gap-1 cursor-pointer disabled:opacity-50"
          >
            <LucideIcon name="RefreshCw" size={11} />
            Reset Database Default
          </button>
          <button
            onClick={() => onToggleAdmin(false)}
            className="px-3.5 py-1.5 bg-md-surface-variant hover:bg-md-secondary-container/40 text-[#49454f] rounded-full font-bold text-[10px] transition-all flex items-center gap-1 cursor-pointer"
          >
            <LucideIcon name="LogOut" size={11} />
            Keluar Panel
          </button>
        </div>
      </div>

      {seedStatus && (
        <div className="bg-amber-50 border border-amber-100 rounded-xl p-3 text-[10px] font-mono text-amber-800 flex items-center gap-2">
          <LucideIcon name="RefreshCw" size={12} className="animate-spin" />
          <span>Status Seed: {seedStatus}</span>
        </div>
      )}

      {/* Admin main area */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Sidebar Tabs */}
        <div className="lg:col-span-1 bg-[#fef7ff] border border-md-outline-variant rounded-2xl p-3 space-y-1 shadow-sm h-fit">
          <p className="text-[9px] font-bold font-mono text-slate-400 uppercase px-2 pb-1.5 border-b border-md-outline-variant/30 mb-2">
            MODUL PENGELOLAAN
          </p>

          {[
            { id: "settings", label: "Pengaturan App", icon: "Sliders" },
            { id: "menus", label: "Kelola Tombol/Menu", icon: "Menu" },
            { id: "categories", label: "Kelola Kategori", icon: "Layers" },
            { id: "materials", label: "Kelola Materi", icon: "BookOpen" },
            { id: "figures", label: "Kelola Tokoh", icon: "Users" },
            { id: "quizzes", label: "Kelola Kuis", icon: "HelpCircle" },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as AdminTab)}
              className={`w-full text-left px-3 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
                activeTab === tab.id
                  ? "bg-md-primary text-white shadow-sm"
                  : "text-[#49454f] hover:bg-md-surface-variant"
              }`}
            >
              <LucideIcon name={tab.icon} size={14} />
              {tab.label}
            </button>
          ))}
        </div>

        {/* Tab Content Display */}
        <div className="lg:col-span-3 bg-white border border-slate-100 rounded-3xl p-6 md:p-8 shadow-sm min-h-[500px]">
          
          {/* TAB 1: APP SETTINGS */}
          {activeTab === "settings" && (
            <form onSubmit={handleSaveSettings} className="space-y-6">
              <div className="border-b border-slate-100 pb-3">
                <h3 className="font-extrabold text-base text-slate-800 font-sans">Pengaturan Utama Aplikasi</h3>
                <p className="text-xs text-slate-400">Sesuaikan nama, judul, pengajar, dan warna dasar aplikasi secara instan.</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-600 uppercase">Nama Aplikasi</label>
                  <input
                    type="text"
                    className="w-full rounded-2xl border border-slate-200 p-3.5 text-sm focus:border-indigo-500"
                    value={editingSettings.title}
                    onChange={(e) => setEditingSettings({ ...editingSettings, title: e.target.value })}
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-600 uppercase">Sekolah / Instansi</label>
                  <input
                    type="text"
                    className="w-full rounded-2xl border border-slate-200 p-3.5 text-sm focus:border-indigo-500"
                    value={editingSettings.school}
                    onChange={(e) => setEditingSettings({ ...editingSettings, school: e.target.value })}
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-600 uppercase">Penyusun / Author</label>
                <input
                  type="text"
                  className="w-full rounded-2xl border border-slate-200 p-3.5 text-sm focus:border-indigo-500"
                  value={editingSettings.author}
                  onChange={(e) => setEditingSettings({ ...editingSettings, author: e.target.value })}
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-600 uppercase">Subjudul Aplikasi</label>
                <textarea
                  rows={2}
                  className="w-full rounded-2xl border border-slate-200 p-3.5 text-sm focus:border-indigo-500"
                  value={editingSettings.subtitle}
                  onChange={(e) => setEditingSettings({ ...editingSettings, subtitle: e.target.value })}
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-600 uppercase">Pesan Selamat Datang</label>
                <textarea
                  rows={3}
                  className="w-full rounded-2xl border border-slate-200 p-3.5 text-sm focus:border-indigo-500"
                  value={editingSettings.welcomeMessage}
                  onChange={(e) => setEditingSettings({ ...editingSettings, welcomeMessage: e.target.value })}
                />
              </div>

              <div className="pt-4 border-t border-slate-50 flex justify-end">
                <button
                  type="submit"
                  disabled={loading}
                  className="px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-full font-bold text-xs shadow-sm transition-all cursor-pointer disabled:opacity-50"
                >
                  {loading ? "Menyimpan..." : "Simpan Pengaturan"}
                </button>
              </div>
            </form>
          )}

          {/* TAB 2: MENU NAVIGATION */}
          {activeTab === "menus" && (
            <div className="space-y-8">
              <div className="border-b border-slate-100 pb-3">
                <h3 className="font-extrabold text-base text-slate-800 font-sans">Kelola Tombol & Menu Navigasi</h3>
                <p className="text-xs text-slate-400">Atur tampilan menu utama yang diakses oleh siswa.</p>
              </div>

              {/* Menu List */}
              <div className="space-y-3">
                <h4 className="text-xs font-bold text-slate-400 uppercase font-mono tracking-wider">Daftar Menu Aktif</h4>
                <div className="border border-slate-100 rounded-2xl overflow-hidden divide-y divide-slate-100">
                  {menus.map((m) => (
                    <div key={m.id} className="flex items-center justify-between p-4 bg-slate-50/50 hover:bg-slate-50">
                      <div className="flex items-center gap-3">
                        <div className="p-2 bg-indigo-50 text-indigo-600 rounded-xl">
                          <LucideIcon name={m.icon} size={16} />
                        </div>
                        <div>
                          <p className="text-sm font-bold text-slate-800">{m.name}</p>
                          <p className="text-xs text-slate-500 line-clamp-1">{m.description}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="text-[10px] font-bold font-mono px-2 py-1 bg-slate-100 text-slate-500 rounded-full">
                          Order {m.order}
                        </span>
                        <span className={`text-[10px] font-bold uppercase px-2 py-1 rounded-full ${
                          m.active ? "bg-emerald-50 text-emerald-700 border border-emerald-100" : "bg-red-50 text-red-700 border border-red-100"
                        }`}>
                          {m.active ? "Aktif" : "Non-aktif"}
                        </span>
                        <button
                          onClick={() => handleEditMenu(m)}
                          className="p-1.5 text-slate-400 hover:text-indigo-600 transition-colors"
                        >
                          <LucideIcon name="Edit" size={14} />
                        </button>
                        <button
                          onClick={() => handleDeleteMenu(m.id)}
                          className="p-1.5 text-slate-400 hover:text-red-600 transition-colors"
                        >
                          <LucideIcon name="Trash" size={14} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Menu Form */}
              <form onSubmit={handleSaveMenu} className="bg-slate-50 border border-slate-100 rounded-3xl p-5 space-y-4">
                <h4 className="text-xs font-bold text-indigo-700 uppercase font-mono tracking-wider">
                  {editingMenuId ? "Edit Tombol / Menu" : "Tambah Tombol / Menu Baru"}
                </h4>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-slate-500 uppercase">Nama Tombol</label>
                    <input
                      type="text"
                      className="w-full bg-white rounded-xl border border-slate-200 p-2.5 text-xs focus:border-indigo-500"
                      value={menuForm.name}
                      onChange={(e) => setMenuForm({ ...menuForm, name: e.target.value })}
                      placeholder="e.g. Tokoh Retorika"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-slate-500 uppercase">Nama Icon (Lucide)</label>
                    <input
                      type="text"
                      className="w-full bg-white rounded-xl border border-slate-200 p-2.5 text-xs focus:border-indigo-500"
                      value={menuForm.icon}
                      onChange={(e) => setMenuForm({ ...menuForm, icon: e.target.value })}
                      placeholder="e.g. Users, Mic, BookOpen"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-slate-500 uppercase">Urutan Tampil (Sort Order)</label>
                    <input
                      type="number"
                      className="w-full bg-white rounded-xl border border-slate-200 p-2.5 text-xs focus:border-indigo-500"
                      value={menuForm.order}
                      onChange={(e) => setMenuForm({ ...menuForm, order: Number(e.target.value) })}
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-slate-500 uppercase">Status Menu</label>
                    <select
                      className="w-full bg-white rounded-xl border border-slate-200 p-2.5 text-xs focus:border-indigo-500"
                      value={menuForm.active ? "true" : "false"}
                      onChange={(e) => setMenuForm({ ...menuForm, active: e.target.value === "true" })}
                    >
                      <option value="true">Aktif</option>
                      <option value="false">Nonaktifkan</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-500 uppercase">Keterangan / Deskripsi Ringkas</label>
                  <input
                    type="text"
                    className="w-full bg-white rounded-xl border border-slate-200 p-2.5 text-xs focus:border-indigo-500"
                    value={menuForm.description}
                    onChange={(e) => setMenuForm({ ...menuForm, description: e.target.value })}
                    placeholder="Deskripsi singkat isi menu"
                  />
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  {editingMenuId && (
                    <button
                      type="button"
                      onClick={() => {
                        setEditingMenuId(null);
                        setMenuForm({ name: "", icon: "BookOpen", order: 1, active: true, description: "" });
                      }}
                      className="px-4 py-2 bg-slate-200 hover:bg-slate-300 text-slate-600 rounded-xl text-[10px] font-bold cursor-pointer"
                    >
                      Batal
                    </button>
                  )}
                  <button
                    type="submit"
                    className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-[10px] font-bold cursor-pointer"
                  >
                    {editingMenuId ? "Simpan Perubahan" : "Tambah Menu"}
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* TAB 3: CATEGORIES */}
          {activeTab === "categories" && (
            <div className="space-y-8">
              <div className="border-b border-slate-100 pb-3">
                <h3 className="font-extrabold text-base text-slate-800 font-sans">Kelola Kategori Pembelajaran</h3>
                <p className="text-xs text-slate-400">Bagi materi berdasarkan kelompok belajar atau tingkatan kelas.</p>
              </div>

              {/* Category List */}
              <div className="space-y-3">
                <h4 className="text-xs font-bold text-slate-400 uppercase font-mono tracking-wider">Daftar Kategori Aktif</h4>
                <div className="border border-slate-100 rounded-2xl overflow-hidden divide-y divide-slate-100">
                  {categories.map((c) => (
                    <div key={c.id} className="flex items-center justify-between p-4 bg-slate-50/50 hover:bg-slate-50">
                      <div>
                        <p className="text-sm font-bold text-slate-800">{c.name}</p>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="text-[10px] font-bold font-mono px-2 py-1 bg-slate-100 text-slate-500 rounded-full">
                          Order {c.order}
                        </span>
                        <span className={`text-[10px] font-bold uppercase px-2 py-1 rounded-full ${
                          c.active ? "bg-emerald-50 text-emerald-700" : "bg-red-50 text-red-700"
                        }`}>
                          {c.active ? "Aktif" : "Non-aktif"}
                        </span>
                        <button
                          onClick={() => handleEditCategory(c)}
                          className="p-1.5 text-slate-400 hover:text-indigo-600 transition-colors"
                        >
                          <LucideIcon name="Edit" size={14} />
                        </button>
                        <button
                          onClick={() => handleDeleteCategory(c.id)}
                          className="p-1.5 text-slate-400 hover:text-red-600 transition-colors"
                        >
                          <LucideIcon name="Trash" size={14} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Category Form */}
              <form onSubmit={handleSaveCategory} className="bg-slate-50 border border-slate-100 rounded-3xl p-5 space-y-4">
                <h4 className="text-xs font-bold text-indigo-700 uppercase font-mono tracking-wider">
                  {editingCategoryId ? "Edit Kategori" : "Tambah Kategori Baru"}
                </h4>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-500 uppercase">Nama Kategori / Jenjang</label>
                  <input
                    type="text"
                    className="w-full bg-white rounded-xl border border-slate-200 p-2.5 text-xs focus:border-indigo-500"
                    value={categoryForm.name}
                    onChange={(e) => setCategoryForm({ ...categoryForm, name: e.target.value })}
                    placeholder="e.g. Retorika Dasar (Kelas VII)"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-slate-500 uppercase">Urutan Tampil</label>
                    <input
                      type="number"
                      className="w-full bg-white rounded-xl border border-slate-200 p-2.5 text-xs focus:border-indigo-500"
                      value={categoryForm.order}
                      onChange={(e) => setCategoryForm({ ...categoryForm, order: Number(e.target.value) })}
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-slate-500 uppercase">Status Aktif</label>
                    <select
                      className="w-full bg-white rounded-xl border border-slate-200 p-2.5 text-xs focus:border-indigo-500"
                      value={categoryForm.active ? "true" : "false"}
                      onChange={(e) => setCategoryForm({ ...categoryForm, active: e.target.value === "true" })}
                    >
                      <option value="true">Aktif</option>
                      <option value="false">Nonaktifkan</option>
                    </select>
                  </div>
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  {editingCategoryId && (
                    <button
                      type="button"
                      onClick={() => {
                        setEditingCategoryId(null);
                        setCategoryForm({ name: "", order: 1, active: true });
                      }}
                      className="px-4 py-2 bg-slate-200 hover:bg-slate-300 text-slate-600 rounded-xl text-[10px] font-bold cursor-pointer"
                    >
                      Batal
                    </button>
                  )}
                  <button
                    type="submit"
                    className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-[10px] font-bold cursor-pointer"
                  >
                    {editingCategoryId ? "Simpan Perubahan" : "Tambah Kategori"}
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* TAB 4: MATERIALS */}
          {activeTab === "materials" && (
            <div className="space-y-8">
              <div className="border-b border-slate-100 pb-3">
                <h3 className="font-extrabold text-base text-slate-800 font-sans">Kelola Materi & Praktik Belajar</h3>
                <p className="text-xs text-slate-400">Tambahkan modul, sesuaikan instruksi latihan, dan tugas public speaking.</p>
              </div>

              {/* Materials List */}
              <div className="space-y-3">
                <h4 className="text-xs font-bold text-slate-400 uppercase font-mono tracking-wider">Daftar Modul</h4>
                <div className="border border-slate-100 rounded-2xl overflow-hidden divide-y divide-slate-100 max-h-72 overflow-y-auto">
                  {materials.map((mat) => {
                    const parentCat = categories.find(c => c.id === mat.categoryId);
                    return (
                      <div key={mat.id} className="flex items-center justify-between p-4 bg-slate-50/50 hover:bg-slate-50">
                        <div className="flex-1 min-w-0 pr-4">
                          <p className="text-sm font-bold text-slate-800 truncate">{mat.title}</p>
                          <p className="text-[10px] text-slate-400 font-medium">
                            Kategori: {parentCat?.name || "Tanpa Kategori"} • Kelas {mat.level}
                          </p>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="text-[10px] font-bold font-mono px-2 py-1 bg-slate-100 text-slate-500 rounded-full">
                            Order {mat.order}
                          </span>
                          <span className={`text-[10px] font-bold uppercase px-2 py-1 rounded-full ${
                            mat.active ? "bg-emerald-50 text-emerald-700" : "bg-red-50 text-red-700"
                          }`}>
                            {mat.active ? "Aktif" : "Non-aktif"}
                          </span>
                          <button
                            onClick={() => handleEditMaterial(mat)}
                            className="p-1.5 text-slate-400 hover:text-indigo-600 transition-colors"
                          >
                            <LucideIcon name="Edit" size={14} />
                          </button>
                          <button
                            onClick={() => handleDeleteMaterial(mat.id)}
                            className="p-1.5 text-slate-400 hover:text-red-600 transition-colors"
                          >
                            <LucideIcon name="Trash" size={14} />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Material Form */}
              <form onSubmit={handleSaveMaterial} className="bg-slate-50 border border-slate-100 rounded-3xl p-5 space-y-4">
                <h4 className="text-xs font-bold text-indigo-700 uppercase font-mono tracking-wider">
                  {editingMaterialId ? "Edit Modul Materi" : "Tambah Modul Materi Baru"}
                </h4>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-slate-500 uppercase">Judul Materi</label>
                    <input
                      type="text"
                      className="w-full bg-white rounded-xl border border-slate-200 p-2.5 text-xs focus:border-indigo-500"
                      value={materialForm.title}
                      onChange={(e) => setMaterialForm({ ...materialForm, title: e.target.value })}
                      placeholder="e.g. Pengenalan Ethos, Pathos, Logos"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-slate-500 uppercase">Kategori Tingkatan</label>
                    <select
                      className="w-full bg-white rounded-xl border border-slate-200 p-2.5 text-xs focus:border-indigo-500"
                      value={materialForm.categoryId}
                      onChange={(e) => setMaterialForm({ ...materialForm, categoryId: e.target.value })}
                    >
                      <option value="">Pilih Kategori</option>
                      {categories.map(c => (
                        <option key={c.id} value={c.id}>{c.name}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-slate-500 uppercase">Jenjang Kelas (VII/VIII/IX)</label>
                    <input
                      type="text"
                      className="w-full bg-white rounded-xl border border-slate-200 p-2.5 text-xs focus:border-indigo-500"
                      value={materialForm.level}
                      onChange={(e) => setMaterialForm({ ...materialForm, level: e.target.value })}
                      placeholder="e.g. VII"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-slate-500 uppercase">Urutan Tampil (Sort)</label>
                    <input
                      type="number"
                      className="w-full bg-white rounded-xl border border-slate-200 p-2.5 text-xs focus:border-indigo-500"
                      value={materialForm.order}
                      onChange={(e) => setMaterialForm({ ...materialForm, order: Number(e.target.value) })}
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-slate-500 uppercase">Status Aktif</label>
                    <select
                      className="w-full bg-white rounded-xl border border-slate-200 p-2.5 text-xs focus:border-indigo-500"
                      value={materialForm.active ? "true" : "false"}
                      onChange={(e) => setMaterialForm({ ...materialForm, active: e.target.value === "true" })}
                    >
                      <option value="true">Aktif</option>
                      <option value="false">Nonaktifkan</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-500 uppercase">Isi Teori Pembelajaran (Format Markdown)</label>
                  <textarea
                    rows={8}
                    className="w-full bg-white rounded-xl border border-slate-200 p-3 text-xs focus:border-indigo-500 font-mono"
                    value={materialForm.content}
                    onChange={(e) => setMaterialForm({ ...materialForm, content: e.target.value })}
                    placeholder="Tulis teori materi menggunakan markdown untuk subjudul, bullet points, dsb."
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-slate-500 uppercase">Instruksi Tugas Praktik (AI Evaluator)</label>
                    <textarea
                      rows={3}
                      className="w-full bg-white rounded-xl border border-slate-200 p-2.5 text-xs focus:border-indigo-500"
                      value={materialForm.practicalExercise}
                      onChange={(e) => setMaterialForm({ ...materialForm, practicalExercise: e.target.value })}
                      placeholder="e.g. Buatlah video perkenalan diri dengan Ethos selama 1 menit..."
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-slate-500 uppercase">Studi Kasus Pembelajaran</label>
                    <textarea
                      rows={3}
                      className="w-full bg-white rounded-xl border border-slate-200 p-2.5 text-xs focus:border-indigo-500"
                      value={materialForm.caseStudy}
                      onChange={(e) => setMaterialForm({ ...materialForm, caseStudy: e.target.value })}
                      placeholder="e.g. Kamu mendapati ada teman yang berkata kasar saat diskusi..."
                    />
                  </div>
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  {editingMaterialId && (
                    <button
                      type="button"
                      onClick={() => {
                        setEditingMaterialId(null);
                        setMaterialForm({ title: "", categoryId: "", level: "VII", order: 1, active: true, content: "", practicalExercise: "", caseStudy: "" });
                      }}
                      className="px-4 py-2 bg-slate-200 hover:bg-slate-300 text-slate-600 rounded-xl text-[10px] font-bold cursor-pointer"
                    >
                      Batal
                    </button>
                  )}
                  <button
                    type="submit"
                    className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-[10px] font-bold cursor-pointer"
                  >
                    {editingMaterialId ? "Simpan Perubahan" : "Simpan Materi"}
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* TAB 5: FIGURES */}
          {activeTab === "figures" && (
            <div className="space-y-8">
              <div className="border-b border-slate-100 pb-3">
                <h3 className="font-extrabold text-base text-slate-800 font-sans">Kelola Profil Tokoh Retorika</h3>
                <p className="text-xs text-slate-400">Atur biografi, ajaran gaya bahasa, kutipan legendaris para orator dunia.</p>
              </div>

              {/* Figures List */}
              <div className="space-y-3">
                <h4 className="text-xs font-bold text-slate-400 uppercase font-mono tracking-wider">Daftar Tokoh</h4>
                <div className="border border-slate-100 rounded-2xl overflow-hidden divide-y divide-slate-100">
                  {figures.map((fig) => (
                    <div key={fig.id} className="flex items-center justify-between p-4 bg-slate-50/50 hover:bg-slate-50">
                      <div>
                        <p className="text-sm font-bold text-slate-800">{fig.name}</p>
                        <p className="text-[10px] text-slate-400">{fig.era}</p>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="text-[10px] font-bold font-mono px-2 py-1 bg-slate-100 text-slate-500 rounded-full">
                          Order {fig.order}
                        </span>
                        <span className={`text-[10px] font-bold uppercase px-2 py-1 rounded-full ${
                          fig.active ? "bg-emerald-50 text-emerald-700" : "bg-red-50 text-red-700"
                        }`}>
                          {fig.active ? "Aktif" : "Non-aktif"}
                        </span>
                        <button
                          onClick={() => handleEditFigure(fig)}
                          className="p-1.5 text-slate-400 hover:text-indigo-600 transition-colors"
                        >
                          <LucideIcon name="Edit" size={14} />
                        </button>
                        <button
                          onClick={() => handleDeleteFigure(fig.id)}
                          className="p-1.5 text-slate-400 hover:text-red-600 transition-colors"
                        >
                          <LucideIcon name="Trash" size={14} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Figures Form */}
              <form onSubmit={handleSaveFigure} className="bg-slate-50 border border-slate-100 rounded-3xl p-5 space-y-4">
                <h4 className="text-xs font-bold text-indigo-700 uppercase font-mono tracking-wider">
                  {editingFigureId ? "Edit Profil Tokoh" : "Tambah Tokoh Baru"}
                </h4>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-slate-500 uppercase">Nama Tokoh / Orator</label>
                    <input
                      type="text"
                      className="w-full bg-white rounded-xl border border-slate-200 p-2.5 text-xs focus:border-indigo-500"
                      value={figureForm.name}
                      onChange={(e) => setFigureForm({ ...figureForm, name: e.target.value })}
                      placeholder="e.g. Aristoteles"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-slate-500 uppercase">Era Peradaban / Kurun Waktu</label>
                    <input
                      type="text"
                      className="w-full bg-white rounded-xl border border-slate-200 p-2.5 text-xs focus:border-indigo-500"
                      value={figureForm.era}
                      onChange={(e) => setFigureForm({ ...figureForm, era: e.target.value })}
                      placeholder="e.g. Romawi Kuno (106 SM – 43 SM)"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-slate-500 uppercase">Urutan Tampil (Order)</label>
                    <input
                      type="number"
                      className="w-full bg-white rounded-xl border border-slate-200 p-2.5 text-xs focus:border-indigo-500"
                      value={figureForm.order}
                      onChange={(e) => setFigureForm({ ...figureForm, order: Number(e.target.value) })}
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-slate-500 uppercase">Status Tampil</label>
                    <select
                      className="w-full bg-white rounded-xl border border-slate-200 p-2.5 text-xs focus:border-indigo-500"
                      value={figureForm.active ? "true" : "false"}
                      onChange={(e) => setFigureForm({ ...figureForm, active: e.target.value === "true" })}
                    >
                      <option value="true">Aktif</option>
                      <option value="false">Nonaktifkan</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-500 uppercase">Kutipan Terkenal (Famous Quote)</label>
                  <input
                    type="text"
                    className="w-full bg-white rounded-xl border border-slate-200 p-2.5 text-xs focus:border-indigo-500"
                    value={figureForm.famousQuote}
                    onChange={(e) => setFigureForm({ ...figureForm, famousQuote: e.target.value })}
                    placeholder="Emas memikat fisik, kata-kata memikat jiwa..."
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-500 uppercase">Biografi Singkat</label>
                  <textarea
                    rows={3}
                    className="w-full bg-white rounded-xl border border-slate-200 p-2.5 text-xs focus:border-indigo-500"
                    value={figureForm.biography}
                    onChange={(e) => setFigureForm({ ...figureForm, biography: e.target.value })}
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-500 uppercase">Ajaran & Gaya Bahasa Utama (Satu baris per ajaran)</label>
                  <textarea
                    rows={4}
                    className="w-full bg-white rounded-xl border border-slate-200 p-3 text-xs focus:border-indigo-500 font-mono"
                    value={figureForm.keyTeachings}
                    onChange={(e) => setFigureForm({ ...figureForm, keyTeachings: e.target.value })}
                    placeholder="Merumuskan konsep Ethos, Pathos, Logos..."
                  />
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  {editingFigureId && (
                    <button
                      type="button"
                      onClick={() => {
                        setEditingFigureId(null);
                        setFigureForm({ name: "", era: "", biography: "", keyTeachings: "", famousQuote: "", active: true, order: 1 });
                      }}
                      className="px-4 py-2 bg-slate-200 hover:bg-slate-300 text-slate-600 rounded-xl text-[10px] font-bold cursor-pointer"
                    >
                      Batal
                    </button>
                  )}
                  <button
                    type="submit"
                    className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-[10px] font-bold cursor-pointer"
                  >
                    {editingFigureId ? "Simpan Perubahan" : "Simpan Tokoh"}
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* TAB 6: QUIZZES */}
          {activeTab === "quizzes" && (
            <div className="space-y-8">
              <div className="border-b border-slate-100 pb-3">
                <h3 className="font-extrabold text-base text-slate-800 font-sans">Kelola Kuis & Pertanyaan Evaluasi</h3>
                <p className="text-xs text-slate-400">Atur evaluasi pembelajaran, kustomisasi soal, opsi jawaban, dan penjelasan logis.</p>
              </div>

              {/* Quizzes List */}
              <div className="space-y-3">
                <h4 className="text-xs font-bold text-slate-400 uppercase font-mono tracking-wider">Daftar Kuis Aktif</h4>
                <div className="border border-slate-100 rounded-2xl overflow-hidden divide-y divide-slate-100">
                  {quizzes.map((qz) => (
                    <div key={qz.id} className="flex items-center justify-between p-4 bg-slate-50/50 hover:bg-slate-50">
                      <div>
                        <p className="text-sm font-bold text-slate-800">{qz.title}</p>
                        <p className="text-[10px] text-slate-400">{qz.questions.length} Pertanyaan</p>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="text-[10px] font-bold font-mono px-2 py-1 bg-slate-100 text-slate-500 rounded-full">
                          Order {qz.order}
                        </span>
                        <span className={`text-[10px] font-bold uppercase px-2 py-1 rounded-full ${
                          qz.active ? "bg-emerald-50 text-emerald-700" : "bg-red-50 text-red-700"
                        }`}>
                          {qz.active ? "Aktif" : "Non-aktif"}
                        </span>
                        <button
                          onClick={() => handleEditQuiz(qz)}
                          className="p-1.5 text-slate-400 hover:text-indigo-600 transition-colors"
                        >
                          <LucideIcon name="Edit" size={14} />
                        </button>
                        <button
                          onClick={() => handleDeleteQuiz(qz.id)}
                          className="p-1.5 text-slate-400 hover:text-red-600 transition-colors"
                        >
                          <LucideIcon name="Trash" size={14} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Quizzes Form */}
              <form onSubmit={handleSaveQuiz} className="bg-slate-50 border border-slate-100 rounded-3xl p-5 space-y-4">
                <h4 className="text-xs font-bold text-indigo-700 uppercase font-mono tracking-wider">
                  {editingQuizId ? "Edit Kuis" : "Tambah Kuis Baru"}
                </h4>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-500 uppercase">Judul Kuis</label>
                  <input
                    type="text"
                    className="w-full bg-white rounded-xl border border-slate-200 p-2.5 text-xs focus:border-indigo-500"
                    value={quizForm.title}
                    onChange={(e) => setQuizForm({ ...quizForm, title: e.target.value })}
                    placeholder="e.g. Evaluasi Retorika Kelas VII"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-500 uppercase">Keterangan / Deskripsi Kuis</label>
                  <input
                    type="text"
                    className="w-full bg-white rounded-xl border border-slate-200 p-2.5 text-xs focus:border-indigo-500"
                    value={quizForm.description}
                    onChange={(e) => setQuizForm({ ...quizForm, description: e.target.value })}
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-slate-500 uppercase">Urutan Tampil (Sort Order)</label>
                    <input
                      type="number"
                      className="w-full bg-white rounded-xl border border-slate-200 p-2.5 text-xs focus:border-indigo-500"
                      value={quizForm.order}
                      onChange={(e) => setQuizForm({ ...quizForm, order: Number(e.target.value) })}
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-slate-500 uppercase">Status Aktif</label>
                    <select
                      className="w-full bg-white rounded-xl border border-slate-200 p-2.5 text-xs focus:border-indigo-500"
                      value={quizForm.active ? "true" : "false"}
                      onChange={(e) => setQuizForm({ ...quizForm, active: e.target.value === "true" })}
                    >
                      <option value="true">Aktif</option>
                      <option value="false">Nonaktifkan</option>
                    </select>
                  </div>
                </div>

                {/* Sub-form: Questions List inside this Quiz */}
                <div className="border border-indigo-100 rounded-2xl p-4 bg-white space-y-4">
                  <h5 className="text-[11px] font-extrabold text-indigo-950 font-sans border-b border-indigo-50 pb-1 flex items-center gap-1.5">
                    <LucideIcon name="HelpCircle" size={12} />
                    Pertanyaan di Kuis Ini ({quizForm.questions?.length || 0})
                  </h5>

                  {quizForm.questions && quizForm.questions.length > 0 && (
                    <div className="space-y-2 max-h-40 overflow-y-auto">
                      {quizForm.questions.map((q, qIdx) => (
                        <div key={qIdx} className="flex justify-between items-center p-2.5 bg-slate-50 border border-slate-100/50 rounded-xl">
                          <span className="text-xs font-medium text-slate-700 truncate max-w-sm">
                            {qIdx + 1}. {q.questionText}
                          </span>
                          <div className="flex gap-2">
                            <button
                              type="button"
                              onClick={() => handleEditQuestion(qIdx)}
                              className="text-[10px] font-semibold text-indigo-600 hover:underline cursor-pointer"
                            >
                              Edit
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteQuestion(qIdx)}
                              className="text-[10px] font-semibold text-red-600 hover:underline cursor-pointer"
                            >
                              Hapus
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Add/Edit question editor */}
                  <div className="bg-slate-50/50 border border-slate-100 rounded-2xl p-4 space-y-3">
                    <p className="text-[10px] font-black text-slate-500 font-mono">
                      {editingQuestionIdx !== null ? `EDIT SOAL NO ${editingQuestionIdx + 1}` : "TAMBAH SOAL BARU"}
                    </p>

                    <div className="space-y-1.5">
                      <label className="text-[9px] font-bold text-slate-500 uppercase">Teks Pertanyaan</label>
                      <input
                        type="text"
                        className="w-full bg-white rounded-xl border border-slate-200 p-2 text-xs focus:border-indigo-500"
                        value={questionForm.questionText}
                        onChange={(e) => setQuestionForm({ ...questionForm, questionText: e.target.value })}
                        placeholder="e.g. Siapa penemu pilar Ethos, Pathos, Logos?"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      {questionForm.options.map((opt, oIdx) => (
                        <div key={oIdx} className="space-y-1">
                          <label className="text-[9px] font-semibold text-slate-400">Opsi {String.fromCharCode(65 + oIdx)}</label>
                          <input
                            type="text"
                            className="w-full bg-white rounded-xl border border-slate-200 p-1.5 text-xs focus:border-indigo-500"
                            value={opt}
                            onChange={(e) => {
                              const updated = [...questionForm.options];
                              updated[oIdx] = e.target.value;
                              setQuestionForm({ ...questionForm, options: updated });
                            }}
                          />
                        </div>
                      ))}
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
                      <div className="space-y-1">
                        <label className="text-[9px] font-bold text-slate-500 uppercase">Kunci Jawaban Benar</label>
                        <select
                          className="w-full bg-white rounded-xl border border-slate-200 p-1.5 text-xs focus:border-indigo-500"
                          value={questionForm.correctIndex}
                          onChange={(e) => setQuestionForm({ ...questionForm, correctIndex: Number(e.target.value) })}
                        >
                          <option value={0}>Opsi A</option>
                          <option value={1}>Opsi B</option>
                          <option value={2}>Opsi C</option>
                          <option value={3}>Opsi D</option>
                        </select>
                      </div>

                      <div className="space-y-1">
                        <label className="text-[9px] font-bold text-slate-500 uppercase">Penjelasan / Pembahasan Jawaban</label>
                        <input
                          type="text"
                          className="w-full bg-white rounded-xl border border-slate-200 p-1.5 text-xs focus:border-indigo-500"
                          value={questionForm.explanation}
                          onChange={(e) => setQuestionForm({ ...questionForm, explanation: e.target.value })}
                          placeholder="Penjelasan edukatif"
                        />
                      </div>
                    </div>

                    <div className="flex justify-end pt-1">
                      <button
                        type="button"
                        onClick={handleAddQuestion}
                        className="px-4 py-2 bg-indigo-50 text-indigo-700 hover:bg-indigo-100 rounded-xl text-[10px] font-bold cursor-pointer"
                      >
                        {editingQuestionIdx !== null ? "Selesai Edit Soal" : "Simpan Soal ke Kuis"}
                      </button>
                    </div>
                  </div>
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  {editingQuizId && (
                    <button
                      type="button"
                      onClick={() => {
                        setEditingQuizId(null);
                        setQuizForm({ title: "", description: "", active: true, order: 1, questions: [] });
                      }}
                      className="px-4 py-2 bg-slate-200 hover:bg-slate-300 text-slate-600 rounded-xl text-[10px] font-bold cursor-pointer"
                    >
                      Batal
                    </button>
                  )}
                  <button
                    type="submit"
                    className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-[10px] font-bold cursor-pointer"
                  >
                    {editingQuizId ? "Simpan Kuis" : "Tambah Kuis"}
                  </button>
                </div>
              </form>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}
