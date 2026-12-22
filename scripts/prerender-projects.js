/**
 * Build-time SEO & GEO pre-renderer for individual project pages (/projects/:id).
 *
 * Reads dist/index.html after `vite build` and writes dist/projects/<id>/index.html
 * with project-specific <title>, <meta description>, canonical URL, Open Graph /
 * Twitter Card image (using the project's actual image), JSON-LD SoftwareSourceCode,
 * and semantic static HTML for non-JS search & AI crawlers.
 *
 * Fetches live projects from MongoDB when MONGO_URI is available, with graceful
 * fallback to a static manifest so offline builds never fail.
 */
import 'dotenv/config';
import fs from 'node:fs/promises';
import path from 'node:path';

const SITE_URL = 'https://amir-elrifai.vercel.app';
const DIST_DIR = path.resolve(process.cwd(), 'dist');

const WEBP_MIGRATION = {
  '/images/projects/shelf-gap.jpg': '/images/projects/shelf-gap.webp',
  '/images/projects/cardioseg-ai.png': '/images/projects/cardioseg-ai.webp',
  '/images/projects/khotoot.jpg': '/images/projects/khotoot.webp',
};

const FALLBACK_PROJECTS = [
  {
    id: '6ad9ac7eb1b2b6ec8a3d9936',
    title: 'ThyraX — Thyroid Cancer Clinical Decision Support System',
    summary: 'Multimodal biomedical imaging and clinical decision support platform combining Attention U-Net (0.83 Dice), EfficientNet-B4 (95% accuracy), and async ONNX Runtime inference across 11,545 ultrasound scans.',
    imageUrl: 'https://res.cloudinary.com/iqldv0aa/image/upload/v1796243288/pwcq68fdbqlsp6mngqtk.png',
    repoUrl: 'https://github.com/amerelfalwo/ThyraXCDSS',
    liveUrl: 'https://thyrax.site',
    tags: ['PyTorch', 'FastAPI', 'ONNX Runtime', 'Docker', 'Redis'],
  },
  {
    id: '6b1dc825e3c02122686192db',
    title: 'Khotoot (خطوط) — Native Linux Handwriting & Offline OCR Desktop App',
    summary: 'Native Linux-only Tauri v2 + Rust handwriting canvas with offline Arabic/English ONNX Runtime OCR (PaddleOCR & TrOCR).',
    imageUrl: 'https://res.cloudinary.com/iqldv0aa/image/upload/v1797142162/lmzxbzzppyxo9qdrjmtv.png',
    repoUrl: 'https://github.com/amerelfalwo/Khotoot',
    tags: ['Rust', 'Tauri v2', 'ONNX Runtime', 'React', 'TypeScript'],
  },
  {
    id: '6b1d9467e3c0212268615f31',
    title: 'CardioSeg AI — Cardiac CT Segmentation Platform',
    summary: 'End-to-end cardiac CT segmentation platform achieving 0.9253 Mean Dice and 0.8653 Mean IoU with FP32 ONNX inference.',
    imageUrl: '/images/projects/cardioseg-ai.webp',
    repoUrl: 'https://github.com/amerelfalwo/heart',
    tags: ['TensorFlow', 'ONNX Runtime', 'FastAPI', 'React'],
  },
  {
    id: '6b14236fb709350c005bb821',
    title: 'ShelfGap AI — Retail Empty Shelf & Out-of-Stock Detection',
    summary: 'Fine-tuned YOLO26s retail shelf gap detector at 960px resolution achieving 0.677 F1@0.5 (+2.2x over zero-shot VLM baselines).',
    imageUrl: 'https://res.cloudinary.com/iqldv0aa/image/upload/v1796482442/uftiltrsqbsbaqujnwi6.png',
    repoUrl: 'https://github.com/amerelfalwo/shelf_gab',
    tags: ['PyTorch', 'YOLO26s', 'FastAPI'],
  },
  {
    id: '6ad9ac7eb1b2b6ec8a3d993a',
    title: 'Atlas — Enterprise Vectorless RAG & Document Intelligence Platform',
    summary: 'Hierarchical tree-search Vectorless RAG platform achieving 87.7% answer correctness and 90.7% faithfulness without embeddings or chunking.',
    imageUrl: 'https://res.cloudinary.com/iqldv0aa/image/upload/v1796241886/dsyxrorsnjwaasjkgvem.png',
    repoUrl: 'https://github.com/amerelfalwo/pageindex_RAG',
    liveUrl: 'https://vectorless-front.vercel.app',
    tags: ['Python', 'FastAPI', 'React', 'PostgreSQL'],
  },
  {
    id: '6ad9ac7eb1b2b6ec8a3d9938',
    title: 'SQL-LLM — Text-to-SQL Laboratory & Benchmark Engine',
    summary: 'LoRA fine-tuned Qwen2.5-Coder-3B Text-to-SQL engine lifting execution accuracy from 57.0% to 69.5% and valid SQL to 97.5%.',
    imageUrl: 'https://res.cloudinary.com/iqldv0aa/image/upload/v1796243024/jvji3azlwivnvprjbnku.png',
    repoUrl: 'https://github.com/amerelfalwo/SQL-LLM',
    liveUrl: 'https://huggingface.co/amer003100/qwen2.5-coder-3b-text-to-sql-lora',
    tags: ['Python', 'LoRA', 'Qwen2.5-Coder', 'SQL'],
  },
  {
    id: '6ad9ac7eb1b2b6ec8a3d9937',
    title: 'Mnemos — Cognitive Memory & Reflection Engine for Autonomous Agents',
    summary: 'CoALA-based 4-layer cognitive memory engine for autonomous AI agents built on LangGraph and Weaviate with prompt-injection guardrails.',
    imageUrl: 'https://res.cloudinary.com/iqldv0aa/image/upload/v1796241778/jyc4xxn7i74efefepcyi.png',
    repoUrl: 'https://github.com/amerelfalwo/agentic_memory',
    liveUrl: 'https://rapid-geode-upm1g2t.vercel.app',
    tags: ['LangGraph', 'Weaviate', 'FastAPI', 'Next.js'],
  },
  {
    id: '6ad9ac7eb1b2b6ec8a3d9945',
    title: 'E-Commerce Customer Support RAG System & pgvector',
    summary: 'Production RAG backend using PostgreSQL pgvector with hybrid sparse-dense search, HNSW indexing, LangChain, and FastAPI.',
    imageUrl: 'https://res.cloudinary.com/iqldv0aa/image/upload/v1796477686/h5fvytwasovilxtv9p2f.png',
    repoUrl: 'https://github.com/amerelfalwo/RAG_PostgreSQL',
    liveUrl: 'https://rag-postgresql.vercel.app/',
    tags: ['Python', 'PostgreSQL', 'pgvector', 'LangChain', 'FastAPI'],
  },
  {
    id: '6ad9ac7eb1b2b6ec8a3d993b',
    title: 'Enterprise Resource Planning (ERP) Clean Architecture System',
    summary: 'Multi-tenant Clean Architecture ERP backend with tenant isolation, FIFO inventory costing, and JWT RBAC.',
    imageUrl: 'https://res.cloudinary.com/iqldv0aa/image/upload/v1796243127/razo1ho5rlav11jyuijg.png',
    repoUrl: 'https://github.com/amerelfalwo/ERB_System',
    liveUrl: 'https://erd-front.vercel.app',
    tags: ['Python', 'FastAPI', 'Clean Architecture', 'PostgreSQL', 'React'],
  },
  {
    id: '6ad9ac7eb1b2b6ec8a3d993d',
    title: 'AI Procurement & Market Research Agent (X_Rank)',
    summary: '4-agent CrewAI pipeline compiling multi-vendor procurement reports in under 3 minutes with strict Pydantic schemas.',
    imageUrl: 'https://res.cloudinary.com/iqldv0aa/image/upload/v1796474387/orwcajircbztgqhld6z4.png',
    repoUrl: 'https://github.com/amerelfalwo/search_agent_crew',
    tags: ['CrewAI', 'Gemini', 'Python', 'Pydantic'],
  },
  {
    id: '6ad9ac7eb1b2b6ec8a3d9940',
    title: 'Cybersecurity AI Adversarial Phishing Simulator',
    summary: 'Bilingual (Arabic & English) LLM simulator training enterprise teams against social engineering and spear-phishing.',
    imageUrl: 'https://res.cloudinary.com/iqldv0aa/image/upload/v1796479601/wgagq8wk0qghlkd0yc8r.png',
    repoUrl: 'https://github.com/amerelfalwo/simulation_bot',
    liveUrl: 'https://amirelrefai-securitychatbot.hf.space',
    tags: ['Python', 'FastAPI', 'LLMs', 'Cybersecurity'],
  },
];

