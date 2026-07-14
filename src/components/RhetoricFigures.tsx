import { RhetoricFigure } from "../types";
import LucideIcon from "./LucideIcon";
import { motion } from "motion/react";

interface RhetoricFiguresProps {
  figures: RhetoricFigure[];
}

export default function RhetoricFigures({ figures }: RhetoricFiguresProps) {
  const activeFigures = figures.filter((f) => f.active).sort((a, b) => a.order - b.order);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl md:text-2xl font-bold text-[#1c1b1f] font-sans tracking-tight">
          Tokoh & Orator Retorika Dunia
        </h2>
        <p className="text-xs text-[#49454f]">
          Ambil keteladanan, gaya berbicara, dan hikmah pemikiran dari para master retorika sepanjang sejarah.
        </p>
      </div>

      {activeFigures.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {activeFigures.map((fig, index) => (
            <motion.div
              key={fig.id}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
              className="bg-[#fef7ff] border border-md-outline-variant rounded-2xl overflow-hidden shadow-xs hover:shadow-md transition-all flex flex-col h-full"
            >
              {/* Avatar/header decoration */}
              <div className="bg-md-dark-purple p-5 text-white relative overflow-hidden">
                <div className="absolute -bottom-10 -right-10 w-24 h-24 bg-md-primary rounded-full blur-2xl opacity-45" />
                <span className="text-[9px] font-bold uppercase tracking-widest text-md-primary-container font-mono block mb-1">
                  {fig.era}
                </span>
                <h3 className="font-bold text-lg font-sans tracking-tight text-white uppercase">{fig.name}</h3>
              </div>

              {/* Body */}
              <div className="p-4 flex-1 flex flex-col justify-between space-y-4">
                <div className="space-y-3">
                  {/* Quote */}
                  <div className="border-l-2 border-md-primary pl-3 py-1 bg-md-primary-container/20 rounded-r-lg italic text-xs text-md-on-primary-container font-sans leading-relaxed">
                    "{fig.famousQuote}"
                  </div>

                  {/* Biography */}
                  <div className="space-y-1">
                    <span className="text-[9px] font-bold font-mono tracking-wider text-slate-400 uppercase">Biografi Singkat</span>
                    <p className="text-xs text-[#49454f] leading-relaxed">{fig.biography}</p>
                  </div>

                  {/* Key teachings */}
                  <div className="space-y-1 pt-1">
                    <span className="text-[9px] font-bold font-mono tracking-wider text-slate-400 uppercase">Ajaran & Gaya Retorika</span>
                    <div className="text-xs text-[#49454f] leading-relaxed space-y-1 font-sans">
                      {fig.keyTeachings.split("\n").map((line, lIdx) => (
                        <p key={lIdx} className="flex items-start gap-1">
                          <span className="text-md-primary font-bold">•</span>
                          <span>{line.replace(/^\*\s*/, "")}</span>
                        </p>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="pt-3 border-t border-md-outline-variant/30 flex items-center gap-1.5 text-md-primary font-bold text-[10px] uppercase">
                  <LucideIcon name="Sparkles" size={11} />
                  <span>Inspirasi Pemimpin Masa Depan</span>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      ) : (
        <div className="bg-md-surface-variant border border-md-outline-variant rounded-2xl p-10 text-center">
          <p className="text-xs font-semibold text-[#49454f]">Belum ada profil tokoh aktif saat ini.</p>
        </div>
      )}
    </div>
  );
}
