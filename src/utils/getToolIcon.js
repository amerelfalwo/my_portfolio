/**
 * Utility helper to automatically get official SVG/PNG icon URLs for developer tools,
 * AI frameworks, ML libraries, and programming languages using Simple Icons, Devicon, and official CDNs.
 */

const LOCAL_ICONS = {
  'pytorch': '/icons/pytorch.svg',
  'tensorflow': '/icons/tensorflow.svg',
  'tensorflow/keras': '/icons/tensorflow.svg',
  'tensorflow / keras': '/icons/tensorflow.svg',
  'opencv': '/icons/opencv.svg',
  'computer vision / opencv': '/icons/opencv.svg',
  'yolo': '/icons/yolo.svg',
  'yolov11': '/icons/yolo.svg',
  'onnx': '/icons/onnx.svg',
  'mediapipe': '/icons/mediapipe.svg',
  'chromadb': '/icons/chromadb.svg',
  'chromadb / qdrant': '/icons/chromadb.svg',
  'chroma': '/icons/chromadb.svg',
  'weaviate': '/icons/weaviate.svg',
  'weaviate cloud': '/icons/weaviate.svg',
  'llamaindex': '/icons/llamaindex.png',
  'llama-index': '/icons/llamaindex.png',
  'langchain': '/icons/langchain.svg',
  'langchain & langgraph': '/icons/langchain.svg',
  'huggingface': '/icons/huggingface.svg',
  'hugging face': '/icons/huggingface.svg',
  'fastapi': '/icons/fastapi.svg',
  'fastapi (python)': '/icons/fastapi.svg',
  'next.js': '/icons/nextjs.svg',
  'next.js (app router)': '/icons/nextjs.svg',
  'nextjs': '/icons/nextjs.svg',
  'docker': '/icons/docker.svg',
  'docker & compose': '/icons/docker.svg',
  'postgresql': '/icons/postgresql.svg',
  'pgvector / postgresql': '/icons/postgresql.svg',
  'postgres': '/icons/postgresql.svg',
  'react': '/icons/react.svg',
  'react 19': '/icons/react.svg',
  'python': '/icons/python.svg',
  'c++': '/icons/cplusplus.svg',
  'cplusplus': '/icons/cplusplus.svg',
  'keras': '/icons/keras.svg',
  'scikit-learn': '/icons/scikitlearn.svg',
  'scikitlearn': '/icons/scikitlearn.svg',
  'sklearn': '/icons/scikitlearn.svg',
  'linux': '/icons/linux.svg',
  'linux (ubuntu / zsh)': '/icons/linux.svg',
  'git': '/icons/git.svg',
  'git & github actions': '/icons/git.svg',
  'uv': '/icons/uv.svg',
  'uv package manager': '/icons/uv.svg',
  'mongodb': '/icons/mongodb.svg',
  'pandas': '/icons/pandas.svg',
  'pandas & numpy': '/icons/pandas.svg',
  'numpy': '/icons/numpy.svg',
  'flask': '/icons/flask.svg',
  'typescript': '/icons/typescript.svg',
  'ts': '/icons/typescript.svg',
  'javascript': '/icons/javascript.svg',
  'js': '/icons/javascript.svg',
  'javascript/typescript': '/icons/typescript.svg',
  'javascript / typescript': '/icons/typescript.svg',
  'tailwind': '/icons/tailwindcss.svg',
  'tailwindcss': '/icons/tailwindcss.svg',
  'tailwind css': '/icons/tailwindcss.svg',
};

const EXACT_ICON_URLS = {
  ...LOCAL_ICONS,
};

// Normalized alias mappings for simpleicons slug fallback
const SLUG_ALIASES = {
  'c#': 'csharp',
  'csharp': 'csharp',
  'django': 'django',
  'vue': 'vuedotjs',
  'angular': 'angular',
  'node': 'nodedotjs',
  'nodejs': 'nodedotjs',
  'typescript': 'typescript',
  'javascript': 'javascript',
  'html': 'html5',
  'css': 'css3',
  'tailwind': 'tailwindcss',
  'pinecone': 'pinecone',
  'qdrant': 'qdrant',
  'sqlite': 'sqlite',
  'redis': 'redis',
  'github': 'github',
  'ubuntu': 'ubuntu',
  'nvidia': 'nvidia',
  'cuda': 'nvidia',
  'aws': 'amazonwebservices',
  'gcp': 'googlecloud',
  'azure': 'microsoftazure',
  'vercel': 'vercel',
};

/**
 * Returns the local bundled SVG/PNG icon path if one exists for the tool name.
 *
 * @param {string} toolName
 * @returns {string}
 */
export function getLocalToolIconUrl(toolName) {
  if (!toolName || typeof toolName !== 'string') return '';
  const lower = toolName.trim().toLowerCase();
  const clean = lower.replace(/\s+/g, '');
  return EXACT_ICON_URLS[clean] || EXACT_ICON_URLS[lower] || '';
}

/**
 * Returns the official SVG/PNG icon URL for a given tool/framework name.
 * 
 * @param {string} toolName - Name of the technology (e.g., "ChromaDB", "LlamaIndex", "PyTorch")
 * @returns {string} - Image URL
 */
export function getToolIconUrl(toolName) {
  if (!toolName || typeof toolName !== 'string') return '';

  const localIcon = getLocalToolIconUrl(toolName);
  if (localIcon) return localIcon;

  const lower = toolName.trim().toLowerCase();
  const clean = lower.replace(/\s+/g, '');
  const slug = SLUG_ALIASES[clean] || SLUG_ALIASES[lower] || clean.replace(/[^a-z0-9]/g, '');
  if (!slug) return '';

  return `https://cdn.simpleicons.org/${slug}/18181B`;
}

const LEGACY_EXTERNAL_ICON_RE = /cdn\.simpleicons\.org\/|raw\.githubusercontent\.com\/(?:devicons\/devicon|run-llama\/llama_index)|api\.iconify\.design\//i;

/**
 * Resolves the best visible icon URL for a skill on the light surface theme.
 * Prefers bundled local dark SVGs over legacy dark-theme/white or fragile external URLs,
 * and rewrites any remaining Simple Icons `/white` URLs to dark `#18181B`.
 *
 * @param {string} toolName
 * @param {string} [customIcon]
 * @returns {string}
 */
export function resolveSkillIconUrl(toolName, customIcon) {
  const localIcon = getLocalToolIconUrl(toolName);
  const trimmed = typeof customIcon === 'string' ? customIcon.trim() : '';

  if (!trimmed) {
    return localIcon || getToolIconUrl(toolName);
  }

  if (localIcon && LEGACY_EXTERNAL_ICON_RE.test(trimmed)) {
    return localIcon;
  }

  if (/^https?:\/\/cdn\.simpleicons\.org\/[^/]+\/white\/?$/i.test(trimmed)) {
    return trimmed.replace(/\/white\/?$/i, '/18181B');
  }

  return trimmed;
}

export default getToolIconUrl;
