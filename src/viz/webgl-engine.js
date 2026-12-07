function hexToRgb(hex) {
  const clean = hex.replace('#', '');
  const num = parseInt(clean, 16);
  return [((num >> 16) & 255) / 255, ((num >> 8) & 255) / 255, (num & 255) / 255];
}

export function mat4Perspective(fovRad, aspect, near, far) {
  const f = 1.0 / Math.tan(fovRad / 2);
  const nf = 1 / (near - far);
  return new Float32Array([
    f / aspect, 0, 0, 0,
    0, f, 0, 0,
    0, 0, (far + near) * nf, -1,
    0, 0, 2 * far * near * nf, 0,
  ]);
}

export function mat4LookAt(eye, target, up = [0, 1, 0]) {
  let zx = eye[0] - target[0];
  let zy = eye[1] - target[1];
  let zz = eye[2] - target[2];
  let len = Math.hypot(zx, zy, zz) || 1;
  zx /= len; zy /= len; zz /= len;

  let xx = up[1] * zz - up[2] * zy;
  let xy = up[2] * zx - up[0] * zz;
  let xz = up[0] * zy - up[1] * zx;
  len = Math.hypot(xx, xy, xz) || 1;
  xx /= len; xy /= len; xz /= len;

  const yx = zy * xz - zz * xy;
  const yy = zz * xx - zx * xz;
  const yz = zx * xy - zy * xx;

  return new Float32Array([
    xx, yx, zx, 0,
    xy, yy, zy, 0,
    xz, yz, zz, 0,
    -(xx * eye[0] + xy * eye[1] + xz * eye[2]),
    -(yx * eye[0] + yy * eye[1] + yz * eye[2]),
    -(zx * eye[0] + zy * eye[1] + zz * eye[2]),
    1,
  ]);
}

export function mat4Multiply(a, b) {
  const out = new Float32Array(16);
  for (let col = 0; col < 4; col++) {
    const b0 = b[col * 4];
    const b1 = b[col * 4 + 1];
    const b2 = b[col * 4 + 2];
    const b3 = b[col * 4 + 3];
    out[col * 4] = a[0] * b0 + a[4] * b1 + a[8] * b2 + a[12] * b3;
    out[col * 4 + 1] = a[1] * b0 + a[5] * b1 + a[9] * b2 + a[13] * b3;
    out[col * 4 + 2] = a[2] * b0 + a[6] * b1 + a[10] * b2 + a[14] * b3;
    out[col * 4 + 3] = a[3] * b0 + a[7] * b1 + a[11] * b2 + a[15] * b3;
  }
  return out;
}

export function mat4FromTRS(pos, rotY = 0, rotZ = 0, scale = [1, 1, 1], rotX = 0) {
  const cx = Math.cos(rotX), sx = Math.sin(rotX);
  const cy = Math.cos(rotY), sy = Math.sin(rotY);
  const cz = Math.cos(rotZ), sz = Math.sin(rotZ);

  // R = Ry * Rx * Rz
  const r00 = cy * cz + sy * sx * sz;
  const r01 = cy * -sz + sy * sx * cz;
  const r02 = sy * cx;

  const r10 = cx * sz;
  const r11 = cx * cz;
  const r12 = -sx;

  const r20 = -sy * cz + cy * sx * sz;
  const r21 = sy * sz + cy * sx * cz;
  const r22 = cy * cx;

  const [sxv, syv, szv] = scale;
  return new Float32Array([
    r00 * sxv, r10 * sxv, r20 * sxv, 0,
    r01 * syv, r11 * syv, r21 * syv, 0,
    r02 * szv, r12 * szv, r22 * szv, 0,
    pos[0], pos[1], pos[2], 1,
  ]);
}

