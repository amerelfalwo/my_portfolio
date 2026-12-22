import { useState, useMemo, useEffect, memo } from 'react';
import { X, ExternalLink, ShieldCheck } from 'lucide-react';
import { useCertificates, useEducationDegree } from '../hooks/useData';
import { normalizeImageUrl } from '../utils/projectImages';
import CertificateBook from './CertificateBook';

const Education = memo(() => {
  const { certificates: fetchedCerts, isLoading: certsLoading } = useCertificates();
  const { education } = useEducationDegree();
  const [selectedCert, setSelectedCert] = useState(null);

  useEffect(() => {
    if (!selectedCert) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') setSelectedCert(null);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedCert]);

  const certifications = useMemo(() => {
    if (Array.isArray(fetchedCerts) && fetchedCerts.length > 0) {
      return [...fetchedCerts].sort((a, b) => new Date(b.date || 0) - new Date(a.date || 0));
    }
    return [];
  }, [fetchedCerts]);

  const degreeInfo = useMemo(() => {
    if (!education) return null;
    const uni = education.university || '';
    const sub = education.major || education.location || '';
    return {
      degree: education.degree || '',
      subline: [uni, sub].filter(Boolean).join(' • '),
      honors: education.honors || '',
      period: education.period || '',
      description: education.description || '',
      badge: education.badge || '',
    };
  }, [education]);

  const formatDate = (dateStr) => {
    if (!dateStr) return '';
    try {
      const d = new Date(dateStr);
      if (isNaN(d.getTime())) return dateStr;
      return d.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
    } catch {
      return dateStr;
    }
  };

  return (
    <section id="education" className="relative bg-transparent border-t border-border/60">
      {/* 3D Scroll-Driven Certificates Book */}
      {certsLoading ? (
        <div className="page-container py-24 text-center text-sm text-muted">
          Loading certificates…
        </div>
      ) : certifications.length > 0 ? (
        <CertificateBook
          certifications={certifications}
          onSelectCert={setSelectedCert}
          formatDate={formatDate}
        />
      ) : null}

      {/* Academic Degree Section */}
      {degreeInfo && (
      <div className="page-container pb-24 sm:pb-32">
        <div className="pt-12 border-t border-border/60 text-start">
          <div className="inline-flex items-center gap-2 text-xs font-medium text-muted tracking-wide mb-3">
            <span className="text-[8px] text-foreground" aria-hidden="true">●</span>
            <span>Academic Background</span>
          </div>

          <div className="bg-surface rounded-lg border border-border p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div>
              {(degreeInfo.honors || degreeInfo.period) && (
                <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full text-[11px] font-medium bg-surface-muted text-foreground mb-3">
                  {degreeInfo.honors && <span>{degreeInfo.honors}</span>}
                  {degreeInfo.honors && degreeInfo.period && <span className="text-muted">•</span>}
                  {degreeInfo.period && <span>{degreeInfo.period}</span>}
                </div>
              )}

              <h3 className="text-lg sm:text-xl font-medium text-foreground tracking-tight">
                {degreeInfo.degree}
              </h3>

              {degreeInfo.subline && (
                <p className="text-xs sm:text-sm text-muted mt-1 font-normal">
                  {degreeInfo.subline}
                </p>
              )}

              {degreeInfo.description && (
                <p className="text-xs text-muted/80 mt-3 font-normal max-w-2xl leading-relaxed">
                  {degreeInfo.description}
                </p>
              )}
            </div>

            {degreeInfo.badge && (
              <div className="shrink-0 flex items-center gap-2">
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-border text-xs font-medium text-foreground bg-surface-muted/60">
                  <ShieldCheck className="w-3.5 h-3.5 text-foreground" />
                  <span>{degreeInfo.badge}</span>
                </span>
              </div>
            )}
          </div>
        </div>
      </div>
      )}

      {/* Modal for viewing certificate details / preview */}
      {selectedCert && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="cert-modal-title"
          onClick={() => setSelectedCert(null)}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-foreground/40 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-w-2xl w-full bg-surface border border-border rounded-lg p-6 sm:p-7 text-start"
          >
            <div className="flex items-start justify-between gap-4 pb-4 border-b border-border">
              <div>
                <div className="inline-flex items-center gap-1.5 text-xs text-muted font-medium mb-1">
                  <ShieldCheck className="w-4 h-4 text-foreground" />
                  <span>Verified Credential</span>
                  {selectedCert.year && <span>• {selectedCert.year}</span>}
                </div>
                <h3 id="cert-modal-title" className="text-lg sm:text-xl font-medium text-foreground tracking-tight leading-snug">
                  {selectedCert.title}
                </h3>
                <p className="text-xs sm:text-sm text-muted mt-1">
                  Issued by <span className="text-foreground font-medium">{selectedCert.issuer}</span>
                  {selectedCert.status ? ` • ${selectedCert.status}` : ''}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setSelectedCert(null)}
                aria-label="Close dialog"
                className="p-2 rounded-full border border-border text-foreground hover:bg-surface-muted transition-colors shrink-0"
              >
                <X size={16} />
              </button>
            </div>

            {/* Certificate Visual or Preview Image */}
            {(selectedCert.imageUrl || selectedCert.image) ? (
              <div className="mt-5 max-h-[60vh] overflow-auto rounded-lg border border-border bg-surface-muted flex items-center justify-center">
                <img
                  src={normalizeImageUrl(selectedCert.imageUrl || selectedCert.image)}
                  alt={selectedCert.title}
                  decoding="async"
                  className="w-full h-auto max-h-[58vh] object-contain rounded-lg"
                />
              </div>
            ) : (
              <div className="mt-5 p-6 rounded-lg border border-border bg-surface-muted/40">
                <p className="text-sm text-foreground/85 leading-relaxed font-normal">
                  {selectedCert.description}
                </p>
              </div>
            )}

            {/* Modal Actions */}
            <div className="mt-6 flex items-center justify-between gap-3 pt-4 border-t border-border">
              {selectedCert.badge && (
                <span className="text-xs uppercase tracking-wider font-medium text-muted">
                  {selectedCert.badge}
                </span>
              )}
              {selectedCert.credentialUrl ? (
                <a
                  href={selectedCert.credentialUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-foreground text-surface text-xs font-medium hover:opacity-90 transition-opacity"
                >
                  <span>Verify Credential</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              ) : (
                <button
                  type="button"
                  onClick={() => setSelectedCert(null)}
                  className="px-4 py-2 rounded-full border border-border text-xs font-medium text-foreground hover:bg-surface-muted transition-colors ms-auto"
                >
                  Close
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
});

Education.displayName = 'Education';

export default Education;
