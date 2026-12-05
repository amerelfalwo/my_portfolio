import { memo, useMemo } from 'react';
import { m } from 'framer-motion';
import { useSkills } from '../hooks/useData';
import { getToolIconUrl, resolveSkillIconUrl } from '../utils/getToolIcon';

const SHELF_META = [
  {
    id: 'ai-ml',
    code: '01',
    title: 'AI, Deep Learning & Computer Vision',
  },
  {
    id: 'genai',
    code: '02',
    title: 'Generative AI & Agentic Workflows',
  },
  {
    id: 'backend-systems',
    code: '03',
    title: 'Backend & Systems Engineering',
  },
  {
    id: 'frontend-web',
    code: '04',
    title: 'Web & Frontend Development',
  },
];

const SkillPlaque = memo(function SkillPlaque({ tool, index }) {
  const iconUrl = resolveSkillIconUrl(tool.name, tool.icon);
  const fallbackIconUrl = getToolIconUrl(tool.name);

  return (
    <m.div
      initial={{ opacity: 0, y: 12 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.35, delay: Math.min(index * 0.04, 0.32), ease: 'easeOut' }}
      className="group relative flex flex-col items-center"
    >
      {/* Tactile Ceramic/Acrylic Plaque Resting on the Shelf */}
      <div className="relative z-10 flex items-center gap-2.5 px-3.5 sm:px-4 py-2.5 sm:py-3 rounded-lg border border-border bg-surface shadow-[0_3px_0_rgba(0,0,0,0.06),0_6px_14px_-4px_rgba(0,0,0,0.09)] transition-all duration-300 ease-out group-hover:-translate-y-2 group-hover:border-foreground/35 group-hover:shadow-[0_12px_24px_-6px_rgba(0,0,0,0.14)] select-none">
        {iconUrl && (
          <img
            src={iconUrl}
            alt=""
            className="w-4 h-4 sm:w-[18px] sm:h-[18px] object-contain shrink-0 grayscale group-hover:grayscale-0 transition-all duration-300"
            loading="lazy"
            onError={(e) => {
              const img = e.currentTarget;
              if (!img.dataset.fallbackApplied && fallbackIconUrl && img.getAttribute('src') !== fallbackIconUrl) {
                img.dataset.fallbackApplied = '1';
                img.src = fallbackIconUrl;
                return;
              }
              img.style.display = 'none';
            }}
          />
        )}
        <span className="text-xs sm:text-sm font-medium text-foreground tracking-tight whitespace-nowrap">
          {tool.name}
        </span>
      </div>

      {/* Contact Shadow Grounding the Plaque onto the Shelf Surface */}
      <div
        aria-hidden="true"
        className="w-[78%] h-1.5 -mt-0.5 rounded-full bg-black/[0.12] blur-[3px] transition-all duration-300 group-hover:w-[62%] group-hover:opacity-45"
      />
    </m.div>
  );
});

