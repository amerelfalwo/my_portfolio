import { useRef, useState, useEffect, useCallback, memo } from 'react';
import { m, useScroll, useTransform, useSpring, useMotionValue, useMotionValueEvent } from 'framer-motion';
import { Award, CheckCircle2, ChevronLeft, ChevronRight, ExternalLink, ArrowUpRight, BookOpen } from 'lucide-react';

/**
 * Single 3D Book Sheet (Front + Back faces) driven by scroll progress.
 */
const BookSheet = memo(function BookSheet({
  index,
  totalSheets,
  smoothProgress,
  frontContent,
  backContent,
  isCover = false,
  isMobile = false,
}) {
  const start = index / totalSheets;
  const end = (index + 1) / totalSheets;
  const mid = (start + end) / 2;

  // Flip from 0deg (right side) to -180deg (left side)
  const rotateY = useTransform(smoothProgress, [start, end], [0, isMobile ? -115 : -180]);

  // On mobile, fade out flipped sheet smoothly past -75deg so it never crowds the left edge
  const mobileOpacity = useTransform(
    smoothProgress,
    [start, start + (end - start) * 0.65, end],
    [1, 1, 0]
  );

  // Switch z-index cleanly at the 90deg midpoint so right stack & left stack layer physically
  const zIndex = useTransform(smoothProgress, (p) => {
    if (p < mid) {
      return totalSheets - index + 2;
    }
    return index + 2;
  });

  // Dynamic paper-turn shading that peaks mid-flip
  const frontShadowOpacity = useTransform(smoothProgress, [start, mid, end], [0, 0.22, 0.35]);
  const backShadowOpacity = useTransform(smoothProgress, [start, mid, end], [0.35, 0.18, 0]);

  return (
    <m.div
      style={{
        rotateY,
        zIndex,
        opacity: isMobile ? mobileOpacity : 1,
        transformOrigin: 'left center',
        transformStyle: 'preserve-3d',
      }}
      className={`absolute inset-y-0 ${
        isMobile ? 'inset-x-0' : 'left-1/2 w-1/2'
      } will-change-transform`}
    >
      {/* FRONT FACE (Right side before flip) */}
      <div
        style={{
          backfaceVisibility: 'hidden',
          WebkitBackfaceVisibility: 'hidden',
        }}
        className={`absolute inset-0 overflow-hidden select-none ${
          isCover
            ? 'rounded-r-lg rounded-l-[2px] bg-[#1E1E1E] text-[#F8F8F8] border border-black/20 shadow-[8px_12px_30px_rgba(0,0,0,0.18)]'
            : 'rounded-r-lg rounded-l-[2px] bg-surface text-foreground border border-border shadow-[4px_8px_22px_rgba(0,0,0,0.06)]'
        }`}
      >
        {/* Subtle spine crease lighting */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 w-7 z-20"
          style={{
            background: isCover
              ? 'linear-gradient(to right, rgba(255,255,255,0.09) 0%, rgba(0,0,0,0.28) 28%, transparent 100%)'
              : 'linear-gradient(to right, rgba(0,0,0,0.08) 0%, rgba(0,0,0,0.02) 45%, transparent 100%)',
          }}
        />
        {/* Dynamic flip shadow */}
        <m.div
          aria-hidden="true"
          style={{ opacity: frontShadowOpacity }}
          className="pointer-events-none absolute inset-0 bg-black z-30"
        />
        <div className="relative z-10 w-full h-full">{frontContent}</div>
      </div>

      {/* BACK FACE (Left side after flip - visible on desktop spread) */}
      {!isMobile && (
        <div
          style={{
            backfaceVisibility: 'hidden',
            WebkitBackfaceVisibility: 'hidden',
            transform: 'rotateY(180deg)',
          }}
          className="absolute inset-0 overflow-hidden select-none rounded-l-lg rounded-r-[2px] bg-[#FCFCFC] text-foreground border border-border shadow-[-4px_8px_22px_rgba(0,0,0,0.06)]"
        >
          {/* Subtle spine crease lighting on right edge */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 right-0 w-7 z-20"
            style={{
              background:
                'linear-gradient(to left, rgba(0,0,0,0.08) 0%, rgba(0,0,0,0.02) 45%, transparent 100%)',
            }}
          />
          {/* Dynamic flip shadow */}
          <m.div
            aria-hidden="true"
            style={{ opacity: backShadowOpacity }}
            className="pointer-events-none absolute inset-0 bg-black z-30"
          />
          <div className="relative z-10 w-full h-full">{backContent}</div>
        </div>
      )}
    </m.div>
  );
});

/**
 * 3D Scroll-Driven Certificate Book.
 * Flips smoothly page-by-page as the user scrolls through the section until the last credential.
 */
const CertificateBook = memo(function CertificateBook({
  certifications = [],
  onSelectCert,
  formatDate,
}) {
  const runwayRef = useRef(null);
  const touchStartRef = useRef(null);
  const [isMobile, setIsMobile] = useState(false);
  const [activeSpread, setActiveSpread] = useState(0);
  const [mobilePage, setMobilePage] = useState(0);

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 767px)');
    const update = () => setIsMobile(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  const totalCerts = certifications.length;
  // Sheets: Cover (0) + 1 sheet per certificate (1..totalCerts)
  const totalSheets = totalCerts + 1;

  // Desktop: scroll-driven progress
  const { scrollYProgress } = useScroll({
    target: runwayRef,
    offset: ['start start', 'end end'],
  });

  const desktopSmoothProgress = useSpring(scrollYProgress, {
    stiffness: 150,
    damping: 26,
    mass: 0.45,
  });

  // Mobile: touch-swipe driven progress (no vertical scroll lock)
  const mobileRawProgress = useMotionValue(0);
  const mobileSmoothProgress = useSpring(mobileRawProgress, {
    stiffness: 170,
    damping: 24,
    mass: 0.4,
  });

  const smoothProgress = isMobile ? mobileSmoothProgress : desktopSmoothProgress;

  // Shift closed book so Cover sits centered, then glide into centered open spread (desktop only)
  const bookShiftX = useTransform(
    desktopSmoothProgress,
    [0, 1 / totalSheets, (totalSheets - 1) / totalSheets, 1],
    ['-25%', '0%', '0%', '0%']
  );

  // Progress bar scale
  const desktopProgressScaleX = useTransform(desktopSmoothProgress, [0, 1], [0, 1]);
  const mobileProgressScaleX = useTransform(mobileSmoothProgress, [0, 1], [0, 1]);
  const progressScaleX = isMobile ? mobileProgressScaleX : desktopProgressScaleX;

  useMotionValueEvent(desktopSmoothProgress, 'change', (latest) => {
    if (isMobile) return;
    const step = Math.min(totalSheets, Math.max(0, Math.round(latest * totalSheets)));
    setActiveSpread((prev) => (prev === step ? prev : step));
  });

  const goToMobilePage = useCallback(
    (targetStep) => {
      const clamped = Math.max(0, Math.min(totalSheets, targetStep));
      setMobilePage(clamped);
      setActiveSpread(clamped);
      mobileRawProgress.set(clamped / totalSheets);
    },
    [totalSheets, mobileRawProgress]
  );

  // Programmatic navigation (scroll on desktop, direct 3D flip on mobile)
  const scrollToSpread = useCallback(
    (targetStep) => {
      if (isMobile) {
        goToMobilePage(targetStep);
        return;
      }
      const el = runwayRef.current;
      if (!el) return;
      const clamped = Math.max(0, Math.min(totalSheets, targetStep));
      const rect = el.getBoundingClientRect();
      const top = window.scrollY + rect.top;
      const scrollable = Math.max(1, el.offsetHeight - window.innerHeight);
      const targetY = top + (clamped / totalSheets) * scrollable;
      window.scrollTo({ top: targetY, behavior: 'smooth' });
    },
    [isMobile, goToMobilePage, totalSheets]
  );

  // Mobile touch-swipe handlers (horizontal swipe flips 3D pages; vertical scroll stays untouched)
  const handleTouchStart = useCallback((e) => {
    if (!isMobile || e.touches.length !== 1) return;
    const t = e.touches[0];
    touchStartRef.current = { x: t.clientX, y: t.clientY, locked: null };
  }, [isMobile]);

  const handleTouchMove = useCallback((e) => {
    if (!isMobile || !touchStartRef.current || e.touches.length !== 1) return;
    const t = e.touches[0];
    const dx = t.clientX - touchStartRef.current.x;
    const dy = t.clientY - touchStartRef.current.y;

    if (!touchStartRef.current.locked) {
      if (Math.abs(dx) > 10 || Math.abs(dy) > 10) {
        touchStartRef.current.locked = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y';
      } else {
        return;
      }
    }

    if (touchStartRef.current.locked === 'x') {
      const deltaPages = -dx / 240;
      const nextProgress = Math.max(0, Math.min(1, (mobilePage + deltaPages) / totalSheets));
      mobileRawProgress.set(nextProgress);
    }
  }, [isMobile, mobilePage, totalSheets, mobileRawProgress]);

  const handleTouchEnd = useCallback((e) => {
    if (!isMobile || !touchStartRef.current) return;
    const locked = touchStartRef.current.locked;
    const startX = touchStartRef.current.x;
    touchStartRef.current = null;

    if (locked !== 'x') return;
    const endX = e.changedTouches[0]?.clientX ?? startX;
    const dx = endX - startX;

    if (dx < -45 && mobilePage < totalSheets) {
      goToMobilePage(mobilePage + 1);
    } else if (dx > 45 && mobilePage > 0) {
      goToMobilePage(mobilePage - 1);
    } else {
      goToMobilePage(mobilePage);
    }
  }, [isMobile, mobilePage, totalSheets, goToMobilePage]);

  // Runway height proportional to number of pages on desktop; natural height on mobile
  const runwayHeightVh = Math.max(260, 100 + totalSheets * 68);

  const currentStep = isMobile ? mobilePage : activeSpread;
  const spreadLabel =
    currentStep === 0
      ? 'Cover'
      : currentStep <= totalCerts
      ? `${String(currentStep).padStart(2, '0')} / ${String(totalCerts).padStart(2, '0')}`
      : 'Archive End';

  return (
    <div
      ref={runwayRef}
      style={isMobile ? undefined : { height: `${runwayHeightVh}vh` }}
      className="relative w-full"
    >
      {/* Sticky Viewport Stage on Desktop; Natural Swipe Stage on Mobile */}
      <div
        className={
          isMobile
            ? 'relative flex flex-col justify-between gap-6 py-20'
            : 'sticky top-[var(--header-h)] h-[calc(100svh-var(--header-h))] flex flex-col justify-between py-6 sm:py-8'
        }
      >
        {/* Compact Section Header */}
        <div className="page-container text-center">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full border border-border text-xs font-medium text-foreground tracking-wide mb-2.5 bg-surface">
            <span className="text-[7px] text-foreground" aria-hidden="true">●</span>
            <span>Certificates</span>
          </div>

          <h2 className="text-3xl sm:text-4xl md:text-[2.75rem] font-light tracking-tight text-foreground leading-[1.1]">
            Latest Credentials
          </h2>

          <p className="text-muted text-xs sm:text-sm font-normal leading-relaxed mt-2 max-w-lg mx-auto">
            {isMobile
              ? 'Swipe left or right to flip through verified credentials.'
              : 'Scroll to turn through accredited certifications and verified technical tracks.'}
          </p>
        </div>

        {/* 3D Book Stage */}
        <div
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
          className="page-container flex-1 flex items-center justify-center min-h-0 py-4 touch-pan-y"
        >
          <div
            style={{ perspective: '2200px' }}
            className="relative w-full max-w-[920px] flex items-center justify-center"
          >
            <m.div
              style={{
                x: isMobile ? 0 : bookShiftX,
                transformStyle: 'preserve-3d',
              }}
              className={`relative w-full ${
                isMobile
                  ? 'max-w-[360px] h-[420px]'
                  : 'h-[430px] lg:h-[470px]'
              }`}
            >
              {/* Soft ground shadow beneath the book */}
              <div
                aria-hidden="true"
                className={`pointer-events-none absolute -bottom-5 left-1/2 -translate-x-1/2 h-8 rounded-full blur-xl bg-black/[0.09] ${
                  isMobile ? 'w-[88%]' : 'w-[92%]'
                }`}
              />

              {/* Stacked Paper Edges Accent (Right side thickness) */}
              {!isMobile && (
                <>
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute top-1.5 bottom-1.5 right-[-5px] w-[6px] rounded-r-[2px] border-y border-r border-border bg-gradient-to-r from-[#E8E8E8] via-[#F7F7F7] to-[#E2E2E2]"
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute top-1.5 bottom-1.5 left-[-5px] w-[6px] rounded-l-[2px] border-y border-l border-border bg-gradient-to-l from-[#E8E8E8] via-[#F7F7F7] to-[#E2E2E2]"
                  />
                </>
              )}

              {/* Static Back Endpaper (Right Base underneath all sheets) */}
              <div
                className={`absolute inset-y-0 ${
                  isMobile ? 'inset-x-0' : 'left-1/2 w-1/2'
                } rounded-r-lg rounded-l-[2px] bg-[#F5F5F5] border border-border overflow-hidden flex flex-col justify-between p-6 sm:p-8`}
                style={{ zIndex: 1 }}
              >
                <div className="flex items-center justify-between text-[11px] uppercase tracking-widest text-muted">
                  <span>Credentials Monograph</span>
                  <span>{totalCerts} Verified</span>
                </div>

                <div className="my-auto text-center space-y-3">
                  <div className="w-11 h-11 rounded-full border border-border bg-surface mx-auto flex items-center justify-center">
                    <BookOpen className="w-4 h-4 text-foreground" />
                  </div>
                  <h3 className="text-xl font-light tracking-tight text-foreground">
                    End of Archive
                  </h3>
                  <p className="text-xs text-muted max-w-[240px] mx-auto leading-relaxed">
                    All {totalCerts} verified industry credentials &amp; specialized AI tracks reviewed.
                  </p>
                  <button
                    type="button"
                    onClick={() => scrollToSpread(0)}
                    className="mt-2 inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full border border-border bg-surface text-xs font-medium text-foreground hover:border-foreground/40 transition-colors"
                  >
                    <span>Return to cover</span>
                  </button>
                </div>

                <div className="flex items-center justify-between text-[11px] text-muted border-t border-border/60 pt-3">
                  <span>Amir Elrefai</span>
                  <span>Continue scrolling ↓</span>
                </div>
              </div>

              {/* SHEET 0: HARDCOVER FRONT + INSIDE TABLE OF CONTENTS */}
              <BookSheet
                index={0}
                totalSheets={totalSheets}
                smoothProgress={smoothProgress}
                isCover
                isMobile={isMobile}
                frontContent={
                  <div className="w-full h-full p-7 sm:p-9 flex flex-col justify-between relative">
                    {/* Minimalist debossed border */}
                    <div className="pointer-events-none absolute inset-4 rounded-[4px] border border-white/10" />

                    <div className="flex items-center justify-between text-[10px] uppercase tracking-[0.22em] text-white/60">
                      <span className="inline-flex items-center gap-1.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-white/80" />
                        Archive
                      </span>
                      <span>Vol. 01</span>
                    </div>

                    <div className="my-auto space-y-4 text-start">
                      <div className="w-10 h-10 rounded-full border border-white/15 bg-white/[0.04] flex items-center justify-center">
                        <Award className="w-4 h-4 text-white/90" />
                      </div>
                      <div>
                        <p className="text-[11px] uppercase tracking-[0.2em] text-white/50 mb-2">
                          Verified Portfolio
                        </p>
                        <h3 className="font-display text-2xl sm:text-3xl font-light tracking-tight text-white leading-[1.15]">
                          Certificates &amp;
                          <br />
                          Credentials
                        </h3>
                      </div>
                      <p className="text-xs text-white/60 leading-relaxed max-w-[260px]">
                        Accredited deep learning tracks, cloud AI engineering, and verified honors.
                      </p>
                    </div>

                    <div className="flex items-center justify-between text-[11px] text-white/60 pt-4 border-t border-white/10">
                      <span className="tracking-wide">{totalCerts} Credentials</span>
                      <span className="inline-flex items-center gap-1 text-white/85 font-medium">
                        {isMobile ? 'Swipe left to open →' : 'Scroll to open ↓'}
                      </span>
                    </div>
                  </div>
                }
                backContent={
                  <div className="w-full h-full p-6 sm:p-8 flex flex-col justify-between text-start">
                    <div className="flex items-center justify-between pb-3 border-b border-border/70">
                      <span className="text-[11px] uppercase tracking-[0.18em] text-muted font-medium">
                        Index
                      </span>
                      <span className="text-[11px] text-muted">
                        01 — {String(totalCerts).padStart(2, '0')}
                      </span>
                    </div>

                    <div className="my-auto space-y-2 py-3 overflow-y-auto custom-scrollbar">
                      {certifications.map((c, idx) => (
                        <button
                          key={c.id || c.title}
                          type="button"
                          onClick={() => scrollToSpread(idx + 1)}
                          className="w-full text-start group flex items-baseline justify-between gap-3 py-1.5 border-b border-border/40 last:border-b-0 hover:text-foreground transition-colors"
                        >
                          <div className="flex items-baseline gap-2.5 min-w-0">
                            <span className="text-[10px] font-mono text-muted shrink-0">
                              {String(idx + 1).padStart(2, '0')}
                            </span>
                            <span className="text-xs text-foreground/85 group-hover:text-foreground truncate font-medium">
                              {c.title}
                            </span>
                          </div>
                          <span className="text-[10px] text-muted shrink-0">
                            {c.year || formatDate(c.date)}
                          </span>
                        </button>
                      ))}
                    </div>

                    <div className="flex items-center justify-between text-[11px] text-muted pt-3 border-t border-border/70">
                      <span>Click any entry to jump</span>
                      <span>Amir Elrefai</span>
                    </div>
                  </div>
                }
              />

              {/* CERTIFICATE SHEETS (1 .. N) */}
              {certifications.map((cert, idx) => {
                const imgSrc = cert.imageUrl || cert.image;
                const pageNum = String(idx + 1).padStart(2, '0');
                const dateLabel = cert.year || formatDate(cert.date);

                return (
                  <BookSheet
                    key={cert.id || cert.title}
                    index={idx + 1}
                    totalSheets={totalSheets}
                    smoothProgress={smoothProgress}
                    isMobile={isMobile}
                    frontContent={
                      <div className="w-full h-full p-5 sm:p-7 flex flex-col justify-between text-start">
                        {/* Page Header */}
                        <div className="flex items-center justify-between gap-2 pb-3 border-b border-border/60">
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-medium uppercase tracking-wider bg-surface-muted border border-border text-foreground truncate max-w-[70%]">
                            <Award className="w-3 h-3 shrink-0" />
                            <span className="truncate">{cert.badge || 'Verified'}</span>
                          </span>
                          <span className="text-[11px] font-mono text-muted shrink-0">
                            {pageNum} / {String(totalCerts).padStart(2, '0')}
                          </span>
                        </div>

                        {/* Certificate Visual or Editorial Plaque */}
                        <div
                          onClick={() => onSelectCert?.(cert)}
                          role="button"
                          tabIndex={0}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                              e.preventDefault();
                              onSelectCert?.(cert);
                            }
                          }}
                          className="group relative flex-1 my-4 rounded-lg border border-border bg-surface-muted/60 overflow-hidden cursor-pointer flex items-center justify-center"
                        >
                          {imgSrc ? (
                            <img
                              src={imgSrc}
                              alt={cert.title}
                              loading="lazy"
                              className="w-full h-full object-contain p-2.5 transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                            />
                          ) : (
                            <div className="w-full h-full p-5 flex flex-col justify-between bg-surface">
                              <div className="flex items-center justify-between text-[11px] text-muted">
                                <span className="font-medium text-foreground/80 truncate">
                                  {cert.issuerShort || cert.issuer}
                                </span>
                                <span>{dateLabel}</span>
                              </div>
                              <div className="my-auto py-2">
                                <h4 className="font-display text-lg sm:text-xl font-normal text-foreground tracking-tight leading-snug line-clamp-3">
                                  {cert.title}
                                </h4>
                                {cert.description && (
                                  <p className="text-xs text-muted mt-2.5 leading-relaxed line-clamp-3">
                                    {cert.description}
                                  </p>
                                )}
                              </div>
                              <div className="flex items-center gap-1.5 text-[11px] text-muted pt-2.5 border-t border-border/50">
                                <CheckCircle2 className="w-3.5 h-3.5 text-foreground" />
                                <span>{cert.status || 'Accredited Credential'}</span>
                              </div>
                            </div>
                          )}

                          {/* Subtle hover inspect pill */}
                          <div className="pointer-events-none absolute bottom-2.5 right-2.5 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-foreground/90 text-surface text-[10px] font-medium opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                            <span>Inspect</span>
                            <ArrowUpRight className="w-3 h-3" />
                          </div>
                        </div>

                        {/* Page Footer */}
                        <div className="flex items-end justify-between gap-3 pt-2 border-t border-border/60">
                          <div className="min-w-0">
                            <h3 className="text-xs sm:text-sm font-medium text-foreground leading-snug truncate">
                              {cert.title}
                            </h3>
                            <p className="text-[11px] text-muted truncate mt-0.5">
                              {cert.issuerShort || cert.issuer}
                              {dateLabel ? ` • ${dateLabel}` : ''}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => onSelectCert?.(cert)}
                            className="shrink-0 inline-flex items-center gap-1 px-2.5 py-1 rounded-full border border-border bg-surface text-[11px] font-medium text-foreground hover:border-foreground/40 transition-colors"
                          >
                            <span>View</span>
                            <ArrowUpRight className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                    }
                    backContent={
                      <div className="w-full h-full p-6 sm:p-8 flex flex-col justify-between text-start">
                        <div className="flex items-center justify-between text-[11px] text-muted pb-3 border-b border-border/60">
                          <span className="uppercase tracking-[0.16em] font-medium">
                            Credential Notes
                          </span>
                          <span className="font-mono">No. {pageNum}</span>
                        </div>

                        <div className="my-auto space-y-4">
                          <div>
                            <p className="text-[11px] uppercase tracking-wider text-muted mb-1">
                              Issued By
                            </p>
                            <p className="text-sm font-medium text-foreground">
                              {cert.issuer}
                            </p>
                          </div>

                          <div>
                            <h4 className="font-display text-lg font-normal text-foreground tracking-tight leading-snug">
                              {cert.title}
                            </h4>
                            {cert.description && (
                              <p className="text-xs text-muted leading-relaxed mt-2">
                                {cert.description}
                              </p>
                            )}
                          </div>

                          <div className="flex flex-wrap gap-2 pt-1">
                            {dateLabel && (
                              <span className="px-2.5 py-1 rounded-full bg-surface-muted border border-border text-[11px] text-foreground">
                                {dateLabel}
                              </span>
                            )}
                            {cert.status && (
                              <span className="px-2.5 py-1 rounded-full bg-surface-muted border border-border text-[11px] text-foreground">
                                {cert.status}
                              </span>
                            )}
                          </div>
                        </div>

                        <div className="flex items-center justify-between gap-2 pt-3 border-t border-border/60">
                          <button
                            type="button"
                            onClick={() => onSelectCert?.(cert)}
                            className="text-xs font-medium text-foreground hover:text-muted transition-colors inline-flex items-center gap-1"
                          >
                            <span>Full preview</span>
                            <ArrowUpRight className="w-3.5 h-3.5" />
                          </button>
                          {cert.credentialUrl && (
                            <a
                              href={cert.credentialUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 text-xs font-medium text-muted hover:text-foreground transition-colors"
                            >
                              <span>Verify</span>
                              <ExternalLink className="w-3 h-3" />
                            </a>
                          )}
                        </div>
                      </div>
                    }
                  />
                );
              })}
            </m.div>
          </div>
        </div>

        {/* Bottom Controls & Scroll Progress Bar */}
        <div className="page-container">
          <div className="max-w-md mx-auto flex flex-col gap-2.5">
            <div className="flex items-center justify-between gap-4">
              <button
                type="button"
                onClick={() => scrollToSpread(currentStep - 1)}
                disabled={currentStep <= 0}
                aria-label="Previous page"
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full border border-border bg-surface text-xs font-medium text-foreground hover:border-foreground/40 disabled:opacity-35 disabled:pointer-events-none transition-colors"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
                <span>Prev</span>
              </button>

              <span className="text-xs font-mono text-muted tracking-wide">
                {spreadLabel}
              </span>

              <button
                type="button"
                onClick={() => scrollToSpread(currentStep + 1)}
                disabled={currentStep >= totalSheets}
                aria-label="Next page"
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full border border-border bg-surface text-xs font-medium text-foreground hover:border-foreground/40 disabled:opacity-35 disabled:pointer-events-none transition-colors"
              >
                <span>Next</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Hairline Progress Track */}
            <div className="h-[2px] w-full bg-border rounded-full overflow-hidden">
              <m.div
                style={{ scaleX: progressScaleX, transformOrigin: 'left center' }}
                className="h-full w-full bg-foreground"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
});

CertificateBook.displayName = 'CertificateBook';

export default CertificateBook;
