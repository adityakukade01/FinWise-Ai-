import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Circle,
  Search,
  Sparkles,
} from 'lucide-react';
import { useFinance } from '../context/FinanceContext';
import { LESSONS, LessonItem } from '../data/learnData';
import { LessonIllustration } from '../components/LessonIllustration';

const CATEGORIES = ['All', 'Foundations', 'Stock Market', 'Funds & SIP', 'Safety & Habits'] as const;

export const Learn: React.FC = () => {
  const { state, toggleLessonComplete, recordQuizResult } = useFinance();

  const [selectedCategory, setSelectedCategory] = useState<(typeof CATEGORIES)[number]>('All');
  const [query, setQuery] = useState('');
  const [activeLesson, setActiveLesson] = useState<LessonItem | null>(null);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [quizSubmitted, setQuizSubmitted] = useState(false);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return LESSONS.filter((l) => {
      if (selectedCategory !== 'All' && l.category !== selectedCategory) return false;
      if (q) {
        return `${l.title} ${l.summary} ${l.category}`.toLowerCase().includes(q);
      }
      return true;
    });
  }, [selectedCategory, query]);

  const completedCount = state.completedLessons.length;
  const pct = Math.round((completedCount / LESSONS.length) * 100);

  const openLesson = (lesson: LessonItem) => {
    setActiveLesson(lesson);
    setSelectedOption(null);
    setQuizSubmitted(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubmitQuiz = () => {
    if (!activeLesson || selectedOption === null) return;
    setQuizSubmitted(true);
    const passed = selectedOption === activeLesson.quiz.correctIndex;
    recordQuizResult(activeLesson.id, passed);
  };

  if (activeLesson) {
    const isCompleted = state.completedLessons.includes(activeLesson.id);
    const isCorrect =
      quizSubmitted && selectedOption === activeLesson.quiz.correctIndex;

    return (
      <div className="space-y-6 max-w-3xl">
        <button
          type="button"
          onClick={() => setActiveLesson(null)}
          className="min-h-[44px] px-3.5 -ml-2 rounded-xl text-sm font-medium text-[#CBD5E1] hover:text-white hover:bg-white/[0.06] inline-flex items-center gap-2 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to all lessons
        </button>

        <article className="glass-card p-5 sm:p-7 space-y-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="space-y-1.5">
              <p className="text-xs text-[#94A3B8]">
                {activeLesson.category} · {activeLesson.readMinutes} min read
              </p>
              <h1 className="text-2xl sm:text-3xl font-bold text-[#F8FAFC] text-balance">
                {activeLesson.title}
              </h1>
            </div>
            <button
              type="button"
              onClick={() => toggleLessonComplete(activeLesson.id)}
              className={`min-h-[42px] px-4 rounded-xl text-xs font-semibold inline-flex items-center gap-2 border transition-colors whitespace-nowrap ${
                isCompleted
                  ? 'bg-[#34D399]/18 border-[#34D399]/35 text-[#34D399]'
                  : 'bg-white/[0.06] border-white/[0.12] text-[#CBD5E1] hover:bg-white/[0.12]'
              }`}
            >
              {isCompleted ? (
                <>
                  <CheckCircle2 className="w-4 h-4" />
                  Completed
                </>
              ) : (
                <>
                  <Circle className="w-4 h-4" />
                  Mark Complete
                </>
              )}
            </button>
          </div>

          <LessonIllustration lessonId={activeLesson.id} />

          <div className="space-y-3">
            <h2 className="text-base font-semibold text-[#F8FAFC]">Simple Explanation</h2>
            {activeLesson.explanation.map((para) => (
              <p key={para} className="text-sm sm:text-[15px] text-[#CBD5E1] leading-relaxed">
                {para}
              </p>
            ))}
          </div>

          <div className="rounded-2xl bg-[#38BDF8]/[0.08] border border-[#38BDF8]/25 p-5 space-y-1.5">
            <p className="text-xs font-semibold text-[#38BDF8] inline-flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" />
              Indian Example: {activeLesson.indianExample.title}
            </p>
            <p className="text-sm text-[#E2E8F0] leading-relaxed">
              {activeLesson.indianExample.body}
            </p>
          </div>

          <div className="space-y-2.5">
            <h2 className="text-base font-semibold text-[#F8FAFC]">Key Takeaways</h2>
            <ul className="space-y-2">
              {activeLesson.takeaways.map((tip) => (
                <li
                  key={tip}
                  className="text-sm text-[#CBD5E1] flex items-start gap-2.5"
                >
                  <CheckCircle2 className="w-4 h-4 text-[#2DD4BF] shrink-0 mt-0.5" />
                  <span>{tip}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Interactive Short Quiz */}
          <div className="pt-5 border-t border-white/[0.1] space-y-4">
            <h2 className="text-base font-semibold text-[#F8FAFC]">Quick Check</h2>
            <p className="text-sm text-[#E2E8F0]">{activeLesson.quiz.question}</p>

            <div className="space-y-2">
              {activeLesson.quiz.options.map((opt, idx) => {
                const picked = selectedOption === idx;
                const correctChoice = idx === activeLesson.quiz.correctIndex;
                let style =
                  'bg-white/[0.04] border-white/[0.1] text-[#CBD5E1] hover:bg-white/[0.09]';
                if (quizSubmitted && correctChoice) {
                  style = 'bg-[#34D399]/18 border-[#34D399]/45 text-[#F8FAFC]';
                } else if (quizSubmitted && picked && !correctChoice) {
                  style = 'bg-rose-500/15 border-rose-500/40 text-rose-200';
                } else if (picked) {
                  style = 'bg-[#38BDF8]/18 border-[#38BDF8]/45 text-[#F8FAFC]';
                }

                return (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => {
                      setSelectedOption(idx);
                      setQuizSubmitted(false);
                    }}
                    className={`w-full min-h-[46px] px-4 py-3 rounded-xl border text-left text-sm transition-colors ${style}`}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>

            {quizSubmitted && (
              <div
                className={`rounded-xl p-4 text-xs sm:text-sm leading-relaxed ${
                  isCorrect
                    ? 'bg-[#34D399]/12 border border-[#34D399]/30 text-[#A7F3D0]'
                    : 'bg-amber-500/12 border border-amber-500/30 text-amber-200'
                }`}
              >
                <strong className="block mb-1">
                  {isCorrect ? 'Spot on!' : 'Good try — here is the key idea:'}
                </strong>
                {activeLesson.quiz.explanation}
              </div>
            )}

            <button
              type="button"
              onClick={handleSubmitQuiz}
              disabled={selectedOption === null}
              className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#38BDF8] hover:bg-[#5ccbfa] text-[#071426] text-sm font-semibold transition-colors disabled:opacity-40"
            >
              Check Answer
            </button>
          </div>
        </article>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-[#F8FAFC]">
            Learn Finance from Zero
          </h1>
          <p className="text-xs sm:text-sm text-[#94A3B8]">
            14 bite-sized guides with Indian examples, illustrations, and quick quizzes
          </p>
        </div>
        <div className="glass-card px-4 py-2.5 text-xs flex items-center gap-3 shrink-0">
          <span className="text-[#94A3B8]">Completed</span>
          <span className="font-bold text-[#2DD4BF] tabular-nums">
            {completedCount} / {LESSONS.length} ({pct}%)
          </span>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="h-2.5 rounded-full bg-white/[0.08] overflow-hidden">
        <div
          className="h-full rounded-full bg-gradient-to-r from-[#38BDF8] via-[#2DD4BF] to-[#34D399] transition-all duration-300"
          style={{ width: `${pct}%` }}
        />
      </div>

      {/* Search & Category Tabs */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`min-h-[40px] px-3.5 rounded-xl text-xs font-medium whitespace-nowrap transition-colors shrink-0 ${
                selectedCategory === cat
                  ? 'bg-[#38BDF8]/20 text-[#38BDF8] border border-[#38BDF8]/35'
                  : 'bg-white/[0.05] text-[#94A3B8] hover:text-white border border-white/[0.08]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="relative md:w-64 shrink-0">
          <Search className="w-4 h-4 text-[#94A3B8] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search topics..."
            className="w-full min-h-[42px] pl-9 pr-3 glass-input text-sm"
          />
        </div>
      </div>

      {/* Lessons Grid */}
      {filtered.length === 0 ? (
        <div className="glass-card p-10 text-center text-sm text-[#94A3B8]">
          No lessons match your search.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map((lesson) => {
            const done = state.completedLessons.includes(lesson.id);
            return (
              <div
                key={lesson.id}
                className="glass-card p-4 flex flex-col gap-3 hover:border-[#38BDF8]/30 transition-colors"
              >
                <button
                  type="button"
                  onClick={() => openLesson(lesson)}
                  className="text-left space-y-3 flex-1 flex flex-col"
                >
                  <LessonIllustration lessonId={lesson.id} compact />
                  <div className="space-y-1 flex-1">
                    <p className="text-[11px] text-[#94A3B8]">
                      {lesson.category} · {lesson.readMinutes} min read
                    </p>
                    <h2 className="text-base font-semibold text-[#F8FAFC]">
                      {lesson.title}
                    </h2>
                    <p className="text-xs text-[#94A3B8] leading-relaxed">
                      {lesson.summary}
                    </p>
                  </div>
                </button>

                <div className="pt-2 border-t border-white/[0.07] flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => toggleLessonComplete(lesson.id)}
                    className={`min-h-[38px] text-xs font-medium inline-flex items-center gap-1.5 transition-colors ${
                      done ? 'text-[#34D399]' : 'text-[#94A3B8] hover:text-white'
                    }`}
                  >
                    {done ? (
                      <CheckCircle2 className="w-4 h-4" />
                    ) : (
                      <Circle className="w-4 h-4" />
                    )}
                    {done ? 'Done' : 'Mark done'}
                  </button>

                  <button
                    type="button"
                    onClick={() => openLesson(lesson)}
                    className="min-h-[38px] px-3 rounded-lg bg-[#38BDF8]/12 hover:bg-[#38BDF8]/22 text-xs font-semibold text-[#38BDF8] transition-colors"
                  >
                    Read &amp; Quiz
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default Learn;
