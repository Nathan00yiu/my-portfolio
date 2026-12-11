import { escapeHtml } from './dom.js';
import { icons } from './icons.js';

const PIPELINE_MAP = {
  'vision-language-fusion': {
    summary: 'Fuses image & text embeddings for zero-shot classification',
    steps: [
      { label: 'Input', value: 'Image + Prompt', icon: 'vision' },
      { label: 'Engine', value: 'OpenCLIP + LDA', icon: 'layers' },
      { label: 'Output', value: 'Class + HF Demo', icon: 'cloud' },
    ],
  },
  'cantonese-converting': {
    summary: 'Converts & normalizes Cantonese text and phonetic representations',
    steps: [
      { label: 'Input', value: 'Cantonese Text', icon: 'language' },
      { label: 'Engine', value: 'Mapping Rules', icon: 'terminal' },
      { label: 'Output', value: 'Normalized Text', icon: 'check' },
    ],
  },
  'data-scraping-jobsdb': {
    summary: 'Extracts and structures job market postings automatically',
    steps: [
      { label: 'Source', value: 'JobsDB Pages', icon: 'globe' },
      { label: 'Pipeline', value: 'Scraper & Parser', icon: 'database' },
      { label: 'Output', value: 'Structured Data', icon: 'chart' },
    ],
  },
  'runlog-app': {
    summary: 'Plans running routes on maps and syncs logs to Google Drive',
    steps: [
      { label: 'Input', value: 'Route & Pace', icon: 'globe' },
      { label: 'Map UI', value: 'Leaflet + CARTO', icon: 'layers' },
      { label: 'Sync', value: 'Drive AppData', icon: 'cloud' },
    ],
  },
  'fretboard-studio': {
    summary: 'Visualizes guitar chords and plays real-time Web Audio drills',
    steps: [
      { label: 'Select', value: 'Chord + BPM', icon: 'music' },
      { label: 'Render', value: 'SVG Fretboard', icon: 'layers' },
      { label: 'Audio', value: 'Pluck & Beat', icon: 'chart' },
    ],
  },
  'ledgerflow': {
    summary: 'Tracks income & expenses with time-range charts and PWA sync',
    steps: [
      { label: 'Record', value: 'Income / Expense', icon: 'database' },
      { label: 'Analyze', value: 'Finance Engine', icon: 'chart' },
      { label: 'Install', value: 'PWA + JSON/CSV', icon: 'cloud' },
    ],
  },
  'caltech-101-transfer': {
    summary: 'Compares zero-shot vs fine-tuned ViT-B/16 across 101 classes',
    steps: [
      { label: 'Dataset', value: '101 Categories', icon: 'vision' },
      { label: 'Model', value: 'ViT-B/16 CLIP', icon: 'layers' },
      { label: 'Eval', value: 'Transfer Metrics', icon: 'chart' },
    ],
  },
  'robotic-car-firmware': {
    summary: 'Reads sensors and drives closed-loop motor control in C/C++',
    steps: [
      { label: 'Sensors', value: 'Feedback Loop', icon: 'cpu' },
      { label: 'MCU', value: 'ATmega328P', icon: 'terminal' },
      { label: 'Drive', value: 'Motor Actuation', icon: 'arrowRight' },
    ],
  },
};

export function getCategoryIcon(category = '') {
  const key = category.toLowerCase();
  if (key.includes('vision') || key.includes('transfer')) return icons.vision;
  if (key.includes('nlp') || key.includes('text')) return icons.language;
  if (key.includes('scraping') || key.includes('data')) return icons.database;
  if (key.includes('embedded') || key.includes('hardware')) return icons.cpu;
  if (key.includes('devops') || key.includes('tools')) return icons.terminal;
  if (key.includes('cloud')) return icons.cloud;
  if (key.includes('frameworks')) return icons.layers;
  if (key.includes('web')) return icons.globe;
  return icons.cube;
}

export function renderProjectPipeline(id, compact = true) {
  const spec = PIPELINE_MAP[id];
  if (!spec) return '';

  const nodesHtml = spec.steps
    .map((step, idx) => {
      const iconSvg = icons[step.icon] || icons.cube;
      const connector =
        idx < spec.steps.length - 1
          ? `<div class="pipeline-flow__connector" aria-hidden="true">
               <svg viewBox="0 0 36 12" fill="none">
                 <line x1="2" y1="6" x2="30" y2="6" class="flow-line" />
                 <polygon points="29,3 35,6 29,9" class="flow-arrow" />
               </svg>
             </div>`
          : '';
      return `
        <div class="pipeline-node">
          <div class="pipeline-node__icon">${iconSvg}</div>
          <div class="pipeline-node__text">
            <span class="pipeline-node__label">${escapeHtml(step.label)}</span>
            <span class="pipeline-node__value">${escapeHtml(step.value)}</span>
          </div>
        </div>
        ${connector}
      `;
    })
    .join('');

  return `
    <div class="pipeline-flow${compact ? ' pipeline-flow--compact' : ''}" aria-label="How it works: ${escapeHtml(spec.summary)}">
      <div class="pipeline-flow__caption">${escapeHtml(spec.summary)}</div>
      <div class="pipeline-flow__track">${nodesHtml}</div>
    </div>
  `;
}

