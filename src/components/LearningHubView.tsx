import { useMemo, useState } from 'react';
import { Check, CheckSquare, Clock, Search, Square } from 'lucide-react';
import { useCarbon } from '../context/CarbonContext';
import type { LearningCategory } from '../types/carbon';

const CATEGORIES: LearningCategory[] = [
  'All',
  'YouTube',
  'TikTok',
  'Instagram',
  'Facebook',
  'LinkedIn',
  'X',
  'General digital marketing',
  'Content strategy',
  'Audience development',
  'Product marketing',
  'Converting attention into customers',
];

export function LearningHubView() {
  const { state, lessons, toggleLessonComplete, toggleChecklistItem } = useCarbon();
  const [category, setCategory] = useState<LearningCategory>('All');
  const [query, setQuery] = useState('');
  const [selectedLessonId, setSelectedLessonId] = useState<string>(lessons[0]?.id ?? '');

  const filteredLessons = useMemo(() => {
    const q = query.trim().toLowerCase();
    return lessons.filter((lesson) => {
      if (category !== 'All' && lesson.category !== category) return false;
      if (q) {
        const hay = `${lesson.title} ${lesson.category} ${lesson.summary} ${lesson.recommendedFor}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [lessons, category, query]);

  const activeLesson =
    filteredLessons.find((l) => l.id === selectedLessonId) ?? filteredLessons[0] ?? null;

  const completionPct = Math.round((state.completedLessonIds.length / lessons.length) * 100);

  return (
    <div className="space-y-6">
      {/* Header + Learning Progress */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[#F1F5F9]">Social Media Learning Hub</h1>
          <p className="mt-1 text-sm text-[#94A3B8]">
            Practical, action-oriented playbooks showing what to do, why it works, and how to measure business results.
          </p>
        </div>

        <div className="rounded-xl border border-[#232B36] bg-[#12161C] px-4 py-3 min-w-[240px]">
          <div className="flex items-center justify-between text-xs">
            <span className="text-[#94A3B8]">Curriculum progress</span>
            <span className="font-mono font-semibold tabular-nums text-[#22D399]">
              {state.completedLessonIds.length}/{lessons.length} ({completionPct}%)
            </span>
          </div>
          <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[#1C232D]">
            <div
              className="h-full rounded-full bg-[#22D399] transition-all duration-200"
              style={{ width: `${completionPct}%` }}
            />
          </div>
        </div>
      </div>

      {/* Search & Categories */}
      <section className="rounded-xl border border-[#232B36] bg-[#12161C] p-4 space-y-3">
        <div className="relative max-w-md">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#94A3B8]" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search practical lessons (e.g. pre-launch, demo video, leads)..."
            aria-label="Search learning lessons"
            className="w-full rounded-lg border border-[#232B36] bg-[#0B0E11] py-2 pl-9 pr-3 text-sm text-[#F1F5F9] placeholder-[#64748B] focus:border-[#22D399] focus:outline-none"
          />
        </div>

        <div
          role="group"
          aria-label="Filter lessons by category"
          className="flex flex-wrap gap-1.5"
        >
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`rounded-md px-2.5 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                category === cat
                  ? 'bg-[#171D25] text-[#22D399] border border-[#22D399]/40'
                  : 'bg-[#0B0E11] text-[#94A3B8] border border-[#232B36] hover:text-[#F1F5F9]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </section>

      {/* Master-Detail Study View */}
      {filteredLessons.length === 0 ? (
        <div className="rounded-xl border border-[#232B36] bg-[#12161C] px-6 py-12 text-center">
          <h2 className="text-base font-semibold text-[#F1F5F9]">No lessons match your search</h2>
          <button
            type="button"
            onClick={() => {
              setCategory('All');
              setQuery('');
            }}
            className="mt-4 rounded-lg bg-[#22D399] px-4 py-2 text-xs font-semibold text-[#0B0E11]"
          >
            Show all lessons
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Lesson List */}
          <div className="lg:col-span-5 rounded-xl border border-[#232B36] bg-[#12161C] divide-y divide-[#232B36] overflow-hidden">
            {filteredLessons.map((lesson) => {
              const completed = state.completedLessonIds.includes(lesson.id);
              const isSelected = activeLesson?.id === lesson.id;
              return (
                <button
                  key={lesson.id}
                  type="button"
                  onClick={() => setSelectedLessonId(lesson.id)}
                  className={`w-full text-left p-4 transition-colors ${
                    isSelected ? 'bg-[#171D25]' : 'hover:bg-[#151B22]'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="text-xs text-[#94A3B8]">
                        <span className="text-[#38BDF8] font-medium">{lesson.category}</span>
                        <span aria-hidden="true"> · </span>
                        <span>{lesson.level}</span>
                        <span aria-hidden="true"> · </span>
                        <span className="font-mono tabular-nums">{lesson.durationMinutes} min</span>
                      </div>
                      <h2
                        className={`mt-1 text-sm font-semibold ${
                          isSelected ? 'text-[#22D399]' : 'text-[#F1F5F9]'
                        }`}
                      >
                        {lesson.title}
                      </h2>
                    </div>
                    {completed && (
                      <span
                        aria-label="Lesson completed"
                        className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-[#10241E] text-[#22D399]"
                      >
                        <Check className="h-3.5 w-3.5" />
                      </span>
                    )}
                  </div>
                  <p className="mt-1.5 text-xs text-[#94A3B8] line-clamp-2">{lesson.summary}</p>
                </button>
              );
            })}
          </div>

          {/* Active Lesson Playbook */}
          {activeLesson && (
            <article className="lg:col-span-7 rounded-xl border border-[#232B36] bg-[#12161C] p-6 space-y-6">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between border-b border-[#232B36] pb-5">
                <div>
                  <div className="flex flex-wrap items-center gap-2 text-xs text-[#94A3B8]">
                    <span className="font-medium text-[#38BDF8]">{activeLesson.category}</span>
                    <span aria-hidden="true">·</span>
                    <span>{activeLesson.level} level</span>
                    <span aria-hidden="true">·</span>
                    <span className="inline-flex items-center gap-1 font-mono tabular-nums">
                      <Clock className="h-3.5 w-3.5" />
                      {activeLesson.durationMinutes} min
                    </span>
                  </div>
                  <h2 className="mt-2 text-xl font-bold text-[#F1F5F9]">{activeLesson.title}</h2>
                  <p className="mt-2 text-sm leading-relaxed text-[#CBD5E1]">
                    {activeLesson.summary}
                  </p>
                  <div className="mt-2 text-xs text-[#94A3B8]">
                    Best for: {activeLesson.recommendedFor}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => toggleLessonComplete(activeLesson.id)}
                  className={`shrink-0 inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold whitespace-nowrap transition-colors ${
                    state.completedLessonIds.includes(activeLesson.id)
                      ? 'border border-[#22D399]/40 bg-[#10241E] text-[#22D399]'
                      : 'bg-[#22D399] text-[#0B0E11] hover:bg-[#14B881]'
                  }`}
                >
                  <Check className="h-3.5 w-3.5" />
                  <span>
                    {state.completedLessonIds.includes(activeLesson.id)
                      ? 'Completed'
                      : 'Mark Completed'}
                  </span>
                </button>
              </div>

              {/* 1. What to do */}
              <div>
                <h3 className="text-sm font-semibold text-[#F1F5F9]">01. What to do</h3>
                <ol className="mt-3 space-y-2.5 text-sm leading-relaxed text-[#CBD5E1]">
                  {activeLesson.whatToDo.map((step, idx) => (
                    <li key={step} className="flex items-start gap-3">
                      <span className="font-mono text-xs font-semibold text-[#22D399] mt-0.5 shrink-0">
                        0{idx + 1}.
                      </span>
                      <span>{step}</span>
                    </li>
                  ))}
                </ol>
              </div>

              {/* 2. Why it works */}
              <div className="border-t border-[#232B36] pt-5">
                <h3 className="text-sm font-semibold text-[#F1F5F9]">02. Why it works</h3>
                <p className="mt-2 text-sm leading-relaxed text-[#CBD5E1]">
                  {activeLesson.whyItWorks}
                </p>
              </div>

              {/* 3. How to measure the result */}
              <div className="border-t border-[#232B36] pt-5">
                <h3 className="text-sm font-semibold text-[#F1F5F9]">
                  03. How to measure the result
                </h3>
                <ul className="mt-2.5 space-y-2 text-sm text-[#CBD5E1]">
                  {activeLesson.howToMeasure.map((metric) => (
                    <li key={metric} className="flex items-start gap-2.5">
                      <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#38BDF8]" />
                      <span>{metric}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* 4. Practical action checklist */}
              <div className="border-t border-[#232B36] pt-5">
                <h3 className="text-sm font-semibold text-[#F1F5F9]">
                  04. Action checklist (saved locally)
                </h3>
                <ul className="mt-3 space-y-2">
                  {activeLesson.checklist.map((item) => {
                    const checked = state.completedChecklistIds.includes(item.id);
                    return (
                      <li key={item.id}>
                        <button
                          type="button"
                          onClick={() => toggleChecklistItem(item.id)}
                          className="flex w-full items-start gap-3 rounded-lg bg-[#0B0E11] px-3.5 py-2.5 text-left text-sm hover:bg-[#171D25] transition-colors"
                        >
                          {checked ? (
                            <CheckSquare className="h-4 w-4 shrink-0 text-[#22D399] mt-0.5" />
                          ) : (
                            <Square className="h-4 w-4 shrink-0 text-[#64748B] mt-0.5" />
                          )}
                          <span className={checked ? 'text-[#94A3B8] line-through' : 'text-[#E2E8F0]'}>
                            {item.text}
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>
            </article>
          )}
        </div>
      )}
    </div>
  );
}
