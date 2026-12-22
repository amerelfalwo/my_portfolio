const WEBP_MIGRATION_MAP = {
  '/images/projects/shelf-gap.jpg': '/images/projects/shelf-gap.webp',
  '/images/projects/cardioseg-ai.png': '/images/projects/cardioseg-ai.webp',
  '/images/projects/khotoot.jpg': '/images/projects/khotoot.webp',
  '/depi-ai-ml.jpg': '/depi-ai-ml.webp',
};

/**
 * Upgrade known local JPG/PNG asset paths to their WebP equivalents.
 */
export function normalizeImageUrl(url) {
  if (!url || typeof url !== 'string') return '';
  const trimmed = url.trim();
  return WEBP_MIGRATION_MAP[trimmed] || trimmed;
}

/**
 * Resolve a domain-matched fallback image for a project when no imageUrl is set
 * or when the primary image fails to load.
 */
export function getProjectFallbackImage(project) {
  const p = `${project?.id || ''} ${project?.title || ''} ${project?.category || ''}`.toLowerCase();

  if (p.includes('khotoot') || p.includes('hibr') || p.includes('خطوط')) return '/images/projects/khotoot.webp';
  if (p.includes('cardioseg') || p.includes('cardiac')) return '/images/projects/cardioseg-ai.webp';
  if (p.includes('shelf') || p.includes('shelfgap') || p.includes('retail')) return '/images/projects/shelf-gap.webp';
  if (p.includes('mnemos') || p.includes('agentic_memory') || p.includes('cognitive memory')) return '/images/projects/mnemos.webp';
  if (p.includes('sql-llm') || p.includes('text-to-sql') || p.includes('lora')) return '/images/projects/sql-llm.webp';
  if (p.includes('graph') || p.includes('graphrag') || p.includes('knowledge graph')) return '/images/projects/graphrag.webp';
  if (p.includes('langgraph') || p.includes('multiagent') || p.includes('multi-agent')) return '/images/projects/langgraph-agent.webp';
  if (p.includes('crew') || p.includes('procurement') || p.includes('search_agent')) return '/images/projects/crew-procurement.webp';
  if (p.includes('phishing') || p.includes('simulation') || p.includes('cybersecurity')) return '/images/projects/phishing-simulator.webp';
  if (p.includes('sentiment') || p.includes('review') || p.includes('semantic_analysis')) return '/images/projects/sentiment-analyzer.webp';
  if (p.includes('cv-inference') || p.includes('depi_back') || p.includes('yolo') || p.includes('vehicle') || p.includes('traffic')) return '/images/projects/cv-yolo.webp';
  if (p.includes('thyrax') || p.includes('cancer')) return '/images/projects/thyrax.webp';
  if (p.includes('mri') || p.includes('tumour')) return '/images/projects/brain-tumour.webp';
  if (p.includes('segmentation') || p.includes('wsss')) return '/images/projects/wsss.webp';
  if (p.includes('structural') || p.includes('sensor')) return '/images/projects/structural.webp';
  if (p.includes('medical') || p.includes('report')) return '/images/projects/medical-report.webp';
  if (p.includes('customer') || p.includes('analytics')) return '/images/projects/customer-segmentation.webp';
  return '/images/projects/project-placeholder.webp';
}

export function resolveProjectImage(project) {
  const raw = normalizeImageUrl(project?.imageUrl || project?.image || '');
  return raw || getProjectFallbackImage(project);
}