export function projectToScreen(point, viewProj, width, height) {
  const [x, y, z] = point;
  const cx = viewProj[0] * x + viewProj[4] * y + viewProj[8] * z + viewProj[12];
  const cy = viewProj[1] * x + viewProj[5] * y + viewProj[9] * z + viewProj[13];
  const cz = viewProj[2] * x + viewProj[6] * y + viewProj[10] * z + viewProj[14];
  const cw = viewProj[3] * x + viewProj[7] * y + viewProj[11] * z + viewProj[15];
  if (cw <= 0.05) return { x: 0, y: 0, visible: false, depth: 1 };
  const ndcX = cx / cw;
  const ndcY = cy / cw;
  const ndcZ = cz / cw;
  const visible = ndcZ >= -1 && ndcZ <= 1 && Math.abs(ndcX) <= 1.05 && Math.abs(ndcY) <= 1.05;
  return {
    x: (ndcX * 0.5 + 0.5) * width,
    y: (1 - (ndcY * 0.5 + 0.5)) * height,
    visible,
    depth: ndcZ,
  };
}

export function sampleQuadraticBezier(p0, p1, p2, segments = 24) {
  const pts = [];
  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    const mt = 1 - t;
    pts.push([
      mt * mt * p0[0] + 2 * mt * t * p1[0] + t * t * p2[0],
      mt * mt * p0[1] + 2 * mt * t * p1[1] + t * t * p2[1],
      mt * mt * p0[2] + 2 * mt * t * p1[2] + t * t * p2[2],
    ]);
  }
  return pts;
}

export function evalQuadraticBezier(p0, p1, p2, t) {
  const mt = 1 - t;
  return [
    mt * mt * p0[0] + 2 * mt * t * p1[0] + t * t * p2[0],
    mt * mt * p0[1] + 2 * mt * t * p1[1] + t * t * p2[1],
    mt * mt * p0[2] + 2 * mt * t * p1[2] + t * t * p2[2],
  ];
}

function createSphereGeometry(latBands = 18, lonBands = 24) {
  const positions = [];
  const normals = [];
  const indices = [];
  for (let lat = 0; lat <= latBands; lat++) {
    const theta = (lat * Math.PI) / latBands;
    const sinT = Math.sin(theta);
    const cosT = Math.cos(theta);
    for (let lon = 0; lon <= lonBands; lon++) {
      const phi = (lon * 2 * Math.PI) / lonBands;
      const x = Math.cos(phi) * sinT;
      const y = cosT;
      const z = Math.sin(phi) * sinT;
      positions.push(x, y, z);
      normals.push(x, y, z);
    }
  }
  for (let lat = 0; lat < latBands; lat++) {
    for (let lon = 0; lon < lonBands; lon++) {
      const first = lat * (lonBands + 1) + lon;
      const second = first + lonBands + 1;
      indices.push(first, second, first + 1, second, second + 1, first + 1);
    }
  }
  return {
    positions: new Float32Array(positions),
    normals: new Float32Array(normals),
    indices: new Uint16Array(indices),
  };
}

function createOctahedronGeometry() {
  const v = [
    [0, 1.15, 0],
    [1, 0, 0],
    [0, 0, 1],
    [-1, 0, 0],
    [0, 0, -1],
    [0, -1.15, 0],
  ];
  const faces = [
    [0, 2, 1], [0, 3, 2], [0, 4, 3], [0, 1, 4],
    [5, 1, 2], [5, 2, 3], [5, 3, 4], [5, 4, 1],
  ];
  const positions = [];
  const normals = [];
  const indices = [];
  let idx = 0;
  for (const [ia, ib, ic] of faces) {
    const a = v[ia], b = v[ib], c = v[ic];
    const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2];
    const vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2];
    let nx = uy * vz - uz * vy;
    let ny = uz * vx - ux * vz;
    let nz = ux * vy - uy * vx;
    const len = Math.hypot(nx, ny, nz) || 1;
    nx /= len; ny /= len; nz /= len;
    positions.push(...a, ...b, ...c);
    normals.push(nx, ny, nz, nx, ny, nz, nx, ny, nz);
    indices.push(idx, idx + 1, idx + 2);
    idx += 3;
  }
  return {
    positions: new Float32Array(positions),
    normals: new Float32Array(normals),
    indices: new Uint16Array(indices),
  };
}

