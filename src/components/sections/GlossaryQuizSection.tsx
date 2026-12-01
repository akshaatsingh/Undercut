"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { BookOpen, CheckCircle2, HelpCircle, RotateCcw, Search, XCircle } from "lucide-react";
import { GLOSSARY_QUIZ_DATA } from "@/lib/data";
import { useScrollContext } from "@/components/layout/ScrollProvider";

gsap.registerPlugin(ScrollTrigger);

export function GlossaryQuizSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState<string>("All");

  // Quiz state
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const { setActiveSectionId } = useScrollContext();

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: el,
        start: "top 60%",
        end: "bottom 40%",
        onEnter: () => setActiveSectionId("glossary-quiz"),
        onEnterBack: () => setActiveSectionId("glossary-quiz"),
      });
    }, sectionRef);

    return () => ctx.revert();
  }, [setActiveSectionId]);

  const categories = ["All", "Strategy", "Aerodynamics", "Regulations", "Operations"];

  const filteredGlossary = useMemo(() => {
    const q = search.trim().toLowerCase();
    return GLOSSARY_QUIZ_DATA.glossary.filter((item) => {
      const matchesCat = category === "All" || item.category === category;
      const matchesQuery =
        !q ||
        item.term.toLowerCase().includes(q) ||
        item.definition.toLowerCase().includes(q);
      return matchesCat && matchesQuery;
    });
  }, [search, category]);

  const quiz = GLOSSARY_QUIZ_DATA.quiz;
  const answeredCount = Object.keys(answers).length;
  const correctCount = quiz.filter(
    (q) => answers[q.id] === q.correctIndex
  ).length;

  return (
    <section
      id="glossary-quiz"
      ref={sectionRef}
      aria-label="F1 Glossary and Interactive Quiz"
      className="relative border-t border-white/10 bg-[#050505] py-24 sm:py-32"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        {/* Glossary */}
        <div>
          <span className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.2em] text-[var(--accent-f1)]">
            <BookOpen className="h-3.5 w-3.5" />
            Paddock Glossary &amp; Knowledge Check
          </span>
          <h2 className="mt-2 font-display text-3xl font-bold tracking-[-0.03em] text-white sm:text-5xl">
            Speak Like a Race Engineer.
          </h2>

          <div className="mt-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div className="relative flex-1 max-w-md">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search terms (e.g. undercut, dirty air, parc fermé)..."
                aria-label="Search Formula 1 glossary"
                className="w-full rounded-full border border-white/15 bg-white/[0.04] py-2.5 pl-10 pr-4 text-sm text-white placeholder:text-zinc-500 focus:border-[var(--accent-f1)] focus:outline-none"
              />
            </div>

            <div className="flex flex-wrap gap-2">
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`rounded-full border px-3.5 py-1.5 font-mono text-xs transition ${
                    category === cat
                      ? "border-[var(--accent-f1)] bg-[var(--accent-f1)] text-white"
                      : "border-white/10 bg-white/[0.03] text-zinc-400 hover:text-white"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
            {filteredGlossary.map((item) => (
              <div key={item.term} className="glass-card rounded-2xl p-4">
                <span className="font-mono text-[10px] uppercase tracking-wider text-[var(--accent-f1)]">
                  {item.category}
                </span>
                <h3 className="mt-1 font-display text-base font-bold text-white">
                  {item.term}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-zinc-400">
                  {item.definition}
                </p>
              </div>
            ))}
            {filteredGlossary.length === 0 && (
              <p className="col-span-full rounded-2xl border border-white/10 p-6 text-center text-sm text-zinc-400">
                No glossary terms matched &ldquo;{search}&rdquo;.
              </p>
            )}
          </div>
        </div>

        {/* Interactive Quiz */}
        <div className="glass-card mt-16 rounded-3xl p-6 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-5">
            <div>
              <span className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.2em] text-[var(--accent-f1)]">
                <HelpCircle className="h-3.5 w-3.5" />
                Pitwall Final Exam
              </span>
              <h3 className="mt-1 font-display text-2xl font-bold text-white">
                Test Your F1 Telemetry IQ
              </h3>
            </div>

            <div className="flex items-center gap-3">
              <span className="rounded-full border border-white/15 bg-white/[0.04] px-4 py-1.5 font-mono text-xs text-white">
                Score: <strong>{correctCount}</strong> / {quiz.length}
              </span>
              {answeredCount > 0 && (
                <button
                  type="button"
                  onClick={() => setAnswers({})}
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/15 px-3 py-1.5 font-mono text-xs text-zinc-300 transition hover:border-white/35 hover:text-white"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Reset
                </button>
              )}
            </div>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2">
            {quiz.map((q, qIdx) => {
              const chosen = answers[q.id];
              const isAnswered = chosen !== undefined;
              return (
                <div
                  key={q.id}
                  className="rounded-2xl border border-white/10 bg-white/[0.02] p-5"
                >
                  <p className="font-mono text-[11px] text-[var(--accent-f1)]">
                    Question {String(qIdx + 1).padStart(2, "0")}
                  </p>
                  <h4 className="mt-1 font-display text-base font-semibold text-white">
                    {q.question}
                  </h4>

                  <div className="mt-3 space-y-2">
                    {q.options.map((opt, oIdx) => {
                      const isThisChosen = chosen === oIdx;
                      const isCorrectOpt = q.correctIndex === oIdx;

                      let btnStyle =
                        "border-white/10 bg-white/[0.03] text-zinc-300 hover:border-white/25 hover:text-white";
                      if (isAnswered) {
                        if (isCorrectOpt) {
                          btnStyle =
                            "border-emerald-500/60 bg-emerald-500/15 text-emerald-200";
                        } else if (isThisChosen) {
                          btnStyle =
                            "border-[#E10600]/60 bg-[#E10600]/15 text-red-200";
                        } else {
                          btnStyle =
                            "border-white/5 bg-white/[0.01] text-zinc-500";
                        }
                      }

                      return (
                        <button
                          key={opt}
                          type="button"
                          disabled={isAnswered}
                          onClick={() =>
                            setAnswers((prev) => ({ ...prev, [q.id]: oIdx }))
                          }
                          className={`flex w-full items-center justify-between rounded-xl border px-3.5 py-2 text-left text-xs transition ${btnStyle}`}
                        >
                          <span>{opt}</span>
                          {isAnswered && isCorrectOpt && (
                            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
                          )}
                          {isAnswered && isThisChosen && !isCorrectOpt && (
                            <XCircle className="h-4 w-4 shrink-0 text-[#E10600]" />
                          )}
                        </button>
                      );
                    })}
                  </div>

                  {isAnswered && (
                    <p className="mt-3 rounded-xl border border-white/10 bg-black/40 p-2.5 text-[11px] leading-relaxed text-zinc-300">
                      {q.explanation}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
