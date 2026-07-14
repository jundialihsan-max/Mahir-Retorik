import { useState } from "react";
import { Quiz, QuizQuestion } from "../types";
import LucideIcon from "./LucideIcon";
import { motion, AnimatePresence } from "motion/react";

interface QuizEvaluationsProps {
  quizzes: Quiz[];
}

export default function QuizEvaluations({ quizzes }: QuizEvaluationsProps) {
  const [selectedQuiz, setSelectedQuiz] = useState<Quiz | null>(null);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedOptionIndex, setSelectedOptionIndex] = useState<number | null>(null);
  const [isAnswered, setIsAnswered] = useState(false);
  const [score, setScore] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [showResults, setShowResults] = useState(false);

  const activeQuizzes = quizzes.filter((q) => q.active).sort((a, b) => a.order - b.order);

  const handleStartQuiz = (quiz: Quiz) => {
    setSelectedQuiz(quiz);
    setCurrentQuestionIndex(0);
    setSelectedOptionIndex(null);
    setIsAnswered(false);
    setScore(0);
    setCorrectCount(0);
    setShowResults(false);
  };

  const handleOptionClick = (idx: number) => {
    if (isAnswered) return;
    setSelectedOptionIndex(idx);
    setIsAnswered(true);

    const question = selectedQuiz!.questions[currentQuestionIndex];
    if (idx === question.correctIndex) {
      setCorrectCount((prev) => prev + 1);
    }
  };

  const handleNextQuestion = () => {
    const nextIdx = currentQuestionIndex + 1;
    if (nextIdx < selectedQuiz!.questions.length) {
      setCurrentQuestionIndex(nextIdx);
      setSelectedOptionIndex(null);
      setIsAnswered(false);
    } else {
      const finalScore = Math.round((correctCount / selectedQuiz!.questions.length) * 100);
      setScore(finalScore);
      setShowResults(true);
    }
  };

  const handleBackToQuizzes = () => {
    setSelectedQuiz(null);
  };

  if (selectedQuiz) {
    const question: QuizQuestion = selectedQuiz.questions[currentQuestionIndex];
    const totalQuestions = selectedQuiz.questions.length;

    return (
      <div className="max-w-3xl mx-auto space-y-4">
        {/* Header back */}
        <div>
          <button
            onClick={handleBackToQuizzes}
            className="flex items-center gap-2 text-xs font-bold text-[#49454f] hover:text-md-primary transition-colors cursor-pointer"
          >
            <LucideIcon name="ArrowLeft" size={14} />
            Kembali ke Daftar Kuis
          </button>
        </div>

        <AnimatePresence mode="wait">
          {!showResults ? (
            <motion.div
              key="question-box"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
              className="bg-[#fef7ff] border border-md-outline-variant rounded-2xl p-5 md:p-6 shadow-sm space-y-6"
            >
              {/* Progress */}
              <div className="flex justify-between items-center pb-3 border-b border-md-outline-variant/30">
                <div>
                  <h3 className="font-bold text-base text-[#1c1b1f] font-sans tracking-tight uppercase">
                    {selectedQuiz.title}
                  </h3>
                  <p className="text-[9px] text-[#49454f] font-mono tracking-wider font-bold">EVALUASI INTERAKTIF</p>
                </div>
                <span className="text-[10px] font-bold font-mono px-3 py-1 bg-md-primary-container text-md-on-primary-container rounded-full">
                  Pertanyaan {currentQuestionIndex + 1} dari {totalQuestions}
                </span>
              </div>

              {/* Progress bar */}
              <div className="w-full bg-md-outline-variant rounded-full h-1.5">
                <div
                  className="bg-md-primary h-1.5 rounded-full transition-all duration-300"
                  style={{ width: `${((currentQuestionIndex + 1) / totalQuestions) * 100}%` }}
                />
              </div>

              {/* Question Text */}
              <div className="space-y-3">
                <h4 className="text-sm md:text-base font-bold text-[#1c1b1f] leading-relaxed font-sans">
                  {question.questionText}
                </h4>

                {/* Options Grid */}
                <div className="grid grid-cols-1 gap-2.5">
                  {question.options.map((opt, oIdx) => {
                    let btnStyle = "border-md-outline-variant hover:border-md-primary/45 hover:bg-md-primary-container/20 text-[#1c1b1f]";
                    let checkIcon = null;

                    if (isAnswered) {
                      if (oIdx === question.correctIndex) {
                        btnStyle = "border-emerald-300 bg-emerald-50 text-emerald-950 font-bold";
                        checkIcon = <LucideIcon name="Check" className="text-emerald-600" size={14} />;
                      } else if (oIdx === selectedOptionIndex) {
                        btnStyle = "border-rose-300 bg-rose-50 text-rose-950 font-bold";
                        checkIcon = <LucideIcon name="X" className="text-rose-600" size={14} />;
                      } else {
                        btnStyle = "border-md-outline-variant/30 opacity-60 text-slate-400";
                      }
                    }

                    return (
                      <button
                        key={oIdx}
                        disabled={isAnswered}
                        onClick={() => handleOptionClick(oIdx)}
                        className={`w-full text-left p-3.5 rounded-xl border text-xs font-semibold transition-all flex items-center justify-between gap-3 cursor-pointer ${btnStyle}`}
                      >
                        <span className="flex-1">{opt}</span>
                        {checkIcon}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Explanation & Next */}
              {isAnswered && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="space-y-4 pt-4 border-t border-md-outline-variant/30"
                >
                  <div className="bg-[#fdfbff] border border-md-outline-variant rounded-xl p-4 text-xs text-[#49454f] leading-relaxed">
                    <strong className="text-[#1c1b1f] font-sans block mb-1">💡 Pembahasan:</strong>
                    {question.explanation}
                  </div>

                  <div className="flex justify-end">
                    <button
                      onClick={handleNextQuestion}
                      className="px-5 py-2.5 bg-md-primary hover:bg-md-primary-hover text-white rounded-full font-bold text-xs transition-colors cursor-pointer flex items-center gap-1.5"
                    >
                      {currentQuestionIndex + 1 < totalQuestions ? "Pertanyaan Selanjutnya" : "Lihat Hasil Kuis"}
                      <LucideIcon name="ChevronRight" size={13} />
                    </button>
                  </div>
                </motion.div>
              )}
            </motion.div>
          ) : (
            <motion.div
              key="results-box"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-[#fef7ff] border border-md-outline-variant rounded-2xl p-6 md:p-8 shadow-sm text-center space-y-5"
            >
              <div className="mx-auto w-12 h-12 bg-md-primary-container text-md-on-primary-container rounded-full flex items-center justify-center">
                <LucideIcon name="Award" size={24} />
              </div>

              <div className="space-y-1">
                <h3 className="text-xl font-bold text-[#1c1b1f] font-sans tracking-tight uppercase">Kuis Selesai!</h3>
                <p className="text-[#49454f] text-xs">Anda telah menyelesaikan kuis {selectedQuiz.title}.</p>
              </div>

              {/* Score Display */}
              <div className="bg-[#fdfbff] border border-md-outline-variant rounded-xl p-5 max-w-xs mx-auto space-y-1">
                <p className="text-[9px] font-mono font-bold text-[#49454f] uppercase tracking-wider">SKOR AKHIR</p>
                <h4 className="text-4xl font-black font-mono text-md-primary">{score}</h4>
                <p className="text-[11px] text-[#49454f]">
                  Benar <strong>{correctCount}</strong> dari <strong>{totalQuestions}</strong> pertanyaan.
                </p>
              </div>

              {/* Feedback Message */}
              <p className="text-xs font-semibold text-[#49454f] max-w-sm mx-auto italic leading-relaxed">
                {score >= 85
                  ? "Luar biasa! Retorika dan pemahaman logikamu sangat tajam. Pertahankan prestasi belajarmu!"
                  : score >= 70
                  ? "Bagus sekali! Pemahaman dasar Anda sudah kokoh, teruslah berlatih untuk mencapai tingkat mahir."
                  : "Mulai langkah belajarmu kembali dengan membaca ulasan materi, lalu coba kuis ini lagi."}
              </p>

              <div className="flex flex-wrap justify-center gap-2 pt-2">
                <button
                  onClick={() => handleStartQuiz(selectedQuiz)}
                  className="px-5 py-2.5 bg-md-primary hover:bg-md-primary-hover text-white rounded-full font-bold text-xs transition-colors cursor-pointer flex items-center gap-1.5"
                >
                  <LucideIcon name="RefreshCw" size={12} />
                  Ulangi Kuis
                </button>
                <button
                  onClick={handleBackToQuizzes}
                  className="px-5 py-2.5 bg-[#fdfbff] border border-md-outline-variant hover:bg-md-surface-variant text-[#49454f] rounded-full font-bold text-xs transition-colors cursor-pointer"
                >
                  Pilih Kuis Lain
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl md:text-2xl font-bold text-[#1c1b1f] font-sans tracking-tight">
          Kuis & Evaluasi Belajar
        </h2>
        <p className="text-xs text-[#49454f]">
          Uji pemahaman teoritis, penalaran logis, dan kecerdasan komunikasimu secara mandiri.
        </p>
      </div>

      {activeQuizzes.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {activeQuizzes.map((quiz, index) => (
            <motion.div
              key={quiz.id}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
              className="bg-[#fef7ff] border border-md-outline-variant rounded-2xl p-5 shadow-sm flex flex-col justify-between h-full"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="p-2.5 bg-md-primary-container text-md-on-primary-container rounded-xl">
                    <LucideIcon name="HelpCircle" size={18} />
                  </div>
                  <span className="text-[10px] font-bold font-mono text-[#49454f] bg-md-surface-variant border border-md-outline-variant/30 px-2.5 py-1 rounded-full">
                    {quiz.questions.length} Pertanyaan
                  </span>
                </div>

                <div className="space-y-1.5">
                  <h3 className="font-bold text-base text-[#1c1b1f] font-sans tracking-tight uppercase">{quiz.title}</h3>
                  <p className="text-xs text-[#49454f] leading-relaxed line-clamp-3">
                    {quiz.description || "Uji pemahaman materi kuis pilihan ganda secara interaktif."}
                  </p>
                </div>
              </div>

              <div className="pt-4 border-t border-md-outline-variant/30 mt-4">
                <button
                  onClick={() => handleStartQuiz(quiz)}
                  className="w-full py-2.5 bg-md-primary hover:bg-md-primary-hover text-white rounded-full font-bold text-xs transition-all shadow-sm cursor-pointer flex items-center justify-center gap-1.5"
                >
                  <LucideIcon name="Play" size={11} />
                  Mulai Kuis Sekarang
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      ) : (
        <div className="bg-md-surface-variant border border-md-outline-variant rounded-2xl p-10 text-center">
          <p className="text-xs font-semibold text-[#49454f]">Belum ada kuis evaluasi aktif saat ini.</p>
        </div>
      )}
    </div>
  );
}
