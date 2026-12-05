import { useState, useEffect } from 'react';
import { m, AnimatePresence } from 'framer-motion';

export default function PageLoader() {
  const [visible, setVisible] = useState(true);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (!visible) return;

    document.body.style.overflow = 'hidden';

    const steps = [
      { target: 25, delay: 70 },
      { target: 55, delay: 200 },
      { target: 80, delay: 380 },
      { target: 100, delay: 620 },
    ];

    let hideTimer;
    const timeouts = steps.map(({ target, delay }) =>
      setTimeout(() => {
        setProgress(target);
        if (target === 100) {
          hideTimer = setTimeout(() => {
            setVisible(false);
          }, 260);
        }
      }, delay)
    );

    return () => {
      timeouts.forEach(clearTimeout);
      clearTimeout(hideTimer);
      document.body.style.overflow = '';
    };
  }, [visible]);

  return (
    <AnimatePresence
      onExitComplete={() => {
        document.body.style.overflow = '';
      }}
    >
      {visible && (
        <m.div
          key="preloader"
          initial={{ opacity: 1 }}
          exit={{
            opacity: 0,
            transition: {
              duration: 0.4,
              ease: [0.22, 1, 0.36, 1],
            },
          }}
          className="fixed inset-0 z-[9999] bg-white flex flex-col items-center justify-center p-6 select-none overflow-hidden"
          role="status"
          aria-live="polite"
          aria-label="Loading page"
        >
          <div className="flex flex-col items-center justify-center text-center max-w-sm w-full">
            <h1 className="text-3xl sm:text-4xl md:text-5xl font-light tracking-tight text-foreground">
              Amir Elrefai
            </h1>
            <p className="text-xs sm:text-sm text-muted mt-2 font-normal tracking-wide">
              AI Engineer &amp; Systems Analyst
            </p>

            {/* Horizontal progress bar */}
            <div className="h-[2px] w-52 sm:w-64 bg-border rounded-full overflow-hidden mt-6">
              <div
                className="h-full bg-foreground rounded-full transition-all duration-200 ease-out"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        </m.div>
      )}
    </AnimatePresence>
  );
}
