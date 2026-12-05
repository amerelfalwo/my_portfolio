import { useState, useEffect, useRef, memo } from 'react';
import {
  m,
  AnimatePresence,
  useMotionValue,
  useSpring,
  useScroll,
  useVelocity,
  useTransform,
} from 'framer-motion';
import { X, ArrowUpRight } from 'lucide-react';

const SECTION_TIPS = {
  hero: {
    tip: "Ask me anything about Amir's AI work.",
    questionLabel: 'Quick summary',
    prompt: "Give me a quick overview of Amir's AI work and strongest projects.",
  },
  about: {
    tip: '2+ yrs building Medical AI, RAG & Agents.',
    questionLabel: 'His background?',
    prompt: "Tell me about Amir's background and engineering focus.",
  },
  skills: {
    tip: 'Hover any shelf plaque to inspect his stack.',
    questionLabel: 'Core AI stack?',
    prompt: 'What are his core AI, Computer Vision, and backend skills?',
  },
  projects: {
    tip: 'Click any project for benchmarks & live demos.',
    questionLabel: 'About ThyraX?',
    prompt: 'Tell me about ThyraX and his computer vision projects.',
  },
  education: {
    tip: 'Scroll slowly to flip the 3D credentials book.',
    questionLabel: 'His certificates?',
    prompt: 'What certificates and training tracks does he have?',
  },
  trainings: {
    tip: 'Intensive AI tracks & hands-on bootcamps.',
    questionLabel: 'His trainings?',
    prompt: 'What trainings and technical programs has Amir completed?',
  },
  contact: {
    tip: 'Open to AI, CV & LLM roles — say hello!',
    questionLabel: 'How to reach?',
    prompt: 'How can I contact or hire Amir?',
  },
};

const ALL_SECTION_IDS = ['hero', 'about', 'trainings', 'skills', 'projects', 'education', 'contact'];

/**
 * 3D Sculpted Porcelain & Obsidian AI Companion with spring-driven 3D head/body physics,
 * scroll-inertia banking, live eye tracking, and real one-click portfolio navigation.
 */