const Skills = memo(() => {
  const { skills: liveSkills, isLoading } = useSkills();

  const shelves = useMemo(() => {
    if (!Array.isArray(liveSkills) || liveSkills.length === 0) {
      return [];
    }

    const categoryMap = Object.fromEntries(
      SHELF_META.map((g) => [g.id, { ...g, tools: [] }])
    );

    const normalizeCat = (cat, name) => {
      const c = (cat || '').toLowerCase();
      const n = (name || '').toLowerCase();
      if (['ai_ml', 'deep_learning', 'computer_vision', 'data_science', 'ai-ml'].includes(c)) return 'ai-ml';
      if (['genai', 'nlp_ai', 'gen-ai', 'nlp'].includes(c)) return 'genai';
      if (['frontend', 'frontend-web', 'ui'].includes(c)) return 'frontend-web';
      if (['react', 'next.js', 'javascript', 'typescript', 'tailwind', 'html', 'css', 'vue'].some((t) => n.includes(t))) {
        return 'frontend-web';
      }
      return 'backend-systems';
    };

    const sorted = [...liveSkills].sort((a, b) => (b.importance ?? 1) - (a.importance ?? 1));

    sorted.forEach((skill) => {
      const targetGroup = normalizeCat(skill.category, skill.name);
      if (categoryMap[targetGroup]) {
        const exists = categoryMap[targetGroup].tools.some(
          (t) => t.name.toLowerCase() === skill.name.toLowerCase()
        );
        if (!exists) {
          categoryMap[targetGroup].tools.push({
            name: skill.name,
            icon: skill.icon,
          });
        }
      }
    });

    return Object.values(categoryMap).filter((g) => g.tools.length > 0);
  }, [liveSkills]);

  return (
    <section id="skills" className="py-24 sm:py-32 relative bg-transparent border-t border-border/60">
      <div className="page-container">
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-16 sm:mb-20">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full border border-border text-xs font-medium text-foreground tracking-wide mb-4 bg-surface">
            <span className="text-[7px] text-foreground" aria-hidden="true">●</span>
            <span>Skills</span>
          </div>

          <h2 className="text-4xl md:text-5xl font-light tracking-tight text-foreground leading-[1.12]">
            Technologies &amp; tools
          </h2>

          <p className="text-muted text-sm sm:text-base font-normal leading-relaxed mt-4 max-w-xl mx-auto">
            Tools and frameworks I use for deep learning, computer vision, LLM applications, and backend services.
          </p>
        </div>

        {/* Architectural Floating Display Shelves */}
        {isLoading ? (
          <div className="rounded-lg border border-border bg-surface p-12 text-center text-sm text-muted">
            Loading skills…
          </div>
        ) : shelves.length === 0 ? (
          <div className="rounded-lg border border-border bg-surface p-12 text-center text-sm text-muted">
            No skills added yet. Manage skills from the admin dashboard.
          </div>
        ) : (
          <div className="space-y-14 sm:space-y-16">
            {shelves.map((shelf) => (
              <div key={shelf.id} className="relative text-start">
                {/* Shelf Label Header */}
                <div className="flex items-baseline justify-between gap-4 mb-5 px-1">
                  <div className="flex items-baseline gap-2.5">
                    <span className="text-[11px] font-mono text-muted">
                      {shelf.code}
                    </span>
                    <h3 className="text-sm sm:text-base font-medium text-foreground tracking-tight">
                      {shelf.title}
                    </h3>
                  </div>
                  <span className="text-[11px] font-mono text-muted shrink-0">
                    {String(shelf.tools.length).padStart(2, '0')} items
                  </span>
                </div>

                {/* Items Resting Directly on the Shelf */}
                <div className="relative px-3 sm:px-6 pb-2 flex flex-wrap items-end gap-x-3 gap-y-4 sm:gap-x-3.5">
                  {shelf.tools.map((tool, idx) => (
                    <SkillPlaque key={tool.name} tool={tool} index={idx} />
                  ))}
                </div>

                {/* 3D Floating Architectural Shelf Ledge */}
                <div aria-hidden="true" className="relative w-full">
                  {/* Top angled shelf surface */}
                  <div
                    className="h-3.5 w-full rounded-t-[4px] border-x border-t border-border"
                    style={{
                      background: 'linear-gradient(180deg, #F3F3F3 0%, #FFFFFF 100%)',
                    }}
                  />
                  {/* Front edge thickness lip */}
                  <div
                    className="h-2.5 w-full rounded-b-[4px] border border-border shadow-[0_14px_24px_-8px_rgba(0,0,0,0.16)]"
                    style={{
                      background: 'linear-gradient(180deg, #FFFFFF 0%, #E9E9E9 55%, #DCDCDC 100%)',
                    }}
                  />
                  {/* Soft wall cast shadow underneath the shelf */}
                  <div
                    className="mx-3 h-3 rounded-b-full blur-md opacity-45"
                    style={{
                      background: 'linear-gradient(180deg, rgba(0,0,0,0.16) 0%, transparent 100%)',
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
});

Skills.displayName = 'Skills';

export default Skills;
