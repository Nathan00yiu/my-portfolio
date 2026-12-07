export const VLF_SAMPLES = [
  {
    id: 'mvtec-bottle-rim',
    label: 'MVTec · Bottle (Broken Rim)',
    dataset: 'MVTec AD',
    domain: 'Anomaly / Defect',
    ldaSide: 'MVTec Defect (+)',
    prompt: 'industrial glass bottle neck with chipped rim fracture',
    visionNote: 'DINOv2 patch tokens isolate high-frequency edge discontinuity at neck rim',
    baseCosine: 0.914,
    ldaScore: 2.41,
    visionPos: [-2.75, 0.72, 1.15],
    textPos: [2.65, 0.58, 1.05],
    fusedAnchor: [-0.08, 0.48, 1.08],
    neighbors: ['mvtec-metal-scratch', 'mvtec-pcb-solder'],
  },
  {
    id: 'mvtec-metal-scratch',
    label: 'MVTec · Metal Nut (Scratch)',
    dataset: 'MVTec AD',
    domain: 'Anomaly / Defect',
    ldaSide: 'MVTec Defect (+)',
    prompt: 'machined steel hex nut showing linear surface abrasion',
    visionNote: 'ViT-B/16 attention peaks along specular metallic groove artifact',
    baseCosine: 0.887,
    ldaScore: 1.94,
    visionPos: [-2.45, 0.25, 0.75],
    textPos: [2.52, 0.36, 0.82],
    fusedAnchor: [0.12, 0.22, 0.78],
    neighbors: ['mvtec-bottle-rim', 'mvtec-pcb-solder'],
  },
  {
    id: 'mvtec-pcb-solder',
    label: 'MVTec · PCB (Missing Solder)',
    dataset: 'MVTec AD',
    domain: 'Anomaly / Defect',
    ldaSide: 'MVTec Defect (+)',
    prompt: 'printed circuit board pad missing surface-mount solder joint',
    visionNote: 'Local patch fusion detects exposed copper pad geometry variance',
    baseCosine: 0.862,
    ldaScore: 1.78,
    visionPos: [-2.9, -0.18, 1.48],
    textPos: [2.85, -0.05, 1.38],
    fusedAnchor: [-0.22, -0.1, 1.42],
    neighbors: ['mvtec-metal-scratch', 'mvtec-bottle-rim'],
  },
  {
    id: 'caltech-guitar',
    label: 'Caltech-101 · Acoustic Guitar',
    dataset: 'Caltech-101',
    domain: 'Object Category',
    ldaSide: 'Caltech-101 (−)',
    prompt: 'a studio photograph of a wooden six-string acoustic guitar',
    visionNote: 'Global OpenCLIP CLS token captures soundhole and body silhouette',
    baseCosine: 0.931,
    ldaScore: -2.65,
    visionPos: [-2.55, 0.68, -1.12],
    textPos: [2.58, 0.62, -1.04],
    fusedAnchor: [0.05, 0.56, -1.08],
    neighbors: ['caltech-fan', 'caltech-turtle'],
  },
  {
    id: 'caltech-turtle',
    label: 'Caltech-101 · Hawksbill Turtle',
    dataset: 'Caltech-101',
    domain: 'Object Category',
    ldaSide: 'Caltech-101 (−)',
    prompt: 'a marine hawksbill sea turtle with patterned carapace shell',
    visionNote: 'Multiscale texture features align shell scutes with biological class',
    baseCosine: 0.908,
    ldaScore: -2.18,
    visionPos: [-2.88, 0.14, -1.52],
    textPos: [2.82, 0.22, -1.42],
    fusedAnchor: [-0.15, 0.12, -1.46],
    neighbors: ['caltech-guitar', 'caltech-fan'],
  },
  {
    id: 'caltech-fan',
    label: 'Caltech-101 · Electric Fan',
    dataset: 'Caltech-101',
    domain: 'Object Category',
    ldaSide: 'Caltech-101 (−)',
    prompt: 'a desktop electric cooling fan with radial wire safety cage',
    visionNote: 'Radial symmetry descriptors separate fan blades from background',
    baseCosine: 0.879,
    ldaScore: -1.83,
    visionPos: [-2.35, -0.24, -0.68],
    textPos: [2.4, -0.14, -0.74],
    fusedAnchor: [0.18, -0.18, -0.71],
    neighbors: ['caltech-guitar', 'caltech-turtle'],
  },
];

export const CAMERA_PRESETS = {
  overview: {
    label: 'Overview',
    yaw: 0.52,
    pitch: 0.38,
    distance: 8.6,
    target: [0, -0.18, 0],
  },
  fused: {
    label: 'Fused Core',
    yaw: 0.12,
    pitch: 0.26,
    distance: 5.4,
    target: [0, 0.1, 0],
  },
  vision: {
    label: 'Vision Wing',
    yaw: -0.72,
    pitch: 0.34,
    distance: 6.2,
    target: [-1.85, 0.15, 0],
  },
  language: {
    label: 'Language Wing',
    yaw: 0.85,
    pitch: 0.34,
    distance: 6.2,
    target: [1.85, 0.15, 0],
  },
};

/**
 * Computes the interactive fused 3D position and effective alignment score
 * given fusion weight alpha in [0, 1] (0 = language-weighted, 1 = vision-weighted).
 */
export function computeFusedState(sample, alpha) {
  const clamped = Math.max(0, Math.min(1, alpha));
  const balancedBoost = 1 - Math.abs(clamped - 0.52) * 0.22;
  const effectiveCosine = Math.max(
    0.55,
    Math.min(0.992, sample.baseCosine * (0.86 + 0.14 * balancedBoost))
  );

  // Pulls toward Vision (-x) or Language (+x) while tightening toward fusedAnchor near balanced alpha
  const modalityBias = (0.5 - clamped) * 1.45;
  const x = sample.fusedAnchor[0] + modalityBias;
  const y =
    sample.fusedAnchor[1] * 0.65 +
    (clamped * sample.visionPos[1] + (1 - clamped) * sample.textPos[1]) * 0.35;
  const z =
    sample.fusedAnchor[2] * 0.65 +
    (clamped * sample.visionPos[2] + (1 - clamped) * sample.textPos[2]) * 0.35;

  return {
    position: [x, y, z],
    cosine: effectiveCosine,
    ldaMargin: sample.ldaScore * (0.88 + 0.12 * balancedBoost),
  };
}