const ChatCompanion = memo(function ChatCompanion({
  isOpen,
  isThinking,
  onToggle,
  onSelectQuestion,
  onTriggerNode,
}) {
  const botRef = useRef(null);
  const lastNotifiedRef = useRef('');

  const [activeSection, setActiveSection] = useState('hero');
  const [bubbleVisible, setBubbleVisible] = useState(false);
  const [bubbleDismissed, setBubbleDismissed] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [isBlinking, setIsBlinking] = useState(false);
  const [isNearCursor, setIsNearCursor] = useState(false);

  // ── 60fps Spring-Physics MotionValues (zero React re-renders on mousemove/scroll) ──
  const rawHeadRotX = useMotionValue(0);
  const rawHeadRotY = useMotionValue(0);
  const rawEyeX = useMotionValue(0);
  const rawEyeY = useMotionValue(0);
  const rawBodyLeanX = useMotionValue(0);

  const headRotX = useSpring(rawHeadRotX, { stiffness: 190, damping: 20, mass: 0.6 });
  const headRotY = useSpring(rawHeadRotY, { stiffness: 190, damping: 20, mass: 0.6 });
  const eyeX = useSpring(rawEyeX, { stiffness: 280, damping: 22, mass: 0.4 });
  const eyeY = useSpring(rawEyeY, { stiffness: 280, damping: 22, mass: 0.4 });
  const bodyLeanX = useSpring(rawBodyLeanX, { stiffness: 130, damping: 18, mass: 0.8 });

  // Scroll inertia: companion physically responds with subtle vertical lag & bank while scrolling
  const { scrollY } = useScroll();
  const scrollVel = useVelocity(scrollY);
  const rawScrollTilt = useTransform(scrollVel, [-1800, 0, 1800], [-10, 0, 10]);
  const rawScrollBob = useTransform(scrollVel, [-1800, 0, 1800], [8, 0, -8]);
  const scrollTilt = useSpring(rawScrollTilt, { stiffness: 140, damping: 22 });
  const scrollBob = useSpring(rawScrollBob, { stiffness: 140, damping: 22 });

  // Show initial helpful welcome bubble shortly after page load
  useEffect(() => {
    const timer = setTimeout(() => {
      if (!isOpen) {
        setBubbleVisible(true);
        lastNotifiedRef.current = 'hero';
      }
    }, 2000);
    return () => clearTimeout(timer);
  }, [isOpen]);

  // Realistic organic double/single blinking
  useEffect(() => {
    let tid;
    const schedule = () => {
      tid = setTimeout(() => {
        setIsBlinking(true);
        setTimeout(() => {
          setIsBlinking(false);
          schedule();
        }, 125);
      }, 2900 + Math.random() * 2800);
    };
    schedule();
    return () => clearTimeout(tid);
  }, []);

  // Track active portfolio section
  useEffect(() => {
    let raf = 0;
    const detect = () => {
      const midY = window.innerHeight * 0.42;
      let current = 'hero';
      for (const id of ALL_SECTION_IDS) {
        const el = document.getElementById(id);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (rect.top <= midY && rect.bottom >= midY * 0.35) {
          current = id;
        }
      }
      setActiveSection((prev) => {
        if (prev !== current) {
          if (!isOpen && lastNotifiedRef.current !== current) {
            lastNotifiedRef.current = current;
            setBubbleDismissed(false);
            setBubbleVisible(true);
          }
          return current;
        }
        return prev;
      });
    };

    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(detect);
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    detect();
    return () => {
      window.removeEventListener('scroll', onScroll);
      cancelAnimationFrame(raf);
    };
  }, [isOpen]);

  // Auto-hide guide bubble smoothly when untouched
  useEffect(() => {
    if (!bubbleVisible || isHovered || isOpen) return;
    const timer = setTimeout(() => setBubbleVisible(false), 9000);
    return () => clearTimeout(timer);
  }, [bubbleVisible, activeSection, isHovered, isOpen]);

  // 60fps 3D cursor tracking (head pitch/yaw + visor eye parallax + body lean)
  useEffect(() => {
    const onMove = (e) => {
      const el = botRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height * 0.36;
      const dx = e.clientX - cx;
      const dy = e.clientY - cy;
      const dist = Math.hypot(dx, dy);

      // Normalize to [-1, 1]
      const nx = Math.max(-1, Math.min(1, dx / 340));
      const ny = Math.max(-1, Math.min(1, dy / 300));

      rawHeadRotY.set(nx * 22);
      rawHeadRotX.set(-ny * 16);
      rawEyeX.set(nx * 4.2);
      rawEyeY.set(ny * 2.8);
      rawBodyLeanX.set(nx * 7);

      setIsNearCursor(dist < 160);
    };

    const onLeave = () => {
      rawHeadRotX.set(0);
      rawHeadRotY.set(0);
      rawEyeX.set(0);
      rawEyeY.set(0);
      rawBodyLeanX.set(0);
      setIsNearCursor(false);
    };

    window.addEventListener('mousemove', onMove, { passive: true });
    document.addEventListener('mouseleave', onLeave);
    return () => {
      window.removeEventListener('mousemove', onMove);
      document.removeEventListener('mouseleave', onLeave);
    };
  }, [rawHeadRotX, rawHeadRotY, rawEyeX, rawEyeY, rawBodyLeanX]);

  const guide = SECTION_TIPS[activeSection] || SECTION_TIPS.hero;
  const showBubble = !isOpen && !bubbleDismissed && (bubbleVisible || isHovered);
  const happyEyes = !isOpen && (isHovered || isNearCursor);

  return (
    <div
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className="relative flex flex-col items-end pointer-events-none"
    >
      {/* Compact Helpful Tip & Question Bubble */}
      <AnimatePresence mode="wait">
        {showBubble && (
          <m.div
            key={activeSection}
            initial={{ opacity: 0, y: 10, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.95 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
            className="pointer-events-auto mb-2.5 w-max max-w-[224px] rounded-[14px] bg-surface/95 backdrop-blur-md border border-border shadow-[0_12px_30px_rgba(0,0,0,0.09)] px-3 py-2.5 text-start relative"
          >
            {/* Helpful concise tip + subtle dismiss */}
            <div className="flex items-start justify-between gap-2">
              <p className="text-[11.5px] font-medium text-foreground leading-snug">
                {guide.tip}
              </p>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setBubbleDismissed(true);
                  setBubbleVisible(false);
                }}
                aria-label="Dismiss tip"
                className="p-0.5 -me-0.5 text-muted/70 hover:text-foreground transition-colors cursor-pointer shrink-0"
              >
                <X size={11} />
              </button>
            </div>

            {/* Single clean suggested question pill */}
            <button
              type="button"
              onClick={() => {
                setBubbleVisible(false);
                onSelectQuestion?.(guide.prompt);
              }}
              className="mt-2 w-full inline-flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-full bg-foreground text-surface hover:opacity-90 text-[11px] font-medium transition-opacity cursor-pointer"
            >
              <span className="truncate">{guide.questionLabel}</span>
              <ArrowUpRight className="w-3 h-3 shrink-0" />
            </button>

            {/* Pointer tail */}
            <div
              aria-hidden="true"
              className="absolute -bottom-1 right-7 w-2.5 h-2.5 bg-surface border-r border-b border-border rotate-45"
            />
          </m.div>
        )}
      </AnimatePresence>

      {/* 3D Sculpted Companion Trigger */}
      <button
        ref={(node) => {
          botRef.current = node;
          onTriggerNode?.(node);
        }}
        type="button"
        onClick={onToggle}
        aria-label={isOpen ? 'Close AI assistant' : 'Open AI assistant'}
        aria-expanded={isOpen}
        style={{ perspective: '900px' }}
        className="pointer-events-auto relative group focus:outline-none focus-visible:ring-2 focus-visible:ring-foreground focus-visible:ring-offset-2 rounded-2xl cursor-pointer p-1"
      >
        {/* Subtle live status ping when bubble is closed */}
        {!isOpen && !showBubble && (
          <span
            aria-hidden="true"
            className="absolute top-1 right-2.5 flex h-2.5 w-2.5 z-30"
          >
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-foreground/35" />
            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-foreground border border-surface" />
          </span>
        )}

        {/* 3D Floating Assembly with Scroll Inertia + Organic Hover Levitation */}
        <m.div
          style={{
            y: isOpen ? 0 : scrollBob,
            rotateZ: isOpen ? 0 : scrollTilt,
            transformStyle: 'preserve-3d',
          }}
          animate={{
            scale: isHovered ? 1.07 : 1,
          }}
          transition={{ type: 'spring', stiffness: 260, damping: 20 }}
          className="relative w-[68px] h-[84px] sm:w-[74px] sm:h-[90px] flex flex-col items-center justify-end"
        >
          {/* Organic zero-gravity levitation wrapper */}
          <m.div
            animate={isOpen ? { y: 0 } : { y: [0, -5, 0] }}
            transition={{ duration: 3.4, repeat: isOpen ? 0 : Infinity, ease: 'easeInOut' }}
            style={{ transformStyle: 'preserve-3d' }}
            className="relative w-full h-full flex flex-col items-center"
          >
            {/* ── 3D HEAD (Independent Pitch & Yaw Spring Tracking) ── */}
            <m.div
              style={{
                rotateX: isOpen ? 0 : headRotX,
                rotateY: isOpen ? 0 : headRotY,
                transformStyle: 'preserve-3d',
              }}
              className="relative z-20 w-[56px] h-[44px] sm:w-[60px] sm:h-[46px] mt-2"
            >
              {/* Floating Minimalist Halo / Sensor Node */}
              <m.div
                animate={{ y: [0, -1.5, 0], opacity: isThinking ? [0.4, 1, 0.4] : 0.9 }}
                transition={{ duration: isThinking ? 0.9 : 2.6, repeat: Infinity, ease: 'easeInOut' }}
                className="mx-auto -mt-2.5 mb-0.5 w-2 h-2 rounded-full bg-gradient-to-b from-[#3A3A3D] to-[#111111] shadow-[0_2px_6px_rgba(0,0,0,0.28)] border border-white/60"
              />

              {/* Sculpted 3D Ceramic/Porcelain Head Shell */}
              <div
                className="relative w-full h-full rounded-[20px] border border-black/10 overflow-hidden"
                style={{
                  background:
                    'radial-gradient(120% 100% at 32% 18%, #FFFFFF 0%, #F1F1F2 48%, #D6D6D9 88%, #BFC0C4 100%)',
                  boxShadow:
                    'inset 0 2px 4px rgba(255,255,255,0.95), inset 0 -5px 10px rgba(0,0,0,0.14), 0 10px 20px -6px rgba(0,0,0,0.22)',
                }}
              >
                {/* Recessed Glossy Obsidian 3D Visor */}
                <div
                  className="absolute inset-[5px] top-[6px] bottom-[6px] rounded-[14px] overflow-hidden flex items-center justify-center border border-black/30"
                  style={{
                    background:
                      'radial-gradient(100% 100% at 50% 20%, #262629 0%, #111113 55%, #070708 100%)',
                    boxShadow: 'inset 0 2px 6px rgba(0,0,0,0.9), 0 1px 0 rgba(255,255,255,0.7)',
                  }}
                >
                  {/* Curved Glass Specular Reflection Arc */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -top-2 inset-x-2 h-4 rounded-full bg-gradient-to-b from-white/25 to-transparent blur-[0.5px]"
                  />

                  {/* Expressive Parallax Eyes inside Visor */}
                  {isOpen ? (
                    <X className="w-4 h-4 text-white stroke-[2.2]" />
                  ) : (
                    <m.div
                      style={{ x: eyeX, y: eyeY }}
                      className="flex items-center gap-2.5"
                    >
                      {isThinking ? (
                        <div className="flex items-center gap-1">
                          {[0, 1, 2].map((dot) => (
                            <m.span
                              key={dot}
                              animate={{ opacity: [0.3, 1, 0.3], scale: [0.85, 1.15, 0.85] }}
                              transition={{
                                duration: 0.9,
                                repeat: Infinity,
                                delay: dot * 0.18,
                              }}
                              className="w-1.5 h-1.5 rounded-full bg-white shadow-[0_0_6px_rgba(255,255,255,0.85)]"
                            />
                          ))}
                        </div>
                      ) : isBlinking ? (
                        <>
                          <span className="w-2.5 h-[2px] rounded-full bg-white/90" />
                          <span className="w-2.5 h-[2px] rounded-full bg-white/90" />
                        </>
                      ) : happyEyes ? (
                        <>
                          <svg width="10" height="7" viewBox="0 0 10 7" fill="none">
                            <path
                              d="M1.5 5.5C2.8 2 7.2 2 8.5 5.5"
                              stroke="#FFFFFF"
                              strokeWidth="2.1"
                              strokeLinecap="round"
                            />
                          </svg>
                          <svg width="10" height="7" viewBox="0 0 10 7" fill="none">
                            <path
                              d="M1.5 5.5C2.8 2 7.2 2 8.5 5.5"
                              stroke="#FFFFFF"
                              strokeWidth="2.1"
                              strokeLinecap="round"
                            />
                          </svg>
                        </>
                      ) : (
                        <>
                          <span className="w-2 h-3 rounded-full bg-white shadow-[0_0_8px_rgba(255,255,255,0.8)]" />
                          <span className="w-2 h-3 rounded-full bg-white shadow-[0_0_8px_rgba(255,255,255,0.8)]" />
                        </>
                      )}
                    </m.div>
                  )}
                </div>
              </div>

              {/* Subtle 3D Metallic Side Ear Pods */}
              <div
                aria-hidden="true"
                className="absolute -left-1 top-1/2 -translate-y-1/2 w-1.5 h-4 rounded-l-full bg-gradient-to-b from-[#3A3A3D] to-[#1A1A1C] border border-white/20"
              />
              <div
                aria-hidden="true"
                className="absolute -right-1 top-1/2 -translate-y-1/2 w-1.5 h-4 rounded-r-full bg-gradient-to-b from-[#3A3A3D] to-[#1A1A1C] border border-white/20"
              />
            </m.div>

            {/* ── 3D NECK & SCULPTED FLOATING TORSO + ARTICULATED ARMS ── */}
            <m.div
              style={{ rotateY: isOpen ? 0 : bodyLeanX }}
              className="relative z-10 -mt-1 flex items-start justify-center"
            >
              {/* Left 3D Floating Arm (waves gracefully on hover) */}
              <m.div
                animate={
                  isHovered || isNearCursor
                    ? { rotate: [18, 46, 16, 42, 20], y: -2 }
                    : { rotate: [6, 12, 6], y: [0, 1.5, 0] }
                }
                transition={{
                  duration: isHovered || isNearCursor ? 1.1 : 3.2,
                  repeat: Infinity,
                  ease: 'easeInOut',
                }}
                style={{ originX: '100%', originY: '20%' }}
                className="w-2.5 h-6 -mr-0.5 mt-1 rounded-full border border-black/10"
              >
                <div
                  className="w-full h-full rounded-full"
                  style={{
                    background: 'linear-gradient(135deg, #FFFFFF 0%, #E5E5E7 60%, #C4C5C9 100%)',
                    boxShadow: 'inset 0 1px 2px rgba(255,255,255,0.9), 0 4px 8px rgba(0,0,0,0.16)',
                  }}
                />
              </m.div>

              {/* Sculpted Tapered Porcelain Torso */}
              <div
                className="relative w-[34px] h-[28px] sm:w-[36px] sm:h-[30px] rounded-t-[10px] rounded-b-[16px] border border-black/10 flex flex-col items-center justify-center"
                style={{
                  background:
                    'radial-gradient(120% 100% at 35% 15%, #FFFFFF 0%, #ECECED 55%, #CECFD3 100%)',
                  boxShadow:
                    'inset 0 3px 5px rgba(0,0,0,0.12), inset 0 -4px 8px rgba(0,0,0,0.12), 0 10px 18px -4px rgba(0,0,0,0.18)',
                }}
              >
                {/* Obsidian Chest Core */}
                <div className="w-3.5 h-2 rounded-full bg-[#18181B] flex items-center justify-center shadow-inner">
                  <m.span
                    animate={{ opacity: isThinking ? [0.25, 1, 0.25] : [0.55, 1, 0.55] }}
                    transition={{ duration: isThinking ? 0.7 : 2.2, repeat: Infinity }}
                    className="w-1.5 h-1 rounded-full bg-white"
                  />
                </div>
              </div>

              {/* Right 3D Floating Arm */}
              <m.div
                animate={{ rotate: [-6, -12, -6], y: [0, 1.5, 0] }}
                transition={{ duration: 3.2, repeat: Infinity, ease: 'easeInOut', delay: 0.4 }}
                style={{ originX: '0%', originY: '20%' }}
                className="w-2.5 h-6 -ml-0.5 mt-1 rounded-full border border-black/10"
              >
                <div
                  className="w-full h-full rounded-full"
                  style={{
                    background: 'linear-gradient(225deg, #FFFFFF 0%, #E5E5E7 60%, #C4C5C9 100%)',
                    boxShadow: 'inset 0 1px 2px rgba(255,255,255,0.9), 0 4px 8px rgba(0,0,0,0.16)',
                  }}
                />
              </m.div>
            </m.div>
          </m.div>

          {/* Soft Volumetric Ground Shadow (breathes in sync with levitation) */}
          <m.div
            aria-hidden="true"
            animate={
              isOpen
                ? { scaleX: 0.9, opacity: 0.16 }
                : { scaleX: [0.92, 0.68, 0.92], opacity: [0.24, 0.12, 0.24] }
            }
            transition={{ duration: 3.4, repeat: isOpen ? 0 : Infinity, ease: 'easeInOut' }}
            className="w-10 h-2 rounded-full bg-black blur-[4px] -mt-1"
          />
        </m.div>
      </button>
    </div>
  );
});

ChatCompanion.displayName = 'ChatCompanion';

export default ChatCompanion;
