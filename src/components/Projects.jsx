import { useState, useMemo, memo } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { useProjects } from '../hooks/useData';

const INITIAL_DISPLAY_COUNT = 7;

const getProjectFallbackImage = (project) => {
  const p = ((project?.id || '') + ' ' + (project?.title || '') + ' ' + (project?.category || '')).toLowerCase();

  if (p.includes('khotoot') || p.includes('hibr') || p.includes('خطوط')) return '/images/projects/khotoot.jpg';
  if (p.includes('cardioseg') || p.includes('cardiac')) return '/images/projects/cardioseg-ai.png';
  if (p.includes('mnemos') || p.includes('agentic_memory') || p.includes('cognitive memory')) return '/images/projects/mnemos.webp';
  if (p.includes('sql-llm') || p.includes('text-to-sql') || p.includes('lora')) return '/images/projects/sql-llm.webp';
  if (p.includes('graph') || p.includes('graphrag') || p.includes('knowledge graph')) return '/images/projects/graphrag.webp';
  if (p.includes('langgraph') || p.includes('multiagent') || p.includes('multi-agent')) return '/images/projects/langgraph-agent.webp';
  if (p.includes('crew') || p.includes('procurement') || p.includes('search_agent')) return '/images/projects/crew-procurement.webp';
  if (p.includes('phishing') || p.includes('simulation') || p.includes('cybersecurity')) return '/images/projects/phishing-simulator.webp';
  if (p.includes('sentiment') || p.includes('review') || p.includes('semantic_analysis')) return '/images/projects/sentiment-analyzer.webp';
  if (p.includes('cv-inference') || p.includes('depi_back') || p.includes('yolo') || p.includes('traffic')) return '/images/projects/cv-yolo.webp';
  if (p.includes('thyrax') || p.includes('cancer')) return '/images/projects/thyrax.webp';
  return '/images/projects/project-placeholder.webp';
};