function escapeHtml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function toAbsoluteImageUrl(rawUrl) {
  const trimmed = (rawUrl || '').trim();
  if (!trimmed) return `${SITE_URL}/hero.webp`;
  const normalized = WEBP_MIGRATION[trimmed] || trimmed;
  if (/^https?:\/\//i.test(normalized)) return normalized;
  return `${SITE_URL}${normalized.startsWith('/') ? '' : '/'}${normalized}`;
}

async function loadProjects() {
  if (!process.env.MONGO_URI && !process.env.MONGODB_URI) {
    return FALLBACK_PROJECTS;
  }
  try {
    const { connectDb } = await import('../api/_utils/mongodb.js');
    const { default: Project } = await import('../api/models/Project.js');
    await connectDb();
    const docs = await Project.find({}).lean();
    if (!Array.isArray(docs) || docs.length === 0) return FALLBACK_PROJECTS;
    return docs.map((d) => ({
      id: String(d._id || d.id),
      title: d.title || '',
      summary: d.summary || d.description || '',
      imageUrl: d.imageUrl || d.image || '',
      repoUrl: d.repoUrl || '',
      liveUrl: d.liveUrl || '',
      categoryLabel: d.categoryLabel || d.category || '',
      tags: Array.isArray(d.tags) && d.tags.length > 0 ? d.tags : d.caseStudy?.stack || [],
      metrics: Array.isArray(d.metrics) ? d.metrics : [],
      caseStudy: d.caseStudy || null,
    }));
  } catch (err) {
    console.warn('[prerender-projects] MongoDB unavailable, using static fallback manifest:', err.message);
    return FALLBACK_PROJECTS;
  }
}

function buildProjectHtml(templateHtml, project) {
  const pageUrl = `${SITE_URL}/projects/${project.id}`;
  const fullTitle = `${project.title} | Amir Elrefai — AI Engineer`;
  const description = (project.summary || '').slice(0, 300);
  const imageUrl = toAbsoluteImageUrl(project.imageUrl);
  const tags = Array.isArray(project.tags) ? project.tags : [];

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'SoftwareSourceCode',
    name: project.title,
    url: pageUrl,
    description,
    image: imageUrl,
    screenshot: imageUrl,
    ...(project.repoUrl ? { codeRepository: project.repoUrl } : {}),
    ...(tags.length > 0 ? { programmingLanguage: tags } : {}),
    author: {
      '@type': 'Person',
      name: 'Amir Elrefai',
      alternateName: ['أمير الرفاعي', 'Amir Elfalw'],
      url: `${SITE_URL}/`,
    },
  };

  let html = templateHtml;

  // Replace <title>
  html = html.replace(/<title>[\s\S]*?<\/title>/, `<title>${escapeHtml(fullTitle)}</title>`);

  // Replace meta description, canonical, OG, Twitter tags
  html = html.replace(
    /<meta\s+name="description"\s+content="[\s\S]*?"\s*\/>/,
    `<meta name="description" content="${escapeHtml(description)}" />`
  );
  html = html.replace(
    /<link\s+rel="canonical"\s+href="[\s\S]*?"\s*\/>/,
    `<link rel="canonical" href="${escapeHtml(pageUrl)}" />`
  );
  html = html.replace(
    /<meta\s+property="og:title"\s+content="[\s\S]*?"\s*\/>/,
    `<meta property="og:title" content="${escapeHtml(fullTitle)}" />`
  );
  html = html.replace(
    /<meta\s+property="og:description"\s+content="[\s\S]*?"\s*\/>/,
    `<meta property="og:description" content="${escapeHtml(description)}" />`
  );
  html = html.replace(
    /<meta\s+property="og:url"\s+content="[\s\S]*?"\s*\/>/,
    `<meta property="og:url" content="${escapeHtml(pageUrl)}" />`
  );
  html = html.replace(
    /<meta\s+property="og:image"\s+content="[\s\S]*?"\s*\/>/,
    `<meta property="og:image" content="${escapeHtml(imageUrl)}" />`
  );
  html = html.replace(
    /<meta\s+property="og:type"\s+content="[\s\S]*?"\s*\/>/,
    `<meta property="og:type" content="article" />`
  );
  html = html.replace(
    /<meta\s+name="twitter:title"\s+content="[\s\S]*?"\s*\/>/,
    `<meta name="twitter:title" content="${escapeHtml(fullTitle)}" />`
  );
  html = html.replace(
    /<meta\s+name="twitter:description"\s+content="[\s\S]*?"\s*\/>/,
    `<meta name="twitter:description" content="${escapeHtml(description)}" />`
  );
  html = html.replace(
    /<meta\s+name="twitter:image"\s+content="[\s\S]*?"\s*\/>/,
    `<meta name="twitter:image" content="${escapeHtml(imageUrl)}" />`
  );

  // Replace JSON-LD block with project-specific SoftwareSourceCode schema
  html = html.replace(
    /<script type="application\/ld\+json">[\s\S]*?<\/script>/,
    `<script type="application/ld+json">\n${JSON.stringify(jsonLd, null, 2)}\n    </script>`
  );

  // Replace static semantic <main> fallback with project-specific semantic HTML
  const metricsHtml =
    Array.isArray(project.metrics) && project.metrics.length > 0
      ? `<ul>${project.metrics
          .map((m) => `<li><strong>${escapeHtml(m.label)}:</strong> ${escapeHtml(m.value)}</li>`)
          .join('')}</ul>`
      : '';

  const caseStudyHtml = project.caseStudy
    ? [
        project.caseStudy.problem ? `<section><h2>The problem</h2><p>${escapeHtml(project.caseStudy.problem)}</p></section>` : '',
        project.caseStudy.approach ? `<section><h2>The approach</h2><p>${escapeHtml(project.caseStudy.approach)}</p></section>` : '',
        project.caseStudy.result ? `<section><h2>The outcome</h2><p>${escapeHtml(project.caseStudy.result)}</p></section>` : '',
      ].join('\n')
    : '';

  const staticMain = `<main style="position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0;">
        <article>
          <h1>${escapeHtml(project.title)}</h1>
          <p>${escapeHtml(description)}</p>
          <img src="${escapeHtml(imageUrl)}" alt="${escapeHtml(project.title)}" />
          ${metricsHtml}
          ${caseStudyHtml}
          ${tags.length > 0 ? `<p>Technologies: ${escapeHtml(tags.join(', '))}</p>` : ''}
          ${project.repoUrl ? `<p>Source Code: <a href="${escapeHtml(project.repoUrl)}">${escapeHtml(project.repoUrl)}</a></p>` : ''}
          ${project.liveUrl ? `<p>Live Deployment: <a href="${escapeHtml(project.liveUrl)}">${escapeHtml(project.liveUrl)}</a></p>` : ''}
          <p>Portfolio: <a href="${SITE_URL}/">Amir Elrefai — AI Engineer</a></p>
        </article>
      </main>`;

  html = html.replace(/<main style="position:absolute[\s\S]*?<\/main>/, staticMain);

  return html;
}

async function run() {
  const templatePath = path.join(DIST_DIR, 'index.html');
  const templateHtml = await fs.readFile(templatePath, 'utf8');
  const projects = await loadProjects();

  let count = 0;
  for (const project of projects) {
    if (!project.id || !project.title) continue;
    const outDir = path.join(DIST_DIR, 'projects', project.id);
    await fs.mkdir(outDir, { recursive: true });
    const outHtml = buildProjectHtml(templateHtml, project);
    await fs.writeFile(path.join(outDir, 'index.html'), outHtml, 'utf8');
    count += 1;
  }

  console.log(`[prerender-projects] Generated ${count} static project HTML pages in dist/projects/`);
  process.exit(0);
}

run().catch((err) => {
  console.error('[prerender-projects] Failed:', err);
  process.exit(1);
});
