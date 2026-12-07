import { escapeHtml } from '../utils/dom.js';
import {
  CAMERA_PRESETS,
  VLF_SAMPLES,
  computeFusedState,
} from './vlf-data.js';
import {
  createRenderer,
  evalQuadraticBezier,
  mat4FromTRS,
  mat4LookAt,
  mat4Multiply,
  mat4Perspective,
  projectToScreen,
  sampleQuadraticBezier,
} from './webgl-engine.js';

const FLOOR_Y = -1.6;
const MODES = [
  { id: 'all', label: 'All Spaces', preset: 'overview' },
  { id: 'vision', label: 'Vision', preset: 'vision' },
  { id: 'language', label: 'Language', preset: 'language' },
  { id: 'fused', label: 'Fused + LDA', preset: 'fused' },
];

function getPalette() {
  const isDark = document.documentElement.dataset.theme === 'dark';
  if (isDark) {
    return {
      bg: '#0E1312',
      surface: '#151C1B',
      ambient: '#3A4A46',
      gridMinor: '#263230',
      gridAxis: '#4A5B57',
      vision: '#48B5AD',
      visionMuted: '#265955',
      language: '#E09145',
      languageMuted: '#6E4A28',
      fused: '#E8ECEA',
      fusedMuted: '#62706B',
      ldaPlane: '#48B5AD',
      stem: '#3A4A46',
      neighbor: '#62706B',
    };
  }
  return {
    bg: '#F6F7F5',
    surface: '#FFFFFF',
    ambient: '#5E6B66',
    gridMinor: '#D5DBD7',
    gridAxis: '#8F9C96',
    vision: '#0D5C63',
    visionMuted: '#7AA3A7',
    language: '#A85418',
    languageMuted: '#C79673',
    fused: '#161B19',
    fusedMuted: '#7B8782',
    ldaPlane: '#0D5C63',
    stem: '#B6C0BA',
    neighbor: '#7B8782',
  };
}

function addFloorGridLines(segments, palette) {
  const halfW = 4.2;
  const halfD = 3.0;
  const step = 0.6;
  for (let x = -halfW; x <= halfW + 0.001; x += step) {
    const isAxis = Math.abs(x) < 0.01;
    segments.push({
      a: [x, FLOOR_Y, -halfD],
      b: [x, FLOOR_Y, halfD],
      color: isAxis ? palette.gridAxis : palette.gridMinor,
      alpha: isAxis ? 0.85 : 0.6,
    });
  }
  for (let z = -halfD; z <= halfD + 0.001; z += step) {
    const isAxis = Math.abs(z) < 0.01;
    segments.push({
      a: [-halfW, FLOOR_Y, z],
      b: [halfW, FLOOR_Y, z],
      color: isAxis ? palette.gridAxis : palette.gridMinor,
      alpha: isAxis ? 0.85 : 0.6,
    });
  }
  // Vertical LDA axis stem at origin
  segments.push({
    a: [0, FLOOR_Y, 0],
    b: [0, 1.35, 0],
    color: palette.gridAxis,
    alpha: 0.55,
  });
}

function addPlaneOutline(segments, center, width, height, rotY, color, alpha = 0.65) {
  const hw = width / 2;
  const hh = height / 2;
  const cy = Math.cos(rotY);
  const sy = Math.sin(rotY);
  const corners = [
    [-hw, -hh, 0],
    [hw, -hh, 0],
    [hw, hh, 0],
    [-hw, hh, 0],
  ].map(([lx, ly, lz]) => [
    center[0] + lx * cy + lz * sy,
    center[1] + ly,
    center[2] - lx * sy + lz * cy,
  ]);
  for (let i = 0; i < 4; i++) {
    segments.push({
      a: corners[i],
      b: corners[(i + 1) % 4],
      color,
      alpha,
    });
  }
}

