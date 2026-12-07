export const profile = {
  name: 'Nathan Lam',
  initials: 'NL',
  title: 'AI Engineer',
  location: 'Hong Kong',
  availability: 'Class of 2026 · Data Science & AI',
  githubUsername: 'Nathan00yiu',
  bio: [
    'Data Science & AI graduate (Hong Kong Metropolitan University, Class of 2026) and AI Engineer specializing in deep neural networks, multimodal transformer architectures, computer vision, and model deployment.',
    'Proven ability to implement PyTorch training pipelines, optimize vision-language fusion models (CLIP, DINOv2), containerize applications with Docker, and deploy interactive tools via Hugging Face.',
  ],
  socials: [
    {
      label: 'github.com/Nathan00yiu',
      href: 'https://github.com/Nathan00yiu',
      kind: 'github',
    },
    {
      label: 'lamnathan645321@gmail.com',
      href: 'mailto:lamnathan645321@gmail.com',
      kind: 'email',
    },
    {
      label: '+852 9060 9770',
      href: 'tel:+85290609770',
      kind: 'phone',
    },
  ],
  technicalProjects: [
    {
      id: 'proj-vlf',
      title: 'Multimodal Vision-Language Fusion Classification Engine',
      stack: 'PyTorch, OpenCLIP, Docker, CI/CD, Hugging Face',
      highlights: [
        'Accomplished high zero-shot classification accuracy across 10,000+ images, as measured by benchmark evaluation on Caltech-101 and MVTec datasets, by architecting an optimized vision-language fusion framework in PyTorch.',
        'Ensured seamless production deployment reliability by containerizing the model using Docker and establishing automated CI/CD integration pipelines.',
        'Deployed an interactive model demonstration space live on Hugging Face. Executed Linear Discriminant Analysis (LDA) to classify user data patterns and quantify variable relationships for predictive insights.',
      ],
      tags: ['PyTorch', 'OpenCLIP', 'Docker', 'CI/CD', 'Hugging Face', 'LDA'],
    },
    {
      id: 'proj-caltech',
      title: 'Caltech-101 Zero-Shot & Fine-Tuned Classification',
      stack: 'PyTorch, OpenCLIP, Python, Google Colab',
      highlights: [
        'Accomplished robust transfer learning evaluation, as measured by standard evaluation protocols across 101 object categories (~9,146 images), by implementing OpenCLIP ViT-B/16 pretrained on LAION-400M.',
        'Configured fine-tuning pipelines to analyze model adaptation efficacy under strict testing conditions.',
      ],
      tags: ['PyTorch', 'OpenCLIP', 'ViT-B/16', 'LAION-400M', 'Google Colab'],
    },
    {
      id: 'proj-firmware',
      title: 'Microprocessor Control & Robotic Car Firmware',
      stack: 'C/C++, ATmega328P (Arduino), Microcontrollers',
      highlights: [
        'Accomplished real-time hardware control, as measured by responsive navigation and feedback loops, by programming low-level C/C++ firmware for motor actuation and sensor integration.',
      ],
      tags: ['C/C++', 'ATmega328P', 'Arduino', 'Microcontrollers'],
    },
  ],
  education: [
    {
      id: 'edu-hkmu',
      degree: 'Bachelor of Science (Hons) in Data Science and Artificial Intelligence',
      institution: 'Hong Kong Metropolitan University',
      period: 'Graduation: 2026',
    },
    {
      id: 'edu-polyu',
      degree: 'Higher Diploma in Electronic and Information Engineering',
      institution: 'The Hong Kong Polytechnic University',
      period: 'Completed',
    },
  ],
  skills: [
  {
    category: 'Deep Learning & Vision Models',
    items: [
      'Transformer Models (ViT-B/16)',
      'Multimodal Vision-Language Fusion',
      'CLIP (OpenCLIP)',
      'DINOv2',
      'Zero-Shot Classification',
      'Transfer Learning',
    ],
  },
  {
    category: 'Frameworks & Libraries',
    items: [
      'PyTorch',
      'CUDA',
      'Hugging Face Tools / Spaces',
      'OpenCV',
      'Scikit-learn',
      'NumPy',
      'Pandas',
      'Leaflet.js',
      'Tailwind CSS',
    ],
  },
  {
    category: 'Web & Cloud Integration',
    items: [
      'JavaScript (ES6+)',
      'HTML5 & CSS3',
      'Google OAuth 2.0',
      'Google Drive API (appDataFolder)',
      'CARTO Basemaps API',
      'Browser localStorage & State Management',
      'GitHub Pages Deployment',
    ],
  },
  {
    category: 'DevOps, Tools & Architecture',
    items: [
      'Docker',
      'CI/CD',
      'Git / GitHub',
      'REST APIs',
      'Unit Testing',
      'Python',
      'C/C++',
      'Modular Frontend Architecture',
      'Agile/Scrum Workflows',
    ],
  },
  {
    category: 'Hardware Systems',
    items: ['Microcontrollers', 'AVR Arduino', 'Sensor Feedback Integration'],
  },
],
  languages: [
    { name: 'English', level: 'Professional' },
    { name: 'Cantonese', level: 'Native' },
    { name: 'Mandarin', level: 'Fluent' },
  ],
};