function createTorusGeometry(majorR = 1, minorR = 0.08, majorSegs = 36, minorSegs = 12) {
  const positions = [];
  const normals = [];
  const indices = [];
  for (let j = 0; j <= majorSegs; j++) {
    const u = (j / majorSegs) * Math.PI * 2;
    const cu = Math.cos(u), su = Math.sin(u);
    for (let i = 0; i <= minorSegs; i++) {
      const v = (i / minorSegs) * Math.PI * 2;
      const cv = Math.cos(v), sv = Math.sin(v);
      const r = majorR + minorR * cv;
      const x = r * cu;
      const y = minorR * sv;
      const z = r * su;
      positions.push(x, y, z);
      normals.push(cv * cu, sv, cv * su);
    }
  }
  for (let j = 0; j < majorSegs; j++) {
    for (let i = 0; i < minorSegs; i++) {
      const a = j * (minorSegs + 1) + i;
      const b = (j + 1) * (minorSegs + 1) + i;
      indices.push(a, b, a + 1, b, b + 1, a + 1);
    }
  }
  return {
    positions: new Float32Array(positions),
    normals: new Float32Array(normals),
    indices: new Uint16Array(indices),
  };
}

function createCylinderGeometry(segs = 12) {
  const positions = [];
  const normals = [];
  const indices = [];
  for (let yIdx = 0; yIdx <= 1; yIdx++) {
    const y = yIdx === 0 ? -0.5 : 0.5;
    for (let i = 0; i <= segs; i++) {
      const a = (i / segs) * Math.PI * 2;
      const ca = Math.cos(a), sa = Math.sin(a);
      positions.push(ca, y, sa);
      normals.push(ca, 0, sa);
    }
  }
  for (let i = 0; i < segs; i++) {
    const a = i;
    const b = i + segs + 1;
    indices.push(a, b, a + 1, b, b + 1, a + 1);
  }
  return {
    positions: new Float32Array(positions),
    normals: new Float32Array(normals),
    indices: new Uint16Array(indices),
  };
}

function createPlaneGeometry() {
  return {
    positions: new Float32Array([
      -0.5, -0.5, 0,
      0.5, -0.5, 0,
      0.5, 0.5, 0,
      -0.5, 0.5, 0,
    ]),
    normals: new Float32Array([
      0, 0, 1,
      0, 0, 1,
      0, 0, 1,
      0, 0, 1,
    ]),
    indices: new Uint16Array([0, 1, 2, 0, 2, 3]),
  };
}

const MESH_VS = `#version 300 es
precision highp float;
layout(location = 0) in vec3 aPosition;
layout(location = 1) in vec3 aNormal;
uniform mat4 uViewProj;
uniform mat4 uModel;
out vec3 vNormal;
out vec3 vWorldPos;
void main() {
  vec4 world = uModel * vec4(aPosition, 1.0);
  vWorldPos = world.xyz;
  vNormal = normalize(mat3(uModel) * aNormal);
  gl_Position = uViewProj * world;
}`;

const MESH_FS = `#version 300 es
precision highp float;
in vec3 vNormal;
in vec3 vWorldPos;
uniform vec3 uColor;
uniform float uAlpha;
uniform vec3 uEye;
uniform vec3 uAmbient;
uniform float uEmissive;
uniform float uUnlit;
out vec4 outColor;
void main() {
  if (uUnlit > 0.5) {
    outColor = vec4(uColor, uAlpha);
    return;
  }
  vec3 N = normalize(vNormal);
  if (!gl_FrontFacing) N = -N;
  vec3 V = normalize(uEye - vWorldPos);
  vec3 L1 = normalize(vec3(4.2, 7.5, 5.2));
  vec3 L2 = normalize(vec3(-4.5, 2.5, -3.5));
  float diff1 = max(dot(N, L1), 0.0);
  float diff2 = max(dot(N, L2), 0.0) * 0.35;
  vec3 H = normalize(L1 + V);
  float spec = pow(max(dot(N, H), 0.0), 42.0) * 0.34;
  float fresnel = pow(1.0 - max(dot(N, V), 0.0), 3.0) * 0.22;
  float hemi = N.y * 0.14 + 0.86;
  vec3 lit = uColor * (uAmbient * hemi + diff1 * 0.78 + diff2) + vec3(spec + fresnel) + uColor * uEmissive;
  outColor = vec4(lit, uAlpha);
}`;

const LINE_VS = `#version 300 es
precision highp float;
layout(location = 0) in vec3 aPosition;
layout(location = 1) in vec4 aColor;
uniform mat4 uViewProj;
out vec4 vColor;
void main() {
  vColor = aColor;
  gl_Position = uViewProj * vec4(aPosition, 1.0);
}`;

const LINE_FS = `#version 300 es
precision highp float;
in vec4 vColor;
out vec4 outColor;
void main() {
  outColor = vColor;
}`;

function compileShader(gl, type, source) {
  const shader = gl.createShader(type);
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    const info = gl.getShaderInfoLog(shader);
    gl.deleteShader(shader);
    throw new Error(`Shader error: ${info}`);
  }
  return shader;
}

function createProgram(gl, vsSrc, fsSrc) {
  const vs = compileShader(gl, gl.VERTEX_SHADER, vsSrc);
  const fs = compileShader(gl, gl.FRAGMENT_SHADER, fsSrc);
  const program = gl.createProgram();
  gl.attachShader(program, vs);
  gl.attachShader(program, fs);
  gl.linkProgram(program);
  gl.deleteShader(vs);
  gl.deleteShader(fs);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    const info = gl.getProgramInfoLog(program);
    gl.deleteProgram(program);
    throw new Error(`Program link error: ${info}`);
  }
  return program;
}

function uploadMesh(gl, geo) {
  const vao = gl.createVertexArray();
  gl.bindVertexArray(vao);

  const posBuf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, posBuf);
  gl.bufferData(gl.ARRAY_BUFFER, geo.positions, gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0);

  const normBuf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, normBuf);
  gl.bufferData(gl.ARRAY_BUFFER, geo.normals, gl.STATIC_DRAW);
  gl.enableVertexAttribArray(1);
  gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 0, 0);

  const idxBuf = gl.createBuffer();
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, idxBuf);
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, geo.indices, gl.STATIC_DRAW);

  gl.bindVertexArray(null);
  return { vao, posBuf, normBuf, idxBuf, count: geo.indices.length };
}

export function createRenderer(canvas) {
  const gl = canvas.getContext('webgl2', {
    antialias: true,
    alpha: false,
    powerPreference: 'high-performance',
  });

  if (!gl) {
    return createCanvas2DFallback(canvas);
  }

  const meshProg = createProgram(gl, MESH_VS, MESH_FS);
  const lineProg = createProgram(gl, LINE_VS, LINE_FS);

  const uMesh = {
    viewProj: gl.getUniformLocation(meshProg, 'uViewProj'),
    model: gl.getUniformLocation(meshProg, 'uModel'),
    color: gl.getUniformLocation(meshProg, 'uColor'),
    alpha: gl.getUniformLocation(meshProg, 'uAlpha'),
    eye: gl.getUniformLocation(meshProg, 'uEye'),
    ambient: gl.getUniformLocation(meshProg, 'uAmbient'),
    emissive: gl.getUniformLocation(meshProg, 'uEmissive'),
    unlit: gl.getUniformLocation(meshProg, 'uUnlit'),
  };
  const uLine = {
    viewProj: gl.getUniformLocation(lineProg, 'uViewProj'),
  };

  const meshes = {
    sphere: uploadMesh(gl, createSphereGeometry()),
    octahedron: uploadMesh(gl, createOctahedronGeometry()),
    torus: uploadMesh(gl, createTorusGeometry(1, 0.065, 40, 12)),
    cylinder: uploadMesh(gl, createCylinderGeometry(12)),
    plane: uploadMesh(gl, createPlaneGeometry()),
  };

  const lineVao = gl.createVertexArray();
  const linePosBuf = gl.createBuffer();
  const lineColBuf = gl.createBuffer();
  gl.bindVertexArray(lineVao);
  gl.bindBuffer(gl.ARRAY_BUFFER, linePosBuf);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0);
  gl.bindBuffer(gl.ARRAY_BUFFER, lineColBuf);
  gl.enableVertexAttribArray(1);
  gl.vertexAttribPointer(1, 4, gl.FLOAT, false, 0, 0);
  gl.bindVertexArray(null);

  return {
    backend: 'webgl2',
    resize(width, height, dpr) {
      const pw = Math.max(1, Math.round(width * dpr));
      const ph = Math.max(1, Math.round(height * dpr));
      if (canvas.width !== pw || canvas.height !== ph) {
        canvas.width = pw;
        canvas.height = ph;
      }
      gl.viewport(0, 0, pw, ph);
    },
    render({ bgHex, ambientHex, viewProj, eye, opaqueItems, transparentItems, lineSegments }) {
      const bg = hexToRgb(bgHex);
      const ambient = hexToRgb(ambientHex);
      gl.clearColor(bg[0], bg[1], bg[2], 1.0);
      gl.enable(gl.DEPTH_TEST);
      gl.depthMask(true);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

      // 1. Line segments (datum grid, axes, similarity arcs)
      if (lineSegments.length > 0) {
        const vertCount = lineSegments.length * 2;
        const posArr = new Float32Array(vertCount * 3);
        const colArr = new Float32Array(vertCount * 4);
        for (let i = 0; i < lineSegments.length; i++) {
          const seg = lineSegments[i];
          const pOff = i * 6;
          posArr[pOff] = seg.a[0]; posArr[pOff + 1] = seg.a[1]; posArr[pOff + 2] = seg.a[2];
          posArr[pOff + 3] = seg.b[0]; posArr[pOff + 4] = seg.b[1]; posArr[pOff + 5] = seg.b[2];
          const rgb = hexToRgb(seg.color);
          const alpha = seg.alpha ?? 1;
          const cOff = i * 8;
          colArr[cOff] = rgb[0]; colArr[cOff + 1] = rgb[1]; colArr[cOff + 2] = rgb[2]; colArr[cOff + 3] = alpha;
          colArr[cOff + 4] = rgb[0]; colArr[cOff + 5] = rgb[1]; colArr[cOff + 6] = rgb[2]; colArr[cOff + 7] = alpha;
        }
        gl.enable(gl.BLEND);
        gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
        gl.useProgram(lineProg);
        gl.uniformMatrix4fv(uLine.viewProj, false, viewProj);
        gl.bindVertexArray(lineVao);
        gl.bindBuffer(gl.ARRAY_BUFFER, linePosBuf);
        gl.bufferData(gl.ARRAY_BUFFER, posArr, gl.DYNAMIC_DRAW);
        gl.bindBuffer(gl.ARRAY_BUFFER, lineColBuf);
        gl.bufferData(gl.ARRAY_BUFFER, colArr, gl.DYNAMIC_DRAW);
        gl.drawArrays(gl.LINES, 0, vertCount);
        gl.bindVertexArray(null);
      }

      // 2. Opaque meshes
      gl.disable(gl.BLEND);
      gl.depthMask(true);
      gl.useProgram(meshProg);
      gl.uniformMatrix4fv(uMesh.viewProj, false, viewProj);
      gl.uniform3fv(uMesh.eye, eye);
      gl.uniform3fv(uMesh.ambient, ambient);

      for (const item of opaqueItems) {
        const mesh = meshes[item.type];
        if (!mesh) continue;
        const rgb = hexToRgb(item.color);
        gl.uniformMatrix4fv(uMesh.model, false, item.model);
        gl.uniform3fv(uMesh.color, rgb);
        gl.uniform1f(uMesh.alpha, item.alpha ?? 1.0);
        gl.uniform1f(uMesh.emissive, item.emissive ?? 0.0);
        gl.uniform1f(uMesh.unlit, item.unlit ? 1.0 : 0.0);
        gl.bindVertexArray(mesh.vao);
        gl.drawElements(gl.TRIANGLES, mesh.count, gl.UNSIGNED_SHORT, 0);
      }

      // 3. Translucent planes (encoder manifolds & LDA hyperplane)
      if (transparentItems.length > 0) {
        gl.enable(gl.BLEND);
        gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
        gl.depthMask(false);
        for (const item of transparentItems) {
          const mesh = meshes[item.type];
          if (!mesh) continue;
          const rgb = hexToRgb(item.color);
          gl.uniformMatrix4fv(uMesh.model, false, item.model);
          gl.uniform3fv(uMesh.color, rgb);
          gl.uniform1f(uMesh.alpha, item.alpha ?? 0.14);
          gl.uniform1f(uMesh.emissive, item.emissive ?? 0.0);
          gl.uniform1f(uMesh.unlit, item.unlit ? 1.0 : 0.0);
          gl.bindVertexArray(mesh.vao);
          gl.drawElements(gl.TRIANGLES, mesh.count, gl.UNSIGNED_SHORT, 0);
        }
        gl.depthMask(true);
        gl.disable(gl.BLEND);
      }
      gl.bindVertexArray(null);
    },
    dispose() {
      for (const m of Object.values(meshes)) {
        gl.deleteVertexArray(m.vao);
        gl.deleteBuffer(m.posBuf);
        gl.deleteBuffer(m.normBuf);
        gl.deleteBuffer(m.idxBuf);
      }
      gl.deleteVertexArray(lineVao);
      gl.deleteBuffer(linePosBuf);
      gl.deleteBuffer(lineColBuf);
      gl.deleteProgram(meshProg);
      gl.deleteProgram(lineProg);
    },
  };
}

/** Graceful 2D-projected fallback if WebGL2 is unavailable on a device. */
function createCanvas2DFallback(canvas) {
  const ctx = canvas.getContext('2d');
  let w = 800;
  let h = 450;
  return {
    backend: 'canvas2d-fallback',
    resize(width, height, dpr) {
      w = Math.max(1, width);
      h = Math.max(1, height);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx?.setTransform(dpr, 0, 0, dpr, 0, 0);
    },
    render({ bgHex, viewProj, opaqueItems, lineSegments }) {
      if (!ctx) return;
      ctx.fillStyle = bgHex;
      ctx.fillRect(0, 0, w, h);

      for (const seg of lineSegments) {
        const pa = projectToScreen(seg.a, viewProj, w, h);
        const pb = projectToScreen(seg.b, viewProj, w, h);
        if (!pa.visible && !pb.visible) continue;
        ctx.save();
        ctx.globalAlpha = seg.alpha ?? 1;
        ctx.strokeStyle = seg.color;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(pa.x, pa.y);
        ctx.lineTo(pb.x, pb.y);
        ctx.stroke();
        ctx.restore();
      }

      const projected = opaqueItems
        .filter((it) => it.type === 'sphere' || it.type === 'octahedron')
        .map((it) => {
          const pos = [it.model[12], it.model[13], it.model[14]];
          const p = projectToScreen(pos, viewProj, w, h);
          const radius = Math.max(4, Math.hypot(it.model[0], it.model[1], it.model[2]) * 48);
          return { it, p, radius };
        })
        .filter((entry) => entry.p.visible)
        .sort((a, b) => b.p.depth - a.p.depth);

      for (const { it, p, radius } of projected) {
        ctx.save();
        ctx.fillStyle = it.color;
        ctx.beginPath();
        if (it.type === 'octahedron') {
          ctx.moveTo(p.x, p.y - radius * 1.15);
          ctx.lineTo(p.x + radius, p.y);
          ctx.lineTo(p.x, p.y + radius * 1.15);
          ctx.lineTo(p.x - radius, p.y);
          ctx.closePath();
        } else {
          ctx.arc(p.x, p.y, radius, 0, Math.PI * 2);
        }
        ctx.fill();
        ctx.restore();
      }
    },
    dispose() {},
  };
}
