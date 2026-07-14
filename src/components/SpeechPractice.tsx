import { useState } from "react";
import { Material, SpeechEvaluation } from "../types";
import LucideIcon from "./LucideIcon";
import { motion, AnimatePresence } from "motion/react";

interface SpeechPracticeProps {
  material: Material;
}

const PUBLIC_SPEAKING_TIPS = [
  "Ethos: Bicara dengan jujur dan tunjukkan karakter terbaikmu. Integritas adalah kunci utama dipercaya.",
  "Pathos: Sentuh perasaan pendengarmu melalui kisah nyata atau metafora yang hangat.",
  "Logos: Berikan data, fakta, atau logika yang masuk akal agar argumenmu kokoh.",
  "Kuasai pembukaan pidato Anda dalam 15 detik pertama dengan Hook menarik seperti pertanyaan retoris.",
  "Atur napas Anda menggunakan teknik Box Breathing (4-4-4) sebelum melangkah maju berbicara."
];

export default function SpeechPractice({ material }: SpeechPracticeProps) {
  const [speechText, setSpeechText] = useState("");
  const [loading, setLoading] = useState(false);
  const [evaluation, setEvaluation] = useState<SpeechEvaluation | null>(null);
  const [tipIndex, setTipIndex] = useState(0);

  const rotateTip = () => {
    setTipIndex((prev) => (prev + 1) % PUBLIC_SPEAKING_TIPS.length);
  };

  const handleEvaluate = async () => {
    if (!speechText.trim() || speechText.trim().length < 5) {
      alert("Silakan tulis pidato Anda terlebih dahulu (minimal 5 karakter).");
      return;
    }

    setLoading(true);
    setEvaluation(null);
    const interval = setInterval(rotateTip, 4000);

    try {
      const response = await fetch("/api/evaluate-speech", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          materialTitle: material.title,
          exerciseText: material.practicalExercise,
          userSpeechText: speechText,
        }),
      });

      if (!response.ok) {
        throw new Error("Gagal mengevaluasi pidato.");
      }

      const result = await response.json();
      setEvaluation(result);
    } catch (err: any) {
      console.error(err);
      alert("Maaf, terjadi kesalahan saat mengevaluasi pidato. Silakan coba lagi.");
    } finally {
      clearInterval(interval);
      setLoading(false);
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 85) return "text-[#1d192b] bg-[#e8def8] border-[#cac4d0]";
    if (score >= 70) return "text-md-on-primary-container bg-md-primary-container border-md-primary-container/60";
    return "text-amber-900 bg-amber-50 border-amber-200";
  };

  return (
    <div id="speech-practice-card" className="bg-[#fef7ff] border border-md-outline-variant rounded-2xl p-5 shadow-sm mt-6">
      <div className="flex items-center gap-3 mb-4">
        <div className="p-2.5 bg-md-primary-container text-md-on-primary-container rounded-xl">
          <LucideIcon name="Mic" size={20} />
        </div>
        <div>
          <h4 className="font-bold text-base text-[#1c1b1f] font-sans tracking-tight">
            AI Speech Coach & Praktik Mandiri
          </h4>
          <p className="text-[10px] text-[#49454f] font-mono tracking-wider uppercase font-bold">PRAKTIK NYATA & SIMULASI BERBICARA</p>
        </div>
      </div>

      <div className="bg-md-secondary-container/50 border border-md-outline-variant rounded-xl p-4 mb-5">
        <h5 className="font-bold text-xs text-md-on-secondary-container mb-1 flex items-center gap-1.5 uppercase tracking-wider">
          <LucideIcon name="Award" size={14} /> Tugas Praktik:
        </h5>
        <p className="text-xs text-md-on-secondary-container leading-relaxed italic">
          "{material.practicalExercise || "Latih kemampuan bicaramu dengan menceritakan inti materi ini secara lugas."}"
        </p>
      </div>

      <div className="space-y-3">
        <label className="block text-xs font-bold text-[#49454f] uppercase tracking-wide">
          Ketik atau diktekan pidato/jawaban Anda di sini:
        </label>
        <textarea
          id="speech-textarea"
          rows={5}
          className="w-full bg-md-surface rounded-xl border border-md-outline-variant p-3.5 text-xs focus:border-md-primary focus:ring-1 focus:ring-md-primary transition-colors shadow-inner text-[#1c1b1f]"
          placeholder="Tuliskan naskah pidato atau jawaban latihan bicaramu di sini... Tunjukkan Ethos, Pathos, dan Logos terbaikmu!"
          value={speechText}
          onChange={(e) => setSpeechText(e.target.value)}
          disabled={loading}
        />

        <div className="flex flex-wrap gap-2 justify-between items-center">
          <p className="text-[10px] text-slate-400 font-mono">
            Jumlah Karakter: {speechText.length}
          </p>
          <button
            id="evaluate-speech-btn"
            onClick={handleEvaluate}
            disabled={loading || !speechText.trim()}
            className="flex items-center gap-2 px-5 py-2.5 bg-md-primary hover:bg-md-primary-hover disabled:bg-md-outline-variant disabled:text-slate-400 text-white rounded-full font-bold text-xs transition-all shadow-sm cursor-pointer"
          >
            {loading ? (
              <>
                <LucideIcon name="RefreshCw" size={13} className="animate-spin" />
                Mengevaluasi...
              </>
            ) : (
              <>
                <LucideIcon name="Sparkles" size={13} />
                Evaluasi Pidato dengan AI
              </>
            )}
          </button>
        </div>
      </div>

      <AnimatePresence mode="wait">
        {loading && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="bg-md-primary-container/30 border border-md-primary-container/60 rounded-xl p-4 mt-4 text-center"
          >
            <div className="flex justify-center mb-2">
              <div className="animate-bounce p-1.5 bg-md-primary-container text-md-on-primary-container rounded-full">
                <LucideIcon name="Lightbulb" size={18} />
              </div>
            </div>
            <p className="text-[9px] font-mono font-bold text-md-on-primary-container tracking-wider mb-1 uppercase">TIPS RETORIKA HARIAN</p>
            <motion.p
              key={tipIndex}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="text-xs font-semibold text-md-on-primary-container/90 px-4 leading-relaxed"
            >
              {PUBLIC_SPEAKING_TIPS[tipIndex]}
            </motion.p>
          </motion.div>
        )}

        {evaluation && (
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            className="border border-md-outline-variant bg-[#fdfbff] rounded-xl p-4 md:p-5 mt-6 space-y-4"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-md-outline-variant/30">
              <div>
                <h5 className="font-bold text-sm text-[#1c1b1f] font-sans tracking-tight uppercase">
                  Ulasan AI Public Speaking Coach
                </h5>
                <p className="text-[10px] text-slate-400 font-mono">Selesai dianalisis secara real-time</p>
              </div>
              <div className={`flex items-center gap-2 border px-3 py-1.5 rounded-full ${getScoreColor(evaluation.score)}`}>
                <span className="text-[10px] font-mono font-bold uppercase">Skor</span>
                <span className="text-xl font-black font-mono">{evaluation.score}</span>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-md-surface rounded-xl p-4 border border-md-outline-variant/60 shadow-xs">
                <h6 className="font-bold text-xs text-[#1c1b1f] flex items-center gap-1.5 mb-1.5 uppercase">
                  <LucideIcon name="Compass" size={14} className="text-md-primary" />
                  Struktur Pidato
                </h6>
                <p className="text-xs text-[#49454f] leading-relaxed">
                  {evaluation.structureFeedback}
                </p>
              </div>

              <div className="bg-md-surface rounded-xl p-4 border border-md-outline-variant/60 shadow-xs">
                <h6 className="font-bold text-xs text-[#1c1b1f] flex items-center gap-1.5 mb-1.5 uppercase">
                  <LucideIcon name="Activity" size={14} className="text-md-primary" />
                  Pilar Retorika (Ethos, Pathos, Logos)
                </h6>
                <p className="text-xs text-[#49454f] leading-relaxed">
                  {evaluation.rhetoricFeedback}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-md-surface rounded-xl p-4 border border-md-outline-variant/60 shadow-xs">
                <h6 className="font-bold text-xs text-emerald-800 flex items-center gap-1.5 mb-1.5 uppercase">
                  <LucideIcon name="Check" size={14} className="text-emerald-600" />
                  Kekuatan Pidato Anda
                </h6>
                <ul className="space-y-1">
                  {evaluation.strengths.map((str, idx) => (
                    <li key={idx} className="text-xs text-[#49454f] flex items-start gap-1.5">
                      <span className="text-emerald-500">•</span>
                      <span>{str}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="bg-md-surface rounded-xl p-4 border border-md-outline-variant/60 shadow-xs">
                <h6 className="font-bold text-xs text-amber-800 flex items-center gap-1.5 mb-1.5 uppercase">
                  <LucideIcon name="Lightbulb" size={14} className="text-amber-600" />
                  Saran Penyempurnaan
                </h6>
                <ul className="space-y-1">
                  {evaluation.suggestions.map((sug, idx) => (
                    <li key={idx} className="text-xs text-[#49454f] flex items-start gap-1.5">
                      <span className="text-amber-500">•</span>
                      <span>{sug}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="bg-md-secondary-container/40 border border-md-secondary-container rounded-xl p-4 text-center">
              <p className="text-xs text-md-on-secondary-container italic font-medium leading-relaxed">
                "{evaluation.fullReview}"
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
