import { useState } from "react";
import { Material, Category } from "../types";
import LucideIcon from "./LucideIcon";
import { motion } from "motion/react";

interface MaterialListProps {
  categories: Category[];
  materials: Material[];
  onSelectMaterial: (material: Material) => void;
}

export default function MaterialList({ categories, materials, onSelectMaterial }: MaterialListProps) {
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>(
    categories.length > 0 ? categories[0].id : ""
  );

  // Filter active categories and materials
  const activeCategories = categories.filter((c) => c.active).sort((a, b) => a.order - b.order);
  const activeMaterials = materials
    .filter((m) => m.active && m.categoryId === selectedCategoryId)
    .sort((a, b) => a.order - b.order);

  // Map icons or badges for levels
  const getLevelBadge = (level: string) => {
    switch (level) {
      case "VII":
        return "bg-md-primary-container text-md-on-primary-container border-md-outline/20";
      case "VIII":
        return "bg-md-secondary-container text-md-on-secondary-container border-md-outline/20";
      case "IX":
        return "bg-md-dark-purple/10 text-md-dark-purple border-md-outline/20";
      default:
        return "bg-md-surface-variant text-[#49454f] border-md-outline-variant";
    }
  };

  return (
    <div className="space-y-6">
      {/* Category selector / Tabs */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl md:text-2xl font-bold text-[#1c1b1f] font-sans tracking-tight">
            Materi Belajar Interaktif
          </h2>
          <p className="text-xs text-[#49454f]">Pilihlah jenjang kelas Anda untuk mulai belajar retorika secara bertahap.</p>
        </div>
      </div>

      <div className="flex flex-wrap gap-2 pb-2 border-b border-md-outline-variant">
        {activeCategories.map((cat) => (
          <button
            key={cat.id}
            onClick={() => setSelectedCategoryId(cat.id)}
            className={`px-4 py-2 rounded-full text-xs font-bold transition-all duration-200 cursor-pointer ${
              selectedCategoryId === cat.id
                ? "bg-md-primary text-white shadow-sm"
                : "bg-md-surface border border-md-outline-variant text-[#49454f] hover:bg-md-surface-variant"
            }`}
          >
            {cat.name}
          </button>
        ))}
      </div>

      {/* Materials grid or list */}
      {activeMaterials.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {activeMaterials.map((material, index) => (
            <motion.div
              key={material.id}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
              onClick={() => onSelectMaterial(material)}
              className="bg-[#fef7ff] border border-md-outline-variant rounded-2xl p-5 hover:shadow-md hover:border-md-primary/40 transition-all cursor-pointer flex flex-col justify-between group h-full relative overflow-hidden"
            >
              <div className="space-y-3">
                <div className="flex justify-between items-start">
                  <span className={`text-[9px] font-extrabold px-2.5 py-0.5 rounded-full border ${getLevelBadge(material.level)}`}>
                    KELAS {material.level}
                  </span>
                  <span className="text-[10px] text-slate-400 font-mono">Modul {material.order}</span>
                </div>

                <div className="space-y-1.5">
                  <h3 className="font-bold text-base text-[#1c1b1f] font-sans tracking-tight group-hover:text-md-primary transition-colors line-clamp-2">
                    {material.title}
                  </h3>
                  <p className="text-xs text-[#49454f] line-clamp-3 leading-relaxed">
                    {material.content.replace(/[#*`$\\]/g, "").slice(0, 140)}...
                  </p>
                </div>
              </div>

              <div className="pt-4 flex items-center justify-between border-t border-md-outline-variant/30 mt-4 text-md-primary font-bold text-xs">
                <span className="flex items-center gap-1.5 group-hover:underline">
                  <LucideIcon name="BookOpen" size={13} />
                  Mulai Belajar
                </span>
                <LucideIcon
                  name="ChevronRight"
                  size={13}
                  className="transform group-hover:translate-x-1 transition-transform text-md-primary/60"
                />
              </div>
            </motion.div>
          ))}
        </div>
      ) : (
        <div className="bg-md-surface-variant border border-md-outline-variant rounded-2xl p-10 text-center">
          <div className="p-2.5 bg-md-primary/10 text-md-primary rounded-full w-10 h-10 mx-auto flex items-center justify-center mb-3">
            <LucideIcon name="BookOpen" size={20} />
          </div>
          <p className="text-xs font-semibold text-[#49454f]">Belum ada materi aktif di kategori ini.</p>
        </div>
      )}
    </div>
  );
}
