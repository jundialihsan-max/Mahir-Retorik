import { Material } from "../types";
import ReactMarkdown from "react-markdown";
import LucideIcon from "./LucideIcon";
import SpeechPractice from "./SpeechPractice";
import { motion } from "motion/react";

interface MaterialDetailProps {
  material: Material;
  categoryName: string;
  onBack: () => void;
}

export default function MaterialDetail({ material, categoryName, onBack }: MaterialDetailProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -15 }}
      className="max-w-4xl mx-auto space-y-8"
    >
      {/* Back button */}
      <div>
        <button
          onClick={onBack}
          className="flex items-center gap-2 text-xs font-bold text-[#49454f] hover:text-md-primary transition-colors group cursor-pointer"
        >
          <LucideIcon
            name="ArrowLeft"
            size={14}
            className="group-hover:-translate-x-1 transition-transform"
          />
          Kembali ke Materi
        </button>
      </div>

      {/* Hero header */}
      <div className="bg-md-dark-purple text-white rounded-2xl p-6 md:p-8 shadow-md relative overflow-hidden">
        {/* Subtle background glow */}
        <div className="absolute -top-10 -right-10 w-40 h-40 bg-md-primary rounded-full blur-3xl opacity-20" />
        <div className="absolute -bottom-10 -left-10 w-40 h-40 bg-md-secondary-container rounded-full blur-3xl opacity-15" />

        <div className="relative z-10 space-y-3">
          <div className="flex flex-wrap gap-2 items-center">
            <span className="text-[9px] font-extrabold uppercase tracking-wider bg-white/20 text-md-primary-container px-2.5 py-0.5 rounded-full border border-white/10">
              Kelas {material.level}
            </span>
            <span className="text-xs font-semibold text-md-primary-container">
              {categoryName}
            </span>
          </div>

          <h1 className="text-xl md:text-3xl font-bold font-sans leading-tight tracking-tight text-white uppercase">
            {material.title}
          </h1>
        </div>
      </div>

      {/* Main content split */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        {/* Left main: material theory text */}
        <div className="lg:col-span-2 bg-md-surface border border-md-outline-variant rounded-2xl p-5 md:p-6 shadow-sm">
          <div className="flex items-center gap-2 pb-3 mb-4 border-b border-md-outline-variant/30">
            <LucideIcon name="BookOpen" className="text-md-primary" size={16} />
            <h3 className="font-bold text-base text-[#1c1b1f] font-sans">Materi Utama</h3>
          </div>

          {/* Theory Text */}
          <div className="prose prose-slate prose-xs md:prose-sm max-w-none text-[#49454f] leading-relaxed space-y-3">
            <ReactMarkdown>{material.content}</ReactMarkdown>
          </div>
        </div>

        {/* Right side: Studi Kasus */}
        {material.caseStudy && (
          <div className="bg-[#fef7ff] border border-md-outline-variant rounded-2xl p-5 shadow-sm space-y-4">
            <div className="flex items-center gap-2 pb-2.5 border-b border-md-outline-variant/30">
              <div className="p-2 bg-md-secondary-container text-md-on-secondary-container rounded-xl">
                <LucideIcon name="Compass" size={16} />
              </div>
              <div>
                <h4 className="font-bold text-[#1c1b1f] text-sm font-sans leading-none">Studi Kasus</h4>
                <span className="text-[9px] text-[#49454f] font-mono tracking-wider uppercase font-bold">Analisis Praktis</span>
              </div>
            </div>

            <p className="text-xs text-[#49454f] leading-relaxed italic">
              "{material.caseStudy}"
            </p>

            <div className="bg-md-primary-container/40 border border-md-primary-container text-md-on-primary-container rounded-xl p-3.5 text-xs leading-relaxed">
              <strong>💡 Panduan Analisis:</strong> Cobalah pikirkan bagaimana menyelesaikannya menggunakan adab komunikasi islami, kejelasan logika, dan penguasaan emosi penonton.
            </div>
          </div>
        )}
      </div>

      {/* Speech practice evaluation stage */}
      <SpeechPractice material={material} />
    </motion.div>
  );
}