export function mountVlfDemo(container) {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let selectedId = VLF_SAMPLES[0].id;
  let activeMode = 'all';
  let showLinks = true;
  let alpha = 0.55;
  let motionPaused = reducedMotion;

  const homePreset = CAMERA_PRESETS.overview;
  const cameraState = {
    yaw: homePreset.yaw,
    pitch: homePreset.pitch,
    distance: homePreset.distance,
    target: [...homePreset.target],
    targetYaw: homePreset.yaw,
    targetPitch: homePreset.pitch,
    targetDistance: homePreset.distance,
    targetFocus: [...homePreset.target],
  };

  container.innerHTML = `
    <section class="vlf-bench" aria-labelledby="vlf-demo-heading">
      <div class="vlf-bench__top">
        <div>
          <h3 id="vlf-demo-heading" class="vlf-bench__title">Interactive 3D Vision-Language Representation Space</h3>
          <p class="vlf-bench__subtitle">
            Inspect how <span translate="no">DINOv2</span> + <span translate="no">OpenCLIP ViT-B/16</span> visual features and text prompts fuse into an <span translate="no">LDA</span>-separated embedding manifold.
          </p>
        </div>
        <div class="vlf-legend" aria-label="Modality legend">
          <span class="vlf-legend__item"><span class="vlf-swatch vlf-swatch--vision" aria-hidden="true"></span>Vision (Spheres)</span>
          <span class="vlf-legend__item"><span class="vlf-swatch vlf-swatch--language" aria-hidden="true"></span>Language (Octahedra)</span>
          <span class="vlf-legend__item"><span class="vlf-swatch vlf-swatch--fused" aria-hidden="true"></span>Fused + LDA Core</span>
        </div>
      </div>

      <div class="vlf-controls" aria-label="3D visualization controls">
        <div class="vlf-control-row">
          <div class="vlf-sample-picker">
            <label for="vlf-sample-select" class="vlf-control-label">Sample Query</label>
            <div class="vlf-sample-group">
              <select id="vlf-sample-select" name="vlf-sample" class="vlf-select">
                ${VLF_SAMPLES.map(
                  (s) => `<option value="${escapeHtml(s.id)}">${escapeHtml(s.label)}</option>`
                ).join('')}
              </select>
              <button type="button" class="btn btn--secondary btn--sm" id="vlf-prev-sample" aria-label="Previous sample query">Prev</button>
              <button type="button" class="btn btn--secondary btn--sm" id="vlf-next-sample" aria-label="Next sample query">Next</button>
            </div>
          </div>

          <div class="vlf-mode-group">
            <span class="vlf-control-label">Space Focus</span>
            <div class="filter-pills" id="vlf-mode-pills" role="group" aria-label="Representation space focus">
              ${MODES.map(
                (m) => `
                <button
                  type="button"
                  data-mode="${escapeHtml(m.id)}"
                  aria-pressed="${m.id === activeMode}"
                  class="filter-pill${m.id === activeMode ? ' filter-pill--active' : ''}"
                >${escapeHtml(m.label)}</button>`
              ).join('')}
            </div>
          </div>
        </div>

        <div class="vlf-control-row vlf-control-row--secondary">
          <div class="vlf-slider-group">
            <label for="vlf-alpha-slider" class="vlf-control-label">
              Fusion Weight <span class="mono" translate="no">α</span>
              <span class="vlf-alpha-readout mono" id="vlf-alpha-readout">0.55 (Vision 55% / Text 45%)</span>
            </label>
            <input
              type="range"
              id="vlf-alpha-slider"
              name="vlf-alpha"
              min="0"
              max="1"
              step="0.05"
              value="0.55"
              class="vlf-range"
            />
          </div>

          <div class="vlf-action-group">
            <button type="button" class="btn btn--secondary btn--sm" id="vlf-links-toggle" aria-pressed="true">
              Similarity Links: On
            </button>
            <button type="button" class="btn btn--secondary btn--sm" id="vlf-motion-toggle" aria-pressed="${!motionPaused}">
              ${motionPaused ? 'Resume Pulse' : 'Pause Pulse'}
            </button>
            <button type="button" class="btn btn--secondary btn--sm" id="vlf-reset-camera">
              Reset Camera
            </button>
          </div>
        </div>
      </div>

      <div class="vlf-stage-wrap">
        <canvas
          id="vlf-canvas"
          class="vlf-canvas"
          tabindex="0"
          role="application"
          aria-label="Interactive 3D vision-language embedding space. Drag to orbit, scroll to zoom, or focus canvas and use Arrow keys to orbit, Plus and Minus to zoom, and R or 0 to reset view."
        ></canvas>
        <div class="vlf-hud-layer" id="vlf-hud-layer" aria-hidden="true">
          <span class="vlf-pin vlf-pin--plane" id="vlf-pin-vis-plane" translate="no">Vision · ViT-B/16</span>
          <span class="vlf-pin vlf-pin--plane" id="vlf-pin-txt-plane" translate="no">Language · OpenCLIP</span>
          <span class="vlf-pin vlf-pin--plane" id="vlf-pin-lda-plane" translate="no">LDA Hyperplane</span>
          <span class="vlf-pin vlf-pin--vision" id="vlf-pin-vision">Vision</span>
          <span class="vlf-pin vlf-pin--language" id="vlf-pin-language">Language</span>
          <span class="vlf-pin vlf-pin--fused" id="vlf-pin-fused">Fused</span>
        </div>
        <div class="vlf-canvas-hint">Drag to orbit · Scroll to zoom · Keys: Arrows, +/−, R</div>
      </div>

      <div class="vlf-telemetry" id="vlf-telemetry"></div>
      <div class="sr-only" id="vlf-live-status" aria-live="polite" aria-atomic="true"></div>
    </section>
  `;

  const canvas = container.querySelector('#vlf-canvas');
  const stageWrap = container.querySelector('.vlf-stage-wrap');
  const sampleSelect = container.querySelector('#vlf-sample-select');
  const prevBtn = container.querySelector('#vlf-prev-sample');
  const nextBtn = container.querySelector('#vlf-next-sample');
  const modePills = container.querySelector('#vlf-mode-pills');
  const alphaSlider = container.querySelector('#vlf-alpha-slider');
  const alphaReadout = container.querySelector('#vlf-alpha-readout');
  const linksToggle = container.querySelector('#vlf-links-toggle');
  const motionToggle = container.querySelector('#vlf-motion-toggle');
  const resetBtn = container.querySelector('#vlf-reset-camera');
  const telemetryEl = container.querySelector('#vlf-telemetry');
  const liveStatus = container.querySelector('#vlf-live-status');

  const pins = {
    visPlane: container.querySelector('#vlf-pin-vis-plane'),
    txtPlane: container.querySelector('#vlf-pin-txt-plane'),
    ldaPlane: container.querySelector('#vlf-pin-lda-plane'),
    vision: container.querySelector('#vlf-pin-vision'),
    language: container.querySelector('#vlf-pin-language'),
    fused: container.querySelector('#vlf-pin-fused'),
  };

  const renderer = createRenderer(canvas);
  let width = 800;
  let height = 430;
  let rafId = null;
  let lastTime = performance.now();
  let pulsePhase = 0.25;
  let disposed = false;
  let announcedReady = false;

  function updateSize() {
    const rect = stageWrap.getBoundingClientRect();
    width = Math.max(280, Math.round(rect.width));
    height = Math.max(300, Math.min(460, Math.round(width * 0.56)));
    canvas.style.height = `${height}px`;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    renderer.resize(width, height, dpr);
  }

  function updateTelemetry() {
    const sample = VLF_SAMPLES.find((s) => s.id === selectedId) || VLF_SAMPLES[0];
    const fused = computeFusedState(sample, alpha);
    const visPct = Math.round(alpha * 100);
    const txtPct = 100 - visPct;
    alphaReadout.textContent = `${alpha.toFixed(2)} (Vision ${visPct}% / Text ${txtPct}%)`;

    telemetryEl.innerHTML = `
      <div class="vlf-telemetry__cell">
        <span class="vlf-telemetry__label">Prompt Query</span>
        <span class="vlf-telemetry__value">“${escapeHtml(sample.prompt)}”</span>
      </div>
      <div class="vlf-telemetry__cell">
        <span class="vlf-telemetry__label">Visual Feature Focus</span>
        <span class="vlf-telemetry__value">${escapeHtml(sample.visionNote)}</span>
      </div>
      <div class="vlf-telemetry__metrics">
        <div class="vlf-metric">
          <span class="vlf-telemetry__label">Cosine <span translate="no">cos θ</span></span>
          <span class="vlf-metric__val mono">${fused.cosine.toFixed(3)}</span>
        </div>
        <div class="vlf-metric">
          <span class="vlf-telemetry__label"><span translate="no">LDA</span> Margin</span>
          <span class="vlf-metric__val mono">${fused.ldaMargin >= 0 ? '+' : ''}${fused.ldaMargin.toFixed(2)}</span>
        </div>
        <div class="vlf-metric">
          <span class="vlf-telemetry__label">Predicted Class</span>
          <span class="delta-badge">${escapeHtml(sample.ldaSide)}</span>
        </div>
      </div>
    `;
  }

  function setCameraPreset(presetName) {
    const p = CAMERA_PRESETS[presetName] || CAMERA_PRESETS.overview;
    cameraState.targetYaw = p.yaw;
    cameraState.targetPitch = p.pitch;
    cameraState.targetDistance = p.distance;
    cameraState.targetFocus = [...p.target];
    invalidate();
  }

  function announce(text) {
    if (liveStatus) liveStatus.textContent = text;
  }

  function invalidate() {
    if (disposed || rafId !== null) return;
    lastTime = performance.now();
    rafId = window.requestAnimationFrame(tick);
  }

  function positionPin(el, screen, text) {
    if (!el) return;
    if (!screen.visible) {
      el.style.opacity = '0';
      return;
    }
    const clampedX = Math.max(48, Math.min(width - 48, screen.x));
    const clampedY = Math.max(20, Math.min(height - 24, screen.y - 14));
    el.style.opacity = '1';
    el.style.transform = `translate(-50%, -100%) translate(${clampedX.toFixed(1)}px, ${clampedY.toFixed(1)}px)`;
    if (text) el.textContent = text;
  }

  function drawFrame() {
    const palette = getPalette();
    const cosP = Math.cos(cameraState.pitch);
    const eye = [
      cameraState.target[0] + cameraState.distance * cosP * Math.sin(cameraState.yaw),
      cameraState.target[1] + cameraState.distance * Math.sin(cameraState.pitch),
      cameraState.target[2] + cameraState.distance * cosP * Math.cos(cameraState.yaw),
    ];

    const aspect = width / Math.max(1, height);
    const proj = mat4Perspective((44 * Math.PI) / 180, aspect, 0.1, 40);
    const view = mat4LookAt(eye, cameraState.target, [0, 1, 0]);
    const viewProj = mat4Multiply(proj, view);

    const opaqueItems = [];
    const transparentItems = [];
    const lineSegments = [];

    addFloorGridLines(lineSegments, palette);

    const showVis = activeMode === 'all' || activeMode === 'vision';
    const showTxt = activeMode === 'all' || activeMode === 'language';
    const showFused = activeMode === 'all' || activeMode === 'fused';

    // Reference Encoder Planes & Central LDA Hyperplane
    const visPlaneCenter = [-2.65, 0.25, 0];
    const txtPlaneCenter = [2.65, 0.25, 0];
    const ldaPlaneCenter = [0, 0.1, 0];

    transparentItems.push({
      type: 'plane',
      model: mat4FromTRS(visPlaneCenter, Math.PI / 2 - 0.14, 0, [3.3, 2.0, 1]),
      color: palette.vision,
      alpha: showVis ? 0.1 : 0.03,
      unlit: true,
    });
    addPlaneOutline(lineSegments, visPlaneCenter, 3.3, 2.0, Math.PI / 2 - 0.14, palette.vision, showVis ? 0.55 : 0.18);

    transparentItems.push({
      type: 'plane',
      model: mat4FromTRS(txtPlaneCenter, -Math.PI / 2 + 0.14, 0, [3.3, 2.0, 1]),
      color: palette.language,
      alpha: showTxt ? 0.1 : 0.03,
      unlit: true,
    });
    addPlaneOutline(lineSegments, txtPlaneCenter, 3.3, 2.0, -Math.PI / 2 + 0.14, palette.language, showTxt ? 0.55 : 0.18);

    transparentItems.push({
      type: 'plane',
      model: mat4FromTRS(ldaPlaneCenter, 0, 0, [3.2, 2.2, 1], 0.08),
      color: palette.ldaPlane,
      alpha: showFused ? 0.12 : 0.05,
      unlit: true,
    });
    addPlaneOutline(lineSegments, ldaPlaneCenter, 3.2, 2.2, 0, palette.ldaPlane, showFused ? 0.65 : 0.24);

    const activeSample = VLF_SAMPLES.find((s) => s.id === selectedId) || VLF_SAMPLES[0];
    const activeFused = computeFusedState(activeSample, alpha);

    // Sample nodes across all 6 embeddings
    for (const sample of VLF_SAMPLES) {
      const isSelected = sample.id === selectedId;
      const fusedState = isSelected ? activeFused : computeFusedState(sample, alpha);

      const visScale = isSelected ? 0.19 : 0.115;
      const txtScale = isSelected ? 0.185 : 0.115;
      const fusScale = isSelected ? 0.21 : 0.125;

      const visColor = showVis && isSelected ? palette.vision : showVis ? palette.vision : palette.visionMuted;
      const txtColor = showTxt && isSelected ? palette.language : showTxt ? palette.language : palette.languageMuted;
      const fusColor = showFused && isSelected ? palette.fused : showFused ? palette.fused : palette.fusedMuted;

      // Vision sphere + stem + datum ring
      opaqueItems.push({
        type: 'sphere',
        model: mat4FromTRS(sample.visionPos, 0, 0, [visScale, visScale, visScale]),
        color: visColor,
        emissive: isSelected && showVis ? 0.28 : 0.04,
      });
      const vStemLen = Math.max(0.05, sample.visionPos[1] - FLOOR_Y);
      opaqueItems.push({
        type: 'cylinder',
        model: mat4FromTRS([sample.visionPos[0], FLOOR_Y + vStemLen / 2, sample.visionPos[2]], 0, 0, [isSelected ? 0.018 : 0.01, vStemLen, isSelected ? 0.018 : 0.01]),
        color: isSelected ? palette.vision : palette.stem,
        unlit: true,
      });

      // Language octahedron + stem
      opaqueItems.push({
        type: 'octahedron',
        model: mat4FromTRS(sample.textPos, isSelected ? pulsePhase * Math.PI * 0.5 : 0.4, 0, [txtScale, txtScale, txtScale]),
        color: txtColor,
        emissive: isSelected && showTxt ? 0.28 : 0.04,
      });
      const tStemLen = Math.max(0.05, sample.textPos[1] - FLOOR_Y);
      opaqueItems.push({
        type: 'cylinder',
        model: mat4FromTRS([sample.textPos[0], FLOOR_Y + tStemLen / 2, sample.textPos[2]], 0, 0, [isSelected ? 0.018 : 0.01, tStemLen, isSelected ? 0.018 : 0.01]),
        color: isSelected ? palette.language : palette.stem,
        unlit: true,
      });

      // Fused core sphere + stem
      const fPos = fusedState.position;
      opaqueItems.push({
        type: 'sphere',
        model: mat4FromTRS(fPos, 0, 0, [fusScale, fusScale, fusScale]),
        color: fusColor,
        emissive: isSelected && showFused ? 0.22 : 0.04,
      });
      const fStemLen = Math.max(0.05, fPos[1] - FLOOR_Y);
      opaqueItems.push({
        type: 'cylinder',
        model: mat4FromTRS([fPos[0], FLOOR_Y + fStemLen / 2, fPos[2]], 0, 0, [isSelected ? 0.02 : 0.01, fStemLen, isSelected ? 0.02 : 0.01]),
        color: isSelected ? palette.vision : palette.stem,
        unlit: true,
      });

      // Active equatorial halo ring + similarity arcs + moving pulse beads
      if (isSelected) {
        opaqueItems.push({
          type: 'torus',
          model: mat4FromTRS(fPos, pulsePhase * Math.PI * 2, 0.35, [0.33, 0.33, 0.33], 0.25),
          color: palette.vision,
          emissive: 0.32,
        });

        if (showLinks) {
          const visCtrl = [
            (sample.visionPos[0] + fPos[0]) * 0.5,
            Math.max(sample.visionPos[1], fPos[1]) + 0.65,
            (sample.visionPos[2] + fPos[2]) * 0.5,
          ];
          const txtCtrl = [
            (sample.textPos[0] + fPos[0]) * 0.5,
            Math.max(sample.textPos[1], fPos[1]) + 0.65,
            (sample.textPos[2] + fPos[2]) * 0.5,
          ];

          const visArc = sampleQuadraticBezier(sample.visionPos, visCtrl, fPos, 24);
          for (let i = 0; i < visArc.length - 1; i++) {
            lineSegments.push({ a: visArc[i], b: visArc[i + 1], color: palette.vision, alpha: 0.92 });
          }

          const txtArc = sampleQuadraticBezier(sample.textPos, txtCtrl, fPos, 24);
          for (let i = 0; i < txtArc.length - 1; i++) {
            lineSegments.push({ a: txtArc[i], b: txtArc[i + 1], color: palette.language, alpha: 0.92 });
          }

          // Nearest neighbor alignment links within the same LDA cluster
          for (const neighborId of sample.neighbors) {
            const nb = VLF_SAMPLES.find((s) => s.id === neighborId);
            if (!nb) continue;
            const nbFused = computeFusedState(nb, alpha).position;
            lineSegments.push({
              a: fPos,
              b: nbFused,
              color: palette.neighbor,
              alpha: 0.65,
            });
          }

          // Traveling alignment beads along Vision->Fused and Language->Fused arcs
          const beadVis = evalQuadraticBezier(sample.visionPos, visCtrl, fPos, pulsePhase);
          const beadTxt = evalQuadraticBezier(sample.textPos, txtCtrl, fPos, pulsePhase);
          opaqueItems.push({
            type: 'sphere',
            model: mat4FromTRS(beadVis, 0, 0, [0.065, 0.065, 0.065]),
            color: palette.vision,
            emissive: 0.45,
          });
          opaqueItems.push({
            type: 'sphere',
            model: mat4FromTRS(beadTxt, 0, 0, [0.065, 0.065, 0.065]),
            color: palette.language,
            emissive: 0.45,
          });
        }
      }
    }

    renderer.render({
      bgHex: palette.bg,
      ambientHex: palette.ambient,
      viewProj,
      eye,
      opaqueItems,
      transparentItems,
      lineSegments,
    });

    // Update 2D projected HUD labels
    positionPin(pins.visPlane, projectToScreen([-2.65, 1.32, 0], viewProj, width, height));
    positionPin(pins.txtPlane, projectToScreen([2.65, 1.32, 0], viewProj, width, height));
    positionPin(pins.ldaPlane, projectToScreen([0, 1.28, 0], viewProj, width, height));
    positionPin(pins.vision, projectToScreen(activeSample.visionPos, viewProj, width, height), 'Vision Embed');
    positionPin(pins.language, projectToScreen(activeSample.textPos, viewProj, width, height), 'Text Prompt');
    positionPin(
      pins.fused,
      projectToScreen(activeFused.position, viewProj, width, height),
      `Fused (cos ${activeFused.cosine.toFixed(2)})`
    );

    if (!announcedReady) {
      announcedReady = true;
      window.__sceneReady = true;
    }
  }

  function tick(now) {
    rafId = null;
    if (disposed) return;

    const dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;

    const damp = 1 - Math.exp(-8.5 * dt);
    cameraState.yaw += (cameraState.targetYaw - cameraState.yaw) * damp;
    cameraState.pitch += (cameraState.targetPitch - cameraState.pitch) * damp;
    cameraState.distance += (cameraState.targetDistance - cameraState.distance) * damp;
    for (let i = 0; i < 3; i++) {
      cameraState.target[i] += (cameraState.targetFocus[i] - cameraState.target[i]) * damp;
    }

    if (!motionPaused && showLinks) {
      pulsePhase = (pulsePhase + dt * 0.42) % 1;
    }

    drawFrame();

    const cameraMoving =
      Math.abs(cameraState.targetYaw - cameraState.yaw) > 0.0008 ||
      Math.abs(cameraState.targetPitch - cameraState.pitch) > 0.0008 ||
      Math.abs(cameraState.targetDistance - cameraState.distance) > 0.001 ||
      Math.abs(cameraState.targetFocus[0] - cameraState.target[0]) > 0.001 ||
      Math.abs(cameraState.targetFocus[1] - cameraState.target[1]) > 0.001 ||
      Math.abs(cameraState.targetFocus[2] - cameraState.target[2]) > 0.001;

    if ((!motionPaused && showLinks) || cameraMoving) {
      rafId = window.requestAnimationFrame(tick);
    }
  }

  function selectSample(nextId) {
    selectedId = nextId;
    sampleSelect.value = nextId;
    const sample = VLF_SAMPLES.find((s) => s.id === nextId);
    updateTelemetry();
    if (sample) announce(`Selected ${sample.label}, cosine similarity ${computeFusedState(sample, alpha).cosine.toFixed(3)}.`);
    invalidate();
  }

  function setMode(nextMode) {
    activeMode = nextMode;
    const modeObj = MODES.find((m) => m.id === nextMode) || MODES[0];
    modePills.querySelectorAll('button[data-mode]').forEach((btn) => {
      const selected = btn.dataset.mode === nextMode;
      btn.classList.toggle('filter-pill--active', selected);
      btn.setAttribute('aria-pressed', String(selected));
    });
    setCameraPreset(modeObj.preset);
    announce(`Focused on ${modeObj.label}.`);
  }

  // Event listeners
  sampleSelect.addEventListener('change', (e) => selectSample(e.target.value));
  prevBtn.addEventListener('click', () => {
    const idx = VLF_SAMPLES.findIndex((s) => s.id === selectedId);
    const next = VLF_SAMPLES[(idx - 1 + VLF_SAMPLES.length) % VLF_SAMPLES.length];
    selectSample(next.id);
  });
  nextBtn.addEventListener('click', () => {
    const idx = VLF_SAMPLES.findIndex((s) => s.id === selectedId);
    const next = VLF_SAMPLES[(idx + 1) % VLF_SAMPLES.length];
    selectSample(next.id);
  });

  modePills.addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-mode]');
    if (btn) setMode(btn.dataset.mode);
  });

  alphaSlider.addEventListener('input', (e) => {
    alpha = Number(e.target.value);
    updateTelemetry();
    invalidate();
  });

  linksToggle.addEventListener('click', () => {
    showLinks = !showLinks;
    linksToggle.setAttribute('aria-pressed', String(showLinks));
    linksToggle.textContent = `Similarity Links: ${showLinks ? 'On' : 'Off'}`;
    announce(`Similarity links ${showLinks ? 'shown' : 'hidden'}.`);
    invalidate();
  });

  motionToggle.addEventListener('click', () => {
    motionPaused = !motionPaused;
    motionToggle.setAttribute('aria-pressed', String(!motionPaused));
    motionToggle.textContent = motionPaused ? 'Resume Pulse' : 'Pause Pulse';
    announce(`Alignment pulse ${motionPaused ? 'paused' : 'resumed'}.`);
    invalidate();
  });

  resetBtn.addEventListener('click', () => {
    const modeObj = MODES.find((m) => m.id === activeMode) || MODES[0];
    setCameraPreset(modeObj.preset);
    announce('Camera reset to default view.');
  });

  // Pointer orbit & wheel zoom
  let dragging = false;
  let lastX = 0;
  let lastY = 0;

  canvas.addEventListener('pointerdown', (e) => {
    dragging = true;
    lastX = e.clientX;
    lastY = e.clientY;
    canvas.setPointerCapture(e.pointerId);
    canvas.focus({ preventScroll: true });
  });

  canvas.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    const dx = e.clientX - lastX;
    const dy = e.clientY - lastY;
    lastX = e.clientX;
    lastY = e.clientY;
    cameraState.targetYaw -= dx * 0.0085;
    cameraState.targetPitch = Math.max(-0.15, Math.min(1.25, cameraState.targetPitch + dy * 0.007));
    invalidate();
  });

  const endDrag = () => { dragging = false; };
  canvas.addEventListener('pointerup', endDrag);
  canvas.addEventListener('pointercancel', endDrag);
  canvas.addEventListener('dblclick', () => {
    const modeObj = MODES.find((m) => m.id === activeMode) || MODES[0];
    setCameraPreset(modeObj.preset);
  });

  canvas.addEventListener(
    'wheel',
    (e) => {
      e.preventDefault();
      cameraState.targetDistance = Math.max(
        3.2,
        Math.min(14, cameraState.targetDistance + e.deltaY * 0.005)
      );
      invalidate();
    },
    { passive: false }
  );

  canvas.addEventListener('keydown', (e) => {
    let handled = true;
    if (e.key === 'ArrowLeft') {
      cameraState.targetYaw += 0.14;
    } else if (e.key === 'ArrowRight') {
      cameraState.targetYaw -= 0.14;
    } else if (e.key === 'ArrowUp') {
      cameraState.targetPitch = Math.min(1.25, cameraState.targetPitch + 0.1);
    } else if (e.key === 'ArrowDown') {
      cameraState.targetPitch = Math.max(-0.15, cameraState.targetPitch - 0.1);
    } else if (e.key === '+' || e.key === '=') {
      cameraState.targetDistance = Math.max(3.2, cameraState.targetDistance - 0.6);
    } else if (e.key === '-' || e.key === '_') {
      cameraState.targetDistance = Math.min(14, cameraState.targetDistance + 0.6);
    } else if (e.key === 'r' || e.key === 'R' || e.key === '0') {
      const modeObj = MODES.find((m) => m.id === activeMode) || MODES[0];
      setCameraPreset(modeObj.preset);
      announce('Camera reset.');
    } else if (e.key === 'n' || e.key === 'N') {
      nextBtn.click();
    } else if (e.key === 'p' || e.key === 'P') {
      prevBtn.click();
    } else {
      handled = false;
    }
    if (handled) {
      e.preventDefault();
      invalidate();
    }
  });

  const resizeObserver = new ResizeObserver(() => {
    updateSize();
    drawFrame();
  });
  resizeObserver.observe(stageWrap);

  const themeObserver = new MutationObserver(() => {
    invalidate();
  });
  themeObserver.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['data-theme'],
  });

  window.__viewer = {
    views: Object.keys(CAMERA_PRESETS),
    setView(name) {
      if (!CAMERA_PRESETS[name]) return false;
      const p = CAMERA_PRESETS[name];
      cameraState.yaw = cameraState.targetYaw = p.yaw;
      cameraState.pitch = cameraState.targetPitch = p.pitch;
      cameraState.distance = cameraState.targetDistance = p.distance;
      cameraState.target = [...p.target];
      cameraState.targetFocus = [...p.target];
      drawFrame();
      return true;
    },
  };

  updateSize();
  updateTelemetry();
  drawFrame();
  if (!motionPaused && showLinks) {
    invalidate();
  }

  return {
    backend: renderer.backend,
    dispose() {
      disposed = true;
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      themeObserver.disconnect();
      renderer.dispose();
      delete window.__viewer;
      delete window.__sceneReady;
    },
  };
}
