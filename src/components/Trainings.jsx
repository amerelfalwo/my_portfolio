import { memo, useMemo, useState } from 'react';
import { m, AnimatePresence } from 'framer-motion';
import {
  ExternalLink,
  CheckCircle2,
  Clock,
  GraduationCap,
  ChevronLeft,
  ChevronRight,
  Calendar,
} from 'lucide-react';
import { useTrainings } from '../hooks/useData';

const Trainings = memo(() => {
  const { trainings: rawTrainings, isLoading } = useTrainings();
  const [selectedIdx, setSelectedIdx] = useState(0);

  const trainings = useMemo(() => {
    if (!Array.isArray(rawTrainings)) return [];
    return [...rawTrainings].sort((a, b) => {
      const da = new Date(a.date || a.createdAt || 0).getTime();
      const db = new Date(b.date || b.createdAt || 0).getTime();
      return db - da;
    });
  }, [rawTrainings]);

  const safeIdx = trainings.length > 0 ? Math.min(selectedIdx, trainings.length - 1) : 0;
  const active = trainings[safeIdx] || null;

  const activeProvider = active?.provider || active?.issuer || '';
  const activeTimeframe = active?.period || active?.duration || '';
  const activeStatus = active?.status || (active?.isCompleted ? 'Completed' : '');
  const activeIsDone = active?.isCompleted === true || /completed/i.test(activeStatus || '');
  const activeTags = (
    Array.isArray(active?.skillsListed) && active.skillsListed.length > 0
      ? active.skillsListed
      : Array.isArray(active?.technologies)
      ? active.technologies
      : []
  ).slice(0, 8);

  return (
    <section id="trainings" className="py-24 sm:py-32 relative bg-transparent border-t border-border/60">
      <div className="page-container">
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-14 sm:mb-16">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full border border-border text-xs font-medium text-foreground tracking-wide mb-4 bg-surface">
            <span className="text-[7px] text-foreground" aria-hidden="true">●</span>
            <span>Trainings &amp; Internships</span>
          </div>

          <h2 className="text-4xl md:text-5xl font-light tracking-tight text-foreground leading-[1.12]">
            Hands-on Experience
          </h2>

          <p className="text-muted text-sm sm:text-base font-normal leading-relaxed mt-4 max-w-xl mx-auto">
            Applied AI internships, intensive technical tracks, and industry-backed engineering programs.
          </p>
        </div>

        {/* Interactive Master-Detail Editorial Ledger */}
        {isLoading ? (
          <div className="rounded-lg border border-border bg-surface p-12 text-center text-sm text-muted">
            Loading trainings…
          </div>
        ) : trainings.length === 0 ? (
          <div className="rounded-lg border border-border bg-surface p-12 text-center text-sm text-muted">
            No trainings added yet. Manage trainings from the admin dashboard.
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6 items-stretch">
            {/* Left Column (5 cols): Compact Program Ledger */}
            <div className="lg:col-span-5 flex flex-col gap-2">
              {trainings.map((item, idx) => {
                const isSelected = idx === safeIdx;
                const provider = item.provider || item.issuer || '';
                const status = item.status || (item.isCompleted ? 'Completed' : '');
                const isActiveStatus = /active|progress|ongoing/i.test(status);

                return (
                  <button
                    key={item.id || item._id || `${item.title}-${idx}`}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => setSelectedIdx(idx)}
                    className={`group w-full text-start px-4 py-3.5 rounded-lg border transition-all duration-200 cursor-pointer flex items-center justify-between gap-3 ${
                      isSelected
                        ? 'bg-foreground text-surface border-foreground shadow-[0_10px_24px_rgba(0,0,0,0.12)]'
                        : 'bg-surface text-foreground border-border hover:border-foreground/35'
                    }`}
                  >
                    <div className="flex items-start gap-3 min-w-0">
                      <span
                        className={`text-[11px] font-mono mt-0.5 shrink-0 ${
                          isSelected ? 'text-white/55' : 'text-muted'
                        }`}
                      >
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <div className="min-w-0">
                        <p className="text-xs sm:text-sm font-medium leading-snug truncate">
                          {item.title}
                        </p>
                        <div className="flex items-center gap-2 mt-0.5">
                          {provider && (
                            <span
                              className={`text-[11px] truncate ${
                                isSelected ? 'text-white/70' : 'text-muted'
                              }`}
                            >
                              {provider}
                            </span>
                          )}
                          {isActiveStatus && (
                            <span
                              aria-hidden="true"
                              className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                                isSelected ? 'bg-white' : 'bg-foreground'
                              }`}
                            />
                          )}
                        </div>
                      </div>
                    </div>

                    <span
                      aria-hidden="true"
                      className={`text-xs shrink-0 transition-transform duration-200 ${
                        isSelected
                          ? 'text-surface translate-x-0.5'
                          : 'text-muted group-hover:translate-x-0.5'
                      }`}
                    >
                      →
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Right Column (7 cols): Flagship Spotlight Dossier */}
            <div className="lg:col-span-7 rounded-lg border border-border bg-surface p-6 sm:p-8 flex flex-col justify-between min-h-[360px]">
              <AnimatePresence mode="wait">
                {active && (
                  <m.div
                    key={active.id || active._id || safeIdx}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.22, ease: 'easeOut' }}
                    className="flex flex-col h-full justify-between text-start"
                  >
                    <div>
                      {/* Top Meta Bar */}
                      <div className="flex flex-wrap items-center justify-between gap-2 pb-5 border-b border-border/70">
                        <div className="flex flex-wrap items-center gap-2">
                          {activeProvider && (
                            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-surface-muted border border-border text-xs font-medium text-foreground">
                              <GraduationCap className="w-3.5 h-3.5 shrink-0" />
                              <span>{activeProvider}</span>
                            </span>
                          )}
                          {activeTimeframe && (
                            <span className="inline-flex items-center gap-1 text-xs text-muted">
                              <Calendar className="w-3 h-3 shrink-0" />
                              <span>{activeTimeframe}</span>
                            </span>
                          )}
                        </div>

                        {activeStatus && (
                          <span
                            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-medium border ${
                              activeIsDone
                                ? 'bg-foreground text-surface border-foreground'
                                : 'bg-surface-muted text-foreground border-border'
                            }`}
                          >
                            {activeIsDone ? (
                              <CheckCircle2 className="w-3 h-3" />
                            ) : (
                              <Clock className="w-3 h-3" />
                            )}
                            <span>{activeStatus}</span>
                          </span>
                        )}
                      </div>

                      {/* Title & Detailed Summary */}
                      <div className="mt-6">
                        <span className="text-[11px] font-mono uppercase tracking-[0.18em] text-muted">
                          Program {String(safeIdx + 1).padStart(2, '0')} / {String(trainings.length).padStart(2, '0')}
                        </span>
                        <h3 className="font-display text-2xl sm:text-[1.7rem] font-light text-foreground tracking-tight leading-snug mt-1.5">
                          {active.title}
                        </h3>
                      </div>

                      {active.description && (
                        <p className="text-sm text-muted leading-relaxed mt-4 font-normal">
                          {active.description}
                        </p>
                      )}

                      {/* Key Focus / Skills Covered */}
                      {activeTags.length > 0 && (
                        <div className="mt-6">
                          <p className="text-[10px] font-mono uppercase tracking-[0.16em] text-muted mb-2.5">
                            Key Focus &amp; Technologies
                          </p>
                          <div className="flex flex-wrap gap-1.5">
                            {activeTags.map((tag) => (
                              <span
                                key={tag}
                                className="px-3 py-1 rounded-full bg-background border border-border text-xs text-foreground/85 font-normal"
                              >
                                {tag}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Footer Controls */}
                    <div className="mt-8 pt-4 border-t border-border/70 flex items-center justify-between gap-3">
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setSelectedIdx((prev) => (prev - 1 + trainings.length) % trainings.length)}
                          aria-label="Previous training"
                          className="w-8 h-8 rounded-full border border-border bg-surface text-foreground hover:border-foreground/40 flex items-center justify-center transition-colors cursor-pointer"
                        >
                          <ChevronLeft className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setSelectedIdx((prev) => (prev + 1) % trainings.length)}
                          aria-label="Next training"
                          className="w-8 h-8 rounded-full border border-border bg-surface text-foreground hover:border-foreground/40 flex items-center justify-center transition-colors cursor-pointer"
                        >
                          <ChevronRight className="w-4 h-4" />
                        </button>
                      </div>

                      {active.certificateUrl ? (
                        <a
                          href={active.certificateUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-foreground text-surface text-xs font-medium hover:opacity-90 transition-opacity"
                        >
                          <span>Verify Credential</span>
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      ) : (
                        <span className="text-[11px] font-mono text-muted">
                          {String(safeIdx + 1).padStart(2, '0')} / {String(trainings.length).padStart(2, '0')}
                        </span>
                      )}
                    </div>
                  </m.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        )}
      </div>
    </section>
  );
});

Trainings.displayName = 'Trainings';

export default Trainings;