export function renderHeroSystemGraphic() {
  return `
    <div class="hero-visual" aria-hidden="true">
      <div class="hero-visual__header">
        <span class="hero-visual__dot hero-visual__dot--red"></span>
        <span class="hero-visual__dot hero-visual__dot--amber"></span>
        <span class="hero-visual__dot hero-visual__dot--green"></span>
        <span class="hero-visual__title mono">system_architecture.svg</span>
      </div>
      <svg class="hero-visual__svg" viewBox="0 0 420 230" fill="none" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="nodeGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="var(--accent)" stop-opacity="0.18" />
            <stop offset="100%" stop-color="var(--accent)" stop-opacity="0.04" />
          </linearGradient>
        </defs>

        <!-- Animated Data Paths -->
        <path d="M 105 64 C 145 64, 145 115, 178 115" class="arch-path" />
        <path d="M 105 166 C 145 166, 145 115, 178 115" class="arch-path" />
        <path d="M 252 115 C 285 115, 285 64, 315 64" class="arch-path" />
        <path d="M 252 115 C 285 115, 285 166, 315 166" class="arch-path" />

        <!-- Input Node 1: Vision -->
        <rect x="14" y="38" width="92" height="52" rx="8" class="arch-node" />
        <text x="60" y="60" text-anchor="middle" class="arch-label">Vision Inputs</text>
        <text x="60" y="76" text-anchor="middle" class="arch-sub">10,000+ Images</text>

        <!-- Input Node 2: Text / Data -->
        <rect x="14" y="140" width="92" height="52" rx="8" class="arch-node" />
        <text x="60" y="162" text-anchor="middle" class="arch-label">Prompts &amp; Data</text>
        <text x="60" y="178" text-anchor="middle" class="arch-sub">CLIP / Scraping</text>

        <!-- Center Core: Multimodal Fusion -->
        <rect x="172" y="78" width="84" height="74" rx="12" fill="url(#nodeGrad)" class="arch-core" />
        <text x="214" y="110" text-anchor="middle" class="arch-core-title">AI Core</text>
        <text x="214" y="128" text-anchor="middle" class="arch-sub">PyTorch · ViT</text>

        <!-- Output Node 1: Evaluation -->
        <rect x="314" y="38" width="92" height="52" rx="8" class="arch-node" />
        <text x="360" y="60" text-anchor="middle" class="arch-label">Benchmarks</text>
        <text x="360" y="76" text-anchor="middle" class="arch-sub">Caltech · MVTec</text>

        <!-- Output Node 2: Web & Docker -->
        <rect x="314" y="140" width="92" height="52" rx="8" class="arch-node" />
        <text x="360" y="162" text-anchor="middle" class="arch-label">Production</text>
        <text x="360" y="178" text-anchor="middle" class="arch-sub">Docker · Web Apps</text>
      </svg>
      <div class="hero-visual__footer">
        <span class="hero-visual__metric"><strong>PyTorch</strong> + OpenCLIP</span>
        <span class="hero-visual__metric"><strong>Docker</strong> CI/CD</span>
        <span class="hero-visual__metric"><strong>ES6+</strong> Web</span>
      </div>
    </div>
  `;
}

export function renderCapabilityCharts(skills) {
  const maxItems = Math.max(...skills.map((s) => s.items.length), 1);
  const barsHtml = skills
    .map((group) => {
      const pct = Math.round((group.items.length / maxItems) * 100);
      return `
        <div class="chart-bar-row">
          <div class="chart-bar-row__head">
            <span class="chart-bar-row__label">${getCategoryIcon(group.category)}<span>${escapeHtml(group.category)}</span></span>
            <span class="chart-bar-row__value mono">${group.items.length} tools</span>
          </div>
          <div class="chart-bar-track">
            <div class="bar-fill" data-width="${pct}%" style="width: 0%"></div>
          </div>
        </div>
      `;
    })
    .join('');

  const datasets = [
    { name: 'Caltech-101 & MVTec (VLF)', count: '10,000+ imgs', pct: 100 },
    { name: 'Caltech-101 Transfer Eval', count: '9,146 imgs', pct: 91 },
    { name: 'Object Categories Covered', count: '101 classes', pct: 76 },
    { name: 'Core Production Modules', count: '5 repos', pct: 64 },
  ];

  const datasetBarsHtml = datasets
    .map(
      (d) => `
      <div class="chart-bar-row">
        <div class="chart-bar-row__head">
          <span class="chart-bar-row__label">${escapeHtml(d.name)}</span>
          <span class="chart-bar-row__value mono">${escapeHtml(d.count)}</span>
        </div>
        <div class="chart-bar-track chart-bar-track--emerald">
          <div class="bar-fill bar-fill--emerald" data-width="${d.pct}%" style="width: 0%"></div>
        </div>
      </div>
    `
    )
    .join('');

  return `
    <div class="analytics-grid">
      <div class="surface-card chart-card reveal">
        <div class="chart-card__head">
          <span class="chart-card__icon">${icons.chart}</span>
          <div>
            <h3 class="card-title">Engineering Stack Distribution</h3>
            <p class="card-subtitle">Breadth of tools &amp; frameworks across technical domains</p>
          </div>
        </div>
        <div class="chart-bars">${barsHtml}</div>
      </div>

      <div class="surface-card chart-card reveal">
        <div class="chart-card__head">
          <span class="chart-card__icon chart-card__icon--emerald">${icons.vision}</span>
          <div>
            <h3 class="card-title">Evaluation &amp; System Scale</h3>
            <p class="card-subtitle">Dataset volume and engineering coverage across key projects</p>
          </div>
        </div>
        <div class="chart-bars">${datasetBarsHtml}</div>
      </div>
    </div>
  `;
}