const Projects = memo(() => {
  const { projects: liveProjects, isLoading } = useProjects();
  const allProjects = useMemo(() => {
    const list = Array.isArray(liveProjects) ? [...liveProjects] : [];
    return list.sort((a, b) => (a.order ?? 999) - (b.order ?? 999));
  }, [liveProjects]);

  const [activeCategory, setActiveCategory] = useState('ALL');
  const [displayCount, setDisplayCount] = useState(INITIAL_DISPLAY_COUNT);

  const filteredProjects = useMemo(() => {
    if (activeCategory === 'ALL') return allProjects;
    return allProjects.filter((p) => p.category === activeCategory);
  }, [allProjects, activeCategory]);

  const visibleProjects = useMemo(
    () => filteredProjects.slice(0, displayCount),
    [filteredProjects, displayCount]
  );

  const hasMore = displayCount < filteredProjects.length;

  const handleCategoryChange = (catId) => {
    setActiveCategory(catId);
    setDisplayCount(INITIAL_DISPLAY_COUNT);
  };

  const leadProject = visibleProjects[0];
  const restProjects = visibleProjects.slice(1);

  return (
    <section id="projects" className="py-24 sm:py-32 relative bg-transparent border-t border-border/60">
      <div className="page-container">
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-12 sm:mb-16">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full border border-border text-xs font-medium text-foreground tracking-wide mb-4 bg-surface">
            <span className="text-[7px] text-foreground" aria-hidden="true">●</span>
            <span>Projects</span>
          </div>

          <h2 className="text-4xl md:text-5xl font-light tracking-tight text-foreground leading-[1.12]">
            Latest Works
          </h2>

          <p className="text-muted text-sm sm:text-base font-normal leading-relaxed mt-4 max-w-xl mx-auto">
            Production systems, autonomous AI agents, medical computer vision pipelines, and scalable architectures.
          </p>

          {/* Centered Filter Pills */}
          <div className="flex flex-wrap items-center justify-center gap-2 mt-6">
            {[
              { id: 'ALL', label: 'All' },
              { id: 'genai', label: 'GenAI & Agents' },
              { id: 'ai_ml', label: 'Computer Vision & ML' },
              { id: 'backend', label: 'Clean Architecture' },
            ].map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => handleCategoryChange(cat.id)}
                className={`px-3.5 py-1 rounded-full text-xs font-medium border transition-colors cursor-pointer ${
                  activeCategory === cat.id
                    ? 'bg-foreground text-surface border-foreground'
                    : 'bg-surface text-muted border-border hover:text-foreground'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>
        </div>

        {/* Projects Gallery */}
        {isLoading ? (
          <div className="rounded-lg border border-border bg-surface p-12 text-center text-sm text-muted">
            Loading projects…
          </div>
        ) : visibleProjects.length === 0 ? (
          <div className="rounded-lg border border-border bg-surface p-12 text-center text-sm text-muted">
            No projects found in this category.
          </div>
        ) : (
          <div className="space-y-8 sm:space-y-10">
            {/* Flagship Featured Card (Editorial 2-Column Horizontal Spotlight) */}
            {leadProject && (() => {
              const imgSrc = leadProject.imageUrl || getProjectFallbackImage(leadProject);
              const tags = (leadProject.caseStudy?.stack || leadProject.techStack || leadProject.tags || []).slice(0, 4);

              return (
                <Link
                  to={`/projects/${leadProject.id}`}
                  className="group grid grid-cols-1 lg:grid-cols-12 rounded-lg border border-border bg-surface overflow-hidden hover:border-foreground/30 transition-colors text-start"
                >
                  {/* Visual Preview */}
                  <div className="lg:col-span-7 relative aspect-[16/10] lg:aspect-auto lg:min-h-[340px] bg-surface-muted overflow-hidden">
                    <img
                      src={imgSrc}
                      alt={leadProject.title}
                      loading="lazy"
                      className="w-full h-full object-cover object-top transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                      onError={(e) => {
                        if (!e.currentTarget.dataset.fallbackTried) {
                          e.currentTarget.dataset.fallbackTried = 'true';
                          e.currentTarget.src = getProjectFallbackImage(leadProject);
                        }
                      }}
                    />
                    <div className="absolute inset-0 bg-foreground/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
                      <div className="w-12 h-12 rounded-full bg-foreground text-surface flex items-center justify-center transform scale-90 group-hover:scale-100 transition-transform duration-300">
                        <ArrowUpRight className="w-5 h-5" />
                      </div>
                    </div>
                  </div>

                  {/* Editorial Info Panel */}
                  <div className="lg:col-span-5 p-6 sm:p-8 flex flex-col justify-between border-t lg:border-t-0 lg:border-s border-border">
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-4">
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-surface-muted border border-border text-[10px] font-medium uppercase tracking-wider text-foreground">
                          <span className="w-1.5 h-1.5 rounded-full bg-foreground" />
                          <span>Featured</span>
                        </span>
                        <span className="text-[11px] font-mono text-muted">01</span>
                      </div>

                      <h3 className="font-display text-xl sm:text-2xl font-normal text-foreground tracking-tight leading-snug group-hover:text-muted transition-colors">
                        {leadProject.title}
                      </h3>

                      <p className="text-xs text-muted mt-1.5">
                        {leadProject.categoryLabel || leadProject.category}
                      </p>

                      {(leadProject.summary || leadProject.description) && (
                        <p className="text-xs sm:text-sm text-muted leading-relaxed mt-4 line-clamp-3">
                          {leadProject.summary || leadProject.description}
                        </p>
                      )}
                    </div>

                    <div className="mt-6 pt-4 border-t border-border/60 flex items-center justify-between gap-3">
                      <div className="flex flex-wrap gap-1.5 min-w-0">
                        {tags.map((tag) => (
                          <span
                            key={tag}
                            className="px-2 py-0.5 rounded-full bg-background border border-border text-[10px] text-muted"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                      <span className="shrink-0 inline-flex items-center gap-1 text-xs font-medium text-foreground group-hover:translate-x-0.5 transition-transform">
                        <span>Inspect</span>
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </span>
                    </div>
                  </div>
                </Link>
              );
            })()}

            {/* Clean 3-Column Editorial Gallery */}
            {restProjects.length > 0 && (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
                {restProjects.map((project, idx) => {
                  const imgSrc = project.imageUrl || getProjectFallbackImage(project);
                  const tags = (project.caseStudy?.stack || project.techStack || project.tags || []).slice(0, 2);

                  return (
                    <Link
                      key={project.id}
                      to={`/projects/${project.id}`}
                      className="group flex flex-col text-start rounded-lg border border-border bg-surface overflow-hidden hover:border-foreground/30 hover:-translate-y-1 transition-all duration-300"
                    >
                      {/* 4/3 Framed Preview */}
                      <div className="relative aspect-[4/3] w-full overflow-hidden bg-surface-muted border-b border-border">
                        <img
                          src={imgSrc}
                          alt={project.title}
                          loading="lazy"
                          className="w-full h-full object-cover object-top transition-transform duration-500 ease-out group-hover:scale-105"
                          onError={(e) => {
                            if (!e.currentTarget.dataset.fallbackTried) {
                              e.currentTarget.dataset.fallbackTried = 'true';
                              e.currentTarget.src = getProjectFallbackImage(project);
                            }
                          }}
                        />

                        {/* Hover Overlay */}
                        <div className="absolute inset-0 flex flex-col justify-between p-4 bg-foreground/25 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                          <div className="flex justify-end">
                            <span className="px-2 py-0.5 rounded-full bg-surface/90 text-foreground text-[10px] font-mono">
                              {String(idx + 2).padStart(2, '0')}
                            </span>
                          </div>
                          <div className="flex items-center justify-center">
                            <div className="w-11 h-11 rounded-full bg-foreground text-surface flex items-center justify-center transform scale-90 group-hover:scale-100 transition-transform duration-300">
                              <ArrowUpRight className="w-4 h-4" />
                            </div>
                          </div>
                          <div className="flex items-center justify-between text-[11px] text-surface font-medium">
                            <span>Case Study</span>
                            <span>{project.repoUrl ? 'github.com ↗' : 'overview ↗'}</span>
                          </div>
                        </div>
                      </div>

                      {/* Card Body */}
                      <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between gap-3">
                        <div>
                          <h3 className="text-sm font-medium text-foreground leading-snug line-clamp-2 group-hover:text-muted transition-colors">
                            {project.title}
                          </h3>
                          <p className="text-xs text-muted mt-1 truncate">
                            {project.categoryLabel || project.category}
                          </p>
                        </div>

                        {tags.length > 0 && (
                          <div className="flex items-center justify-between gap-2 pt-3 border-t border-border/50">
                            <div className="flex items-center gap-1.5 min-w-0 overflow-hidden">
                              {tags.map((tag) => (
                                <span
                                  key={tag}
                                  className="px-2 py-0.5 rounded-full bg-background border border-border text-[10px] text-muted truncate"
                                >
                                  {tag}
                                </span>
                              ))}
                            </div>
                            <ArrowUpRight className="w-3.5 h-3.5 text-muted group-hover:text-foreground shrink-0 transition-colors" />
                          </div>
                        )}
                      </div>
                    </Link>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* Bottom "View More" Action */}
        {hasMore && (
          <div className="mt-14 sm:mt-16 text-center">
            <button
              type="button"
              onClick={() => setDisplayCount((prev) => prev + 6)}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-border bg-surface text-xs font-medium text-foreground hover:border-foreground/40 transition-colors cursor-pointer"
            >
              <span>Load more projects</span>
              <span aria-hidden="true">↓</span>
            </button>
          </div>
        )}
      </div>
    </section>
  );
});

Projects.displayName = 'Projects';

export default Projects;
