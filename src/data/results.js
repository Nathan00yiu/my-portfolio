export const results = [
  {
    id: 'vision-language-fusion',
    title: 'Multimodal Vision-Language Fusion Classification Engine',
    category: 'Vision & Multimodal',
    date: 'PyTorch · OpenCLIP · Docker',
    has3dDemo: true,
    summary:
      'Vision-language fusion classification framework evaluated on Caltech-101 and MVTec datasets and deployed live on Hugging Face.',
    problem:
      'Standardize zero-shot and multimodal image classification across diverse object and industrial defect domains while keeping production deployment reproducible.',
    findings: [
      'Evaluated zero-shot classification accuracy across 10,000+ images on Caltech-101 and MVTec benchmark datasets in PyTorch.',
      'Containerized the inference and training stack with Docker and automated CI/CD integration pipelines.',
      'Deployed an interactive demonstration space on Hugging Face and applied Linear Discriminant Analysis (LDA) to classify user data patterns and quantify variable relationships.',
    ],
    specs: [
      { label: 'Core Stack', value: 'PyTorch, OpenCLIP, Docker, CI/CD, Hugging Face' },
      { label: 'Benchmark Datasets', value: 'Caltech-101 & MVTec (10,000+ images)' },
      { label: 'Pattern Analysis', value: 'Linear Discriminant Analysis (LDA)' },
      { label: 'Deployment Target', value: 'Docker container & Hugging Face Spaces' },
    ],
    codeNote:
      'Add your exact repository code snippets and measured accuracy/latency logs from Nathan00yiu/vision-language-fusion in src/data/results.js.',
    repoUrl: 'https://github.com/Nathan00yiu/vision-language-fusion',
  },
  {
    id: 'caltech-101-transfer',
    title: 'Caltech-101 Zero-Shot & Fine-Tuned Classification',
    category: 'Transfer Learning',
    date: 'PyTorch · OpenCLIP · Colab',
    summary:
      'Transfer learning and fine-tuning evaluation using OpenCLIP ViT-B/16 pretrained on LAION-400M across 101 object categories.',
    problem:
      'Measure how pretrained vision-language representations generalize zero-shot versus fine-tuned adaptation under strict evaluation splits.',
    findings: [
      'Implemented OpenCLIP ViT-B/16 (LAION-400M pretrained) evaluation protocols across 101 object categories (~9,146 images).',
      'Configured controlled fine-tuning pipelines in PyTorch and Google Colab to analyze adaptation efficacy.',
    ],
    specs: [
      { label: 'Backbone', value: 'OpenCLIP ViT-B/16 (LAION-400M)' },
      { label: 'Dataset Scope', value: 'Caltech-101 · 101 categories (~9,146 images)' },
      { label: 'Environment', value: 'PyTorch, Python, Google Colab' },
    ],
    codeNote:
      'Add your zero-shot vs. fine-tuned accuracy table and training/eval snippet in src/data/results.js.',
    repoUrl: 'https://github.com/Nathan00yiu',
  },
  {
    id: 'robotic-car-firmware',
    title: 'Microprocessor Control & Robotic Car Firmware',
    category: 'Embedded Systems',
    date: 'C/C++ · ATmega328P',
    summary:
      'Low-level C/C++ firmware for real-time motor actuation, navigation, and sensor feedback loops on ATmega328P (Arduino).',
    problem:
      'Achieve responsive closed-loop motor control and obstacle/sensor feedback directly on resource-constrained AVR microcontroller hardware.',
    findings: [
      'Programmed low-level C/C++ firmware targeting ATmega328P microcontrollers.',
      'Integrated sensor polling with motor actuation feedback loops for real-time navigation control.',
    ],
    specs: [
      { label: 'Target MCU', value: 'ATmega328P (AVR Arduino)' },
      { label: 'Language', value: 'C / C++' },
      { label: 'Subsystems', value: 'Motor actuation & sensor feedback integration' },
    ],
    codeNote:
      'Add your firmware control loop snippet or timing measurements in src/data/results.js.',
    repoUrl: 'https://github.com/Nathan00yiu',
  },
  {
    id: 'runlog-app',
    title: 'RunLog — Interactive Running Tracker & Route Planner',
    category: 'Web Apps',
    date: 'JavaScript · Leaflet · Google Drive API',
    summary:
      'Modular client-side running log and route builder with CARTO basemaps, training metrics, local storage persistence, and Google Drive appDataFolder sync.',
    problem:
      'Build a fast, zero-backend running tracker and route planner that works smoothly in the browser while keeping run history and routes synced across devices via Google Drive.',
    findings: [
      'Structured the application into modular UI views and service layers for map routing, run history, saved routes, and settings.',
      'Integrated CARTO basemap styles and Leaflet map interactions for route planning and pace/weekly goal tracking.',
      'Implemented localStorage persistence alongside Google OAuth and Drive appDataFolder backup/restore sync, deployed statically on GitHub Pages.',
    ],
    specs: [
      { label: 'Core Stack', value: 'HTML, CSS, JavaScript, Leaflet, CARTO Basemaps' },
      { label: 'Cloud & Storage', value: 'localStorage & Google Drive API (appDataFolder)' },
      { label: 'Deployment Target', value: 'GitHub Pages static hosting' },
    ],
    codeNote:
      'Update notes or highlight specific routing/sync details from Nathan00yiu/Runlog_app in src/data/results.js.',
    repoUrl: 'https://github.com/Nathan00yiu/Runlog_app',
  },
  {
    id: 'fretboard-studio',
    title: 'Fretboard Studio — Organized Guitar Chord Trainer',
    category: 'Web Apps',
    date: 'JavaScript · Web Audio API · SVG',
    summary:
      'Modular front-end web application for learning guitar chords, finger placement steps, string sound playback, and tempo-based chord-switching practice.',
    problem:
      'Keep chord learning, visual finger positioning, audio feedback, and timing drills organized in a clean, build-free browser app with clear separation across UI, audio, and practice state.',
    findings: [
      'Structured chord definitions, fingerings, steps, and media references in a dedicated data module (data/chords.js).',
      'Built an interactive SVG fretboard renderer (js/fretboard.js) paired with Web Audio API string plucks, strums, and metronome clicks (js/audio.js).',
      'Separated tempo-driven chord-switching practice timing (js/trainer.js) from central state and DOM event wiring (js/app.js) with zero build step required.',
    ],
    specs: [
      { label: 'Architecture', value: 'Zero-build HTML, CSS & ES Modules (js/app.js)' },
      { label: 'Audio & Visuals', value: 'Web Audio API plucks/strums/metronome & interactive SVG fretboard' },
      { label: 'Data & Drills', value: 'Structured chord/fingering module & tempo chord-switching loop' },
    ],
    codeNote:
      'Update repoUrl or add specific chord sets, tempo presets, or practice notes in src/data/results.js.',
    repoUrl: 'https://github.com/Nathan00yiu/guitar-chord-trainer_v1',
    demoRoute: 'https://nathan00yiu.github.io/guitar-chord-trainer_v1/',
  },
  {
    id: 'ledgerflow',
    title: 'LedgerFlow — Modular Income & Expense Tracker (PWA)',
    category: 'Web Apps',
    date: 'JavaScript · Chart.js · PWA',
    summary:
      'Zero-build personal finance web app with time-range cashflow analysis, unified Record view, JSON/CSV data portability, and offline PWA support.',
    problem:
      'Deliver fast, responsive income and expense tracking with flexible time-range analytics and full data ownership in a zero-build browser application.',
    findings: [
      'Separated domain logic (js/services/financeEngine.js) and monthly persistence (js/services/storageService.js) from Chart.js visualizations (js/ui/chartManager.js) and DOM controllers (js/ui/uiController.js).',
      'Implemented multi-range financial analysis (This Week, This Month, Last 3/6 Months, Last Year, Total, and Custom Range) alongside a unified Record view with month, type, category, and search filters.',
      'Added multi-currency display, JSON/CSV export and JSON import portability, and Progressive Web App support via manifest.json and sw.js, deployed on GitHub Pages.',
    ],
    specs: [
      { label: 'Architecture', value: 'Zero-build HTML, CSS & ES Modules (js/app.js)' },
      { label: 'Analytics & UI', value: 'Chart.js 4.4 cashflow charts & dark/light theme' },
      { label: 'Storage & PWA', value: 'Monthly localStorage, JSON/CSV export & Service Worker (sw.js)' },
    ],
    codeNote:
      'Live deployment available at https://nathan00yiu.github.io/ledgerflowv2/.',
    repoUrl: 'https://github.com/Nathan00yiu/ledgerflowv2',
  },
];