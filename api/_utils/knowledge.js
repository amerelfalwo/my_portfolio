import { connectDb } from './mongodb.js';
import Settings from '../models/Settings.js';
import Project from '../models/Project.js';
import Skill from '../models/Skill.js';
import Certificate from '../models/Certificate.js';
import Training from '../models/Training.js';
import SiteConfig from '../models/SiteConfig.js';

const SKILL_SHELF_TITLES = {
  'ai-ml': 'AI, Deep Learning & Computer Vision',
  genai: 'Generative AI & Agentic Workflows',
  'backend-systems': 'Backend & Systems Engineering',
  'frontend-web': 'Web & Frontend Development',
};

function normalizeSkillShelf(cat, name) {
  const c = (cat || '').toLowerCase();
  const n = (name || '').toLowerCase();
  if (['ai_ml', 'deep_learning', 'computer_vision', 'data_science', 'ai-ml'].includes(c)) return 'ai-ml';
  if (['genai', 'nlp_ai', 'gen-ai', 'nlp'].includes(c)) return 'genai';
  if (['frontend', 'frontend-web', 'ui'].includes(c)) return 'frontend-web';
  if (['react', 'next.js', 'javascript', 'typescript', 'tailwind', 'html', 'css', 'vue'].some((t) => n.includes(t))) {
    return 'frontend-web';
  }
  return 'backend-systems';
}

function formatCertDate(cert) {
  if (cert.year) return String(cert.year);
  if (!cert.date) return '';
  const d = new Date(cert.date);
  if (Number.isNaN(d.getTime())) return String(cert.date);
  return d.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
}

/**
 * Builds compact, authoritative knowledge text strictly matching what is
 * displayed on the live portfolio (sourced directly from MongoDB).
 */
export async function buildKnowledge() {
  await connectDb();

  const [settingsDoc, projects, skills, certificates, trainings, configs] = await Promise.all([
    Settings.findOne({}).lean(),
    Project.find({}).sort({ order: 1, createdAt: -1 }).lean(),
    Skill.find({}).sort({ importance: -1, createdAt: -1 }).lean(),
    Certificate.find({}).sort({ date: -1, createdAt: -1 }).lean(),
    Training.find({}).sort({ date: -1, createdAt: -1 }).lean(),
    SiteConfig.find({ key: { $in: ['about', 'educationDegree'] } }).lean(),
  ]);

  const settings = settingsDoc || {};
  const aboutCfg = configs.find((c) => c.key === 'about')?.data || {};
  const eduCfg = configs.find((c) => c.key === 'educationDegree')?.data || {};

  const name = settings.fullName || settings.name || '';
  const title = settings.jobTitle || settings.title || '';
  const bio = aboutCfg.intro || aboutCfg.bio || settings.bio || '';
  const email = settings.email || '';
  const github = settings.githubUrl || settings.github || settings.socialLinks?.github || '';
  const linkedin = settings.linkedinUrl || settings.linkedin || settings.socialLinks?.linkedin || '';
  const resume = settings.resumeUrl || settings.cvUrl || '';

  const educationParts = [
    eduCfg.degree,
    eduCfg.university,
    eduCfg.major || eduCfg.location,
    eduCfg.honors,
    eduCfg.period,
  ].filter(Boolean);

  const profileLines = [
    '=== PROFILE & ABOUT ===',
    name ? `Name: ${name}` : '',
    title ? `Title: ${title}` : '',
    bio ? `About: ${bio}` : '',
    aboutCfg.bullet1 ? `Focus 1: ${aboutCfg.bullet1}` : '',
    aboutCfg.bullet2 ? `Focus 2: ${aboutCfg.bullet2}` : '',
    educationParts.length ? `Education: ${educationParts.join(' • ')}` : '',
    eduCfg.description ? `Education Note: ${eduCfg.description}` : '',
    'Contact & Links:',
    email ? `- Email: ${email}` : '',
    github ? `- GitHub: ${github}` : '',
    linkedin ? `- LinkedIn: ${linkedin}` : '',
    resume ? `- Resume / CV: ${resume}` : '',
    '- Contact Form: /#contact',
  ].filter(Boolean);

  // Group & deduplicate skills exactly as displayed on the Skills shelves
  const groupedSkills = {
    'ai-ml': [],
    genai: [],
    'backend-systems': [],
    'frontend-web': [],
  };

  for (const s of skills) {
    if (!s.name) continue;
    const shelf = normalizeSkillShelf(s.category, s.name);
    const exists = groupedSkills[shelf].some((n) => n.toLowerCase() === s.name.toLowerCase());
    if (!exists) groupedSkills[shelf].push(s.name);
  }

  const skillLines = Object.entries(groupedSkills)
    .filter(([, list]) => list.length > 0)
    .map(([key, list], idx) => `${idx + 1}. ${SKILL_SHELF_TITLES[key]}: ${list.join(', ')}`);

  const skillsSection = `=== SKILLS ===\n${skillLines.join('\n') || 'No skills listed.'}`;

  const certsSection = `=== CERTIFICATES (${certificates.length}) ===\n${
    certificates
      .map((c, idx) => {
        const dateStr = formatCertDate(c);
        return `${idx + 1}. ${c.title}${c.issuer ? ` — ${c.issuer}` : ''}${dateStr ? ` (${dateStr})` : ''}`;
      })
      .join('\n') || 'No certificates listed.'
  }`;

  const trainingsSection = `=== TRAININGS & PROGRAMS (${trainings.length}) ===\n${
    trainings
      .map((t, idx) => {
        const prov = t.provider || t.issuer || '';
        const dur = t.period || t.duration || '';
        const st = t.status ? ` [${t.status}]` : '';
        return `${idx + 1}. ${t.title}${prov ? ` — ${prov}` : ''}${dur ? ` (${dur})` : ''}${st}`;
      })
      .join('\n') || 'No trainings listed.'
  }`;

  const projectsSection = `=== PROJECTS (${projects.length}) ===\n${
    projects
      .map((p, idx) => {
        const pid = p.id || p._id?.toString();
        const stack = (p.caseStudy?.stack || p.techStack || p.tags || []).slice(0, 6).join(', ');
        const sum = (p.summary || p.description || '').replace(/\s+/g, ' ').trim();
        return `${idx + 1}. [${p.title}](/projects/${pid})
- Category: ${p.categoryLabel || p.category || ''}
- Summary: ${sum}
- Tech Stack: ${stack}
- Links: /projects/${pid}${p.liveUrl ? ` | Live: ${p.liveUrl}` : ''}${p.repoUrl ? ` | Repo: ${p.repoUrl}` : ''}`;
      })
      .join('\n\n') || 'No projects listed.'
  }`;

  return `${profileLines.join('\n')}\n\n${skillsSection}\n\n${certsSection}\n\n${trainingsSection}\n\n${projectsSection}`;
}

export default buildKnowledge;
