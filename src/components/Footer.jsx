import { useMemo, useCallback } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useSettings } from '../hooks/useData';

const FOOTER_LINKS = [
  { name: 'About', href: '/#about' },
  { name: 'Projects', href: '/#projects' },
  { name: 'Skills', href: '/#skills' },
  { name: 'Trainings', href: '/#trainings' },
  { name: 'Certificates', href: '/#education' },
  { name: 'Contact', href: '/#contact' },
];

const Footer = () => {
  const { settings } = useSettings();
  const location = useLocation();
  const navigate = useNavigate();

  const logoText = useMemo(() => {
    return settings?.logoText || settings?.fullName || settings?.name || '';
  }, [settings?.logoText, settings?.fullName, settings?.name]);

  const jobTitle = settings?.jobTitle || settings?.title || '';
  const locationText = settings?.location || '';

  const handleLinkClick = useCallback(
    (e, href) => {
      const hashIndex = href.indexOf('#');
      if (hashIndex === -1) return;
      const sectionId = href.slice(hashIndex + 1);
      e.preventDefault();

      const scrollToTarget = () => {
        window.dispatchEvent(new Event('mount-all-sections'));
        const align = (attempt = 0) => {
          const el = document.getElementById(sectionId);
          if (el) {
            const top = el.getBoundingClientRect().top + window.scrollY - 80;
            window.scrollTo({ top: Math.max(0, top), behavior: attempt === 0 ? 'smooth' : 'auto' });
          }
          if (attempt < 3) {
            window.setTimeout(() => align(attempt + 1), attempt === 0 ? 180 : 250);
          }
        };
        requestAnimationFrame(() => align(0));
      };

      if (location.pathname === '/') {
        window.history.pushState(null, '', `/#${sectionId}`);
        scrollToTarget();
      } else {
        navigate(`/#${sectionId}`);
        window.setTimeout(scrollToTarget, 120);
      }
    },
    [location.pathname, navigate]
  );

  return (
    <footer className="border-t border-border bg-background py-16">
      <div className="page-container">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-8 mb-12">
          <div>
            <h2 className="text-xl font-bold tracking-tight text-foreground mb-1">
              {logoText}
            </h2>
            <p className="text-xs uppercase font-medium tracking-wider text-muted">
              {jobTitle}
            </p>
          </div>

          <nav aria-label="Footer Navigation" className="flex flex-wrap items-center gap-6 text-sm font-medium text-muted">
            {FOOTER_LINKS.map((link) => (
              <a
                key={link.name}
                href={link.href}
                onClick={(e) => handleLinkClick(e, link.href)}
                className="hover:text-foreground transition-colors"
              >
                {link.name}
              </a>
            ))}
          </nav>
        </div>

        <div className="pt-8 border-t border-border flex flex-col sm:flex-row justify-between items-center gap-4 text-xs text-muted">
          <p>© {new Date().getFullYear()} {settings?.fullName || settings?.name || ''}. All rights reserved.</p>
          {(jobTitle || locationText) && (
            <p className="font-mono text-[11px] uppercase tracking-wider">
              {[jobTitle, locationText].filter(Boolean).join(' • ')}
            </p>
          )}
        </div>
      </div>
    </footer>
  );
};

export default Footer;
