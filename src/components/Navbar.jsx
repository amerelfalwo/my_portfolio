import { useState, useEffect, useCallback } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { m, AnimatePresence } from 'framer-motion';
import { useSettings } from '../hooks/useData';

const spring = { type: 'spring', stiffness: 260, damping: 25 };

const NAV_LINKS = [
  { name: 'About', href: '/#about' },
  { name: 'Projects', href: '/#projects' },
  { name: 'Skills', href: '/#skills' },
  { name: 'Trainings', href: '/#trainings' },
  { name: 'Certificates', href: '/#education' },
];

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { settings } = useSettings();
  const location = useLocation();
  const navigate = useNavigate();

  const scrollToSection = useCallback((sectionId) => {
    // Immediately mount all LazySections so target section & above-target heights exist
    window.dispatchEvent(new Event('mount-all-sections'));

    if (!sectionId) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    const alignScroll = (attempt = 0) => {
      const target = document.getElementById(sectionId);
      if (target) {
        const headerOffset = 80;
        const top = target.getBoundingClientRect().top + window.scrollY - headerOffset;
        window.scrollTo({ top: Math.max(0, top), behavior: attempt === 0 ? 'smooth' : 'auto' });
      }
      // Re-align once lazy Suspense chunks above the target finish rendering
      if (attempt < 4) {
        window.setTimeout(() => alignScroll(attempt + 1), attempt === 0 ? 180 : 250);
      }
    };

    requestAnimationFrame(() => alignScroll(0));
  }, []);

  const handleNavClick = useCallback(
    (e, href) => {
      setIsOpen(false);
      const hashIndex = href.indexOf('#');
      if (hashIndex === -1) return;

      const sectionId = href.slice(hashIndex + 1);
      if (location.pathname === '/') {
        e.preventDefault();
        const nextUrl = sectionId ? `/#${sectionId}` : '/';
        window.history.pushState(null, '', nextUrl);
        scrollToSection(sectionId);
      } else {
        e.preventDefault();
        navigate(sectionId ? `/#${sectionId}` : '/');
        window.setTimeout(() => scrollToSection(sectionId), 120);
      }
    },
    [location.pathname, navigate, scrollToSection]
  );

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') setIsOpen(false);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen]);

  const brandName = settings?.fullName || settings?.name || settings?.logoText || '';
  const siteTitle = settings?.siteTitle || (brandName ? `${brandName}${settings?.jobTitle ? ` | ${settings.jobTitle}` : ''}` : '');
  const siteLogoUrl = settings?.siteLogoUrl || '/icon-classic.svg';
  const resumeUrl = settings?.resumeUrl || settings?.cvUrl || '';

  useEffect(() => {
    if (siteTitle) {
      document.title = siteTitle;
    }
    const favicon = document.querySelector("link[rel='icon']");
    if (favicon) {
      favicon.href = '/icon-classic.svg';
    }
  }, [siteTitle, siteLogoUrl]);

  return (
    <header
      className={`fixed top-0 inset-x-0 z-50 transition-all duration-300 ${
        scrolled
          ? 'bg-background/90 backdrop-blur-md border-b border-border'
          : 'bg-background border-b border-transparent'
      }`}
    >
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:start-4 focus:z-[100] focus:px-4 focus:py-2 focus:rounded-full focus:bg-foreground focus:text-surface focus:text-xs focus:font-medium"
      >
        Skip to main content
      </a>
      <div className="page-container h-16 sm:h-20 flex items-center justify-between">
        {/* Brand / Logo Mark */}
        <a
          href="/#"
          onClick={(e) => handleNavClick(e, '/#')}
          className="flex items-center group"
          aria-label={brandName ? `${brandName} Home` : 'Home'}
        >
          <img
            src={siteLogoUrl}
            alt={brandName || 'Logo'}
            className="h-8 w-auto rounded-lg transition-transform group-hover:scale-105"
            onError={(e) => { e.currentTarget.style.display = 'none'; }}
          />
        </a>

        {/* Desktop Nav Links per Reference Image 2 */}
        <nav className="hidden md:flex items-center gap-7 lg:gap-10" aria-label="Main Navigation">
          {NAV_LINKS.map((link) => (
            <a
              key={link.name}
              href={link.href}
              onClick={(e) => handleNavClick(e, link.href)}
              className="text-xs sm:text-sm font-normal text-muted hover:text-foreground transition-colors duration-200"
            >
              {link.name}
            </a>
          ))}
        </nav>

        {/* Desktop Right CTA: "Contact ↗" */}
        <div className="hidden md:flex items-center">
          <a
            href="/#contact"
            onClick={(e) => handleNavClick(e, '/#contact')}
            className="text-xs sm:text-sm font-normal text-foreground underline underline-offset-4 hover:text-muted transition-colors duration-200 inline-flex items-center gap-1"
          >
            <span>Contact</span>
            <span className="inline-block rtl:-scale-x-100 text-xs" aria-hidden="true">↗</span>
          </a>
        </div>

        {/* Mobile Toggle Button */}
        <button
          type="button"
          className="md:hidden text-foreground p-2 rounded-lg border border-border hover:bg-surface-muted transition-colors"
          onClick={() => setIsOpen(!isOpen)}
          aria-label={isOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={isOpen}
        >
          {isOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {isOpen && (
          <>
            <m.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsOpen(false)}
              className="md:hidden fixed inset-0 bg-foreground/20 backdrop-blur-sm z-[60]"
            />

            <m.div
              role="dialog"
              aria-modal="true"
              aria-label="Navigation menu"
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={spring}
              className="md:hidden fixed top-0 end-0 h-screen w-[280px] bg-surface border-s border-border p-6 flex flex-col z-[70]"
            >
              <div className="flex items-center justify-between pb-6 border-b border-border">
                <span className="text-sm font-semibold text-foreground tracking-tight">
                  {brandName}
                </span>
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  aria-label="Close navigation menu"
                  className="p-1.5 rounded-lg border border-border text-foreground hover:bg-surface-muted transition-colors"
                >
                  <X size={18} />
                </button>
              </div>

              <div className="flex flex-col gap-1 py-6">
                {NAV_LINKS.map((link) => (
                  <a
                    key={link.name}
                    href={link.href}
                    className="text-base font-normal text-muted hover:text-foreground py-3 border-b border-border/40 transition-colors"
                    onClick={(e) => handleNavClick(e, link.href)}
                  >
                    {link.name}
                  </a>
                ))}
              </div>

              <div className="mt-auto pt-6 border-t border-border flex flex-col gap-2.5">
                {resumeUrl && (
                  <a
                    href={resumeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full inline-flex items-center justify-center gap-1.5 bg-surface text-foreground border border-border rounded-full py-2.5 text-sm font-medium hover:bg-surface-muted transition-colors"
                    onClick={() => setIsOpen(false)}
                  >
                    <span>Download CV</span>
                    <span className="inline-block rtl:-scale-x-100 ms-0.5 text-xs" aria-hidden="true">→</span>
                  </a>
                )}

                <a
                  href="/#contact"
                  className="w-full inline-flex items-center justify-center gap-1.5 bg-foreground text-surface rounded-full py-2.5 text-sm font-medium hover:opacity-90 transition-opacity"
                  onClick={(e) => handleNavClick(e, '/#contact')}
                >
                  <span>Contact</span>
                  <span className="inline-block rtl:-scale-x-100 ms-0.5 text-xs" aria-hidden="true">↗</span>
                </a>
              </div>
            </m.div>
          </>
        )}
      </AnimatePresence>
    </header>
  );
};

export default Navbar;
