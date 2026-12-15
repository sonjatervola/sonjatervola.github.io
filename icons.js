/* Crayon icons for the email and profile links (bottom-left).
   Same wobbly-line + waxy-grain technique as the big doodle (crayon.js), drawn on small canvases.
   Each icon is drawn in a 100 x 100 box; hovering a link redraws it with a fresh wobble. */
(() => {
  const C = {
    red: '#ef4130', yellow: '#ffd21f', blue: '#3f7df2', green: '#40b84f',
    orange: '#f08a24', mint: '#7fd6a4', pink: '#f27bb0', white: '#f0eade', teal: '#2fb8a8'
  };

  function mulberry32(a) {
    return () => {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function draw(canvas, seed) {
    const rand = mulberry32(seed);
    const R = (a, b) => a + rand() * (b - a);
    const g = Array.from({ length: 64 }, () => rand() * 2 - 1);
    const noise = t => {
      const i = Math.floor(t), f = t - i, u = f * f * (3 - 2 * f);
      const a = g[((i % 64) + 64) % 64], b = g[(((i + 1) % 64) + 64) % 64];
      return a + (b - a) * u;
    };

    const cssW = canvas.clientWidth || 26, cssH = canvas.clientHeight || cssW;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const px = Math.round(cssW * dpr * 2.2);       // draw big, show small: fine crayon grain
    const py = Math.round(cssH * dpr * 2.2);
    canvas.width = px; canvas.height = py;
    const ctx = canvas.getContext('2d');
    const k = px / (+canvas.dataset.box || 100);   // drawing box is 100 units wide (data-box overrides)
    const W = 9;                                   // crayon width in drawing units

    const tooth = (x, y) => {
      let h = (Math.floor(x / (2.1 * k / 1.6)) * 374761393 + Math.floor(y / (1.3 * k / 1.6)) * 668265263) ^ seed;
      h = Math.imul(h ^ (h >>> 13), 1274126177);
      return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
    };

    function stroke(ctrl, color, width = W, amp = 1.4) {
      const pts = [];
      for (let i = 0; i < ctrl.length - 1; i++) {
        const [x1, y1] = ctrl[i], [x2, y2] = ctrl[i + 1];
        const n = Math.max(1, Math.ceil(Math.hypot(x2 - x1, y2 - y1) / 0.8));
        for (let j = 0; j < n; j++) pts.push([x1 + (x2 - x1) * j / n, y1 + (y2 - y1) * j / n]);
      }
      pts.push(ctrl[ctrl.length - 1]);
      const s1 = R(0, 64), s2 = R(0, 64), s3 = R(0, 64);
      let dist = 0;
      ctx.fillStyle = color;
      const n = Math.ceil(width * k * 1.6);
      for (let i = 0; i < pts.length; i++) {
        const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)];
        let tx = b[0] - a[0], ty = b[1] - a[1];
        const l = Math.hypot(tx, ty) || 1; tx /= l; ty /= l;
        if (i > 0) dist += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
        const o = (noise(dist / 30 + s1) + 0.35 * noise(dist / 8 + s2)) * amp;
        const cx = (pts[i][0] - ty * o) * k, cy = (pts[i][1] + tx * o) * k;
        const p = 0.8 + 0.2 * noise(dist / 20 + s3);
        for (let j = 0; j < n; j++) {
          const off = (Math.random() + Math.random() - 1) * width * k * 0.6;
          const along = (Math.random() - 0.5) * 1.6 * k;
          const x = cx - ty * off + tx * along, y = cy + tx * off + ty * along;
          if (tooth(x, y) < 0.28) continue;
          ctx.globalAlpha = p * (0.5 + Math.random() * 0.5);
          const sz = (0.7 + Math.random() * 1.1) * k * 0.9;
          ctx.fillRect(x, y, sz, sz);
        }
      }
      ctx.globalAlpha = 1;
    }
    // Scribble fill, zigzagging across the shape
    function hatch(poly, color, width = W * 0.85, angle = R(0.5, 1.1)) {
      const dx = Math.cos(angle), dy = Math.sin(angle), nx = -dy, ny = dx;
      let mn = Infinity, mx = -Infinity;
      for (const [x, y] of poly) { const q = x * nx + y * ny; mn = Math.min(mn, q); mx = Math.max(mx, q); }
      const gap = width * 1.05, pts = [];
      let flip = false;
      for (let q = mn + gap * 0.5; q < mx - gap * 0.3; q += gap * R(0.85, 1.15)) {
        const ts = [];
        for (let i = 0; i < poly.length; i++) {
          const [x1, y1] = poly[i], [x2, y2] = poly[(i + 1) % poly.length];
          const k1 = x1 * nx + y1 * ny, k2 = x2 * nx + y2 * ny;
          if ((k1 - q) * (k2 - q) <= 0 && k1 !== k2) {
            const t = (q - k1) / (k2 - k1);
            ts.push((x1 + (x2 - x1) * t) * dx + (y1 + (y2 - y1) * t) * dy);
          }
        }
        if (ts.length < 2) continue;
        let a = Math.min(...ts), b = Math.max(...ts);
        const len = b - a;
        a += R(-0.06, 0.08) * len; b -= R(-0.06, 0.08) * len;
        const P = s => [dx * s + nx * q, dy * s + ny * q];
        if (flip) pts.push(P(b), P(a)); else pts.push(P(a), P(b));
        flip = !flip;
      }
      if (pts.length > 1) stroke(pts, color, width, 0.6);
    }
    const ring = (cx, cy, r, n = 28) =>
      Array.from({ length: n }, (_, i) => { const a = i / n * Math.PI * 2; return [cx + Math.cos(a) * r, cy + Math.sin(a) * r]; });
    const loop = (cx, cy, r, turns = R(1.05, 1.15)) => {
      const a0 = R(0, Math.PI * 2), n = 40;
      return Array.from({ length: n + 1 }, (_, i) => {
        const a = a0 + i / n * turns * Math.PI * 2;
        return [cx + Math.cos(a) * r, cy + Math.sin(a) * r];
      });
    };
    const arc = (cx, cy, rx, ry, a0, a1, n = 16) =>
      Array.from({ length: n + 1 }, (_, i) => { const a = a0 + (a1 - a0) * i / n; return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]; });
    const square = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
    const outline = (x0, y0, x1, y1) => [[x0, y1 - 2], [x0 + 1, y0], [x1, y0 + 1], [x1 - 1, y1], [x0 - 2, y1 + 1]];

    const icons = {
      // Envelope with a red heart-ish seal
      email() {
        hatch(square(10, 24, 90, 78), C.yellow);
        stroke(outline(10, 24, 90, 78), C.orange, W * 0.9);
        stroke([[11, 26], [50, 56], [89, 25]], C.orange, W * 0.9);
        hatch(ring(50, 56, 8, 12), C.red, W * 0.7);
      },
      // Blue tile with "in"
      linkedin() {
        hatch(square(10, 10, 90, 90), C.blue);
        stroke(outline(10, 10, 90, 90), C.blue, W);
        hatch(ring(31, 29, 6, 10), C.white, W * 0.7);
        stroke([[31, 44], [31, 76]], C.white, W * 1.1);
        stroke([[50, 76], [50, 44], [51, 50], ...arc(61, 56, 11, 11, Math.PI, Math.PI * 2, 10), [72, 76]], C.white, W * 1.1);
      },
      // Graduation cap with a tassel, over an open book line
      scholar() {
        const top = [[50, 14], [92, 36], [50, 56], [8, 36]];
        hatch(top, C.blue);
        stroke([...top, [50, 14]], C.blue, W * 0.9);
        hatch([[27, 48], [73, 48], [72, 72], [50, 80], [28, 72]], C.blue, W * 0.85);
        stroke([[27, 46], [28, 72], [50, 81], [72, 72], [73, 46]], C.blue, W * 0.9);
        stroke([[50, 35], [82, 42], [84, 66]], C.yellow, W * 0.7);
        hatch(ring(84, 72, 6, 10), C.yellow, W * 0.6);
      },
      // Green circle with "iD"
      orcid() {
        hatch(ring(50, 50, 40), C.green);
        stroke(loop(50, 50, 40), C.green, W);
        hatch(ring(31, 28, 5, 10), C.white, W * 0.6);
        stroke([[31, 40], [31, 74]], C.white, W);
        stroke([[47, 74], [47, 27], [55, 27], ...arc(56, 50, 20, 23, -Math.PI / 2, Math.PI / 2, 14), [47, 74]], C.white, W);
      },
      // "Get in touch" logo: a speech bubble with its tail pointing down at the
      // email, and a paper plane looping away. Drawn in a 560 x 170 box; the words
      // themselves are real text laid over the bubble.
      touch() {
        const x0 = 14, y0 = 16, x1 = 430, y1 = 128, r = 30;
        const corner = (cx, cy, a0) => arc(cx, cy, r, r, a0, a0 + Math.PI / 2, 6);
        const bubble = [
          [x0 + r, y0], [x1 - r, y0 + 1], ...corner(x1 - r, y0 + r, -Math.PI / 2),
          [x1 + 1, y1 - r], ...corner(x1 - r, y1 - r, 0),
          [118, y1 + 1], [62, 162], [78, y1],            // the tail
          [x0 + r, y1], ...corner(x0 + r, y1 - r, Math.PI / 2),
          [x0 - 1, y0 + r], ...corner(x0 + r, y0 + r, Math.PI), [x0 + r + 6, y0 - 1]
        ];
        stroke(bubble, C.mint, W * 1.05);
        // paper plane
        const plane = [[452, 58], [548, 14], [512, 92]];
        hatch(plane, C.blue, W * 0.8);
        stroke([...plane, [452, 58]], C.blue, W * 0.8);
        stroke([[548, 14], [494, 70], [500, 98]], C.white, W * 0.55);
        // dotted loop trail behind it
        const trail = [...arc(470, 118, 26, 22, -Math.PI * 0.15, Math.PI * 1.3, 18)];
        for (let i = 0; i < trail.length - 1; i += 3) stroke([trail[i], trail[i + 1]], C.yellow, W * 0.55);
        // two little sparkles
        stroke([[18, 150], [30, 150]], C.yellow, W * 0.5); stroke([[24, 144], [24, 156]], C.yellow, W * 0.5);
        stroke([[536, 132], [546, 132]], C.pink, W * 0.5); stroke([[541, 127], [541, 137]], C.pink, W * 0.5);
      },
      // Teal tile with "RG"
      researchgate() {
        hatch(square(10, 10, 90, 90), C.teal);
        stroke(outline(10, 10, 90, 90), C.teal, W);
        stroke([[22, 74], [22, 28], [32, 27], ...arc(32, 39, 11, 11, -Math.PI / 2, Math.PI / 2, 10), [24, 50], [43, 75]], C.white, W);
        stroke([...arc(66, 51, 15, 22, -Math.PI * 0.2, -Math.PI * 1.85, 20), [81, 56], [68, 56]], C.white, W);
      }
    };
    ctx.clearRect(0, 0, px, py);
    (icons[canvas.dataset.icon] || (() => {}))();
  }

  const fresh = () => (Math.random() * 1e9) | 0;
  document.querySelectorAll('canvas.crayon-icon').forEach(cv => {
    draw(cv, fresh());
    const host = cv.closest('a') || cv.parentElement;
    if (host) host.addEventListener('mouseenter', () => draw(cv, fresh()));
  });
})();

// Turn a plain mask into crayon: wobble the edge, knock out "paper tooth", vary the pressure
function crayonize(mask, W, H, dpr, [r, g, b]) {
  const s = Math.random() * 1000;
  const ph = [Math.random() * 6, Math.random() * 6, Math.random() * 6];
  const wob = (x, y) => [
    (Math.sin(y / (7 * dpr) + s) + 0.5 * Math.sin(x / (3.1 * dpr) + ph[0])) * 0.9 * dpr,
    (Math.sin(x / (8 * dpr) + s * 1.3) + 0.5 * Math.sin(y / (2.7 * dpr) + ph[1])) * 0.9 * dpr
  ];
  const seed = (s * 1e3) | 0;
  const tooth = (x, y) => {
    let q = (Math.floor(x / (1.25 * dpr)) * 374761393 + Math.floor(y / (0.8 * dpr)) * 668265263) ^ seed;
    q = Math.imul(q ^ (q >>> 13), 1274126177);
    return ((q ^ (q >>> 16)) >>> 0) / 4294967296;
  };
  const out = new ImageData(W, H), d = out.data;
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const [ox, oy] = wob(x, y);
      const sx = Math.round(x + ox), sy = Math.round(y + oy);
      if (sx < 0 || sy < 0 || sx >= W || sy >= H) continue;
      const a = mask[(sy * W + sx) * 4 + 3] / 255;
      if (a < 0.35) continue;
      if (tooth(x, y) < 0.14) continue;
      const streak = 0.82 + 0.18 * Math.sin((x * 0.55 + y) / dpr * 0.9 + ph[2]);
      const i = (y * W + x) * 4;
      d[i] = r; d[i + 1] = g; d[i + 2] = b;
      d[i + 3] = 255 * a * streak * (0.72 + Math.random() * 0.28);
    }
  }
  return out;
}

/* Crayon name in the top-left header. The real text stays in the page (for search
   engines and screen readers) but is made transparent; a canvas on top redraws the
   same letters with waxy crayon grain and a slightly wobbly edge. On hover a mint
   crayon underline draws itself under the name (a fresh wobble each time). */
(() => {
  const link = document.querySelector('.header h1 a');
  if (!link || !window.CanvasRenderingContext2D) return;
  const text = link.textContent.trim();
  link.innerHTML = '<span class="crayon-title-text"></span><canvas class="crayon-title" aria-hidden="true"></canvas><canvas class="crayon-underline" aria-hidden="true"></canvas>';
  const span = link.querySelector('span');
  const cv = link.querySelector('.crayon-title'), ul = link.querySelector('.crayon-underline');
  span.textContent = text;
  const PAD = 6;                                      // room for the wobble, in CSS px
  const INK = [240, 234, 222], MINT = [127, 214, 164];
  let last = null;                                    // where the last line of the name sits

  const dprNow = () => Math.min(window.devicePixelRatio || 1, 2) * 1.5;

  function drawName() {
    const cs = getComputedStyle(span);
    const w = span.offsetWidth, h = span.offsetHeight;
    if (!w || !h) return;
    const dpr = dprNow();
    const W = Math.round((w + PAD * 2) * dpr), H = Math.round((h + PAD * 2) * dpr);
    cv.width = W; cv.height = H;
    cv.style.width = (w + PAD * 2) + 'px'; cv.style.height = (h + PAD * 2) + 'px';

    const m = document.createElement('canvas'); m.width = W; m.height = H;
    const mc = m.getContext('2d');
    mc.scale(dpr, dpr);
    mc.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
    if ('letterSpacing' in mc && cs.letterSpacing !== 'normal') mc.letterSpacing = cs.letterSpacing;
    mc.textBaseline = 'middle';
    const label = cs.textTransform === 'uppercase' ? text.toUpperCase() : text;
    // wrap the words the same way the page does when the column is narrow
    const lines = [];
    for (const word of label.split(/\s+/)) {
      const prev = lines[lines.length - 1];
      if (prev !== undefined && mc.measureText(prev + ' ' + word).width <= w + 1) lines[lines.length - 1] = prev + ' ' + word;
      else lines.push(word);
    }
    const lh = h / lines.length, fs = parseFloat(cs.fontSize);
    lines.forEach((line, i) => {
      const lw = mc.measureText(line).width;
      const x = cs.textAlign === 'center' ? (w - lw) / 2 : cs.textAlign === 'right' ? w - lw : 0;
      const y = lh * (i + 0.5) + fs * 0.04;
      mc.fillText(line, PAD + x, PAD + y);
      if (i === lines.length - 1) last = { x, width: lw, base: y + fs * 0.36, fs };
    });
    cv.getContext('2d').putImageData(crayonize(mc.getImageData(0, 0, W, H).data, W, H, dpr, INK), 0, 0);
    link.classList.add('is-crayon');
  }

  function drawUnderline() {
    if (!last) return;
    const dpr = dprNow();
    const w = last.width + 10, h = Math.max(12, last.fs * 0.45);
    const W = Math.round(w * dpr), H = Math.round(h * dpr);
    ul.width = W; ul.height = H;
    ul.style.width = w + 'px'; ul.style.height = h + 'px';
    ul.style.left = (last.x - 5) + 'px';
    ul.style.top = (last.base + (last.fs < 24 ? -2 : 2)) + 'px';   // tighter in the small phone header
    const m = document.createElement('canvas'); m.width = W; m.height = H;
    const mc = m.getContext('2d');
    mc.scale(dpr, dpr);
    mc.lineWidth = Math.max(3, last.fs * 0.1); mc.lineCap = 'round'; mc.strokeStyle = '#000';
    const j = () => (Math.random() - 0.5) * h * 0.35;
    mc.beginPath();
    mc.moveTo(4, h * 0.55 + j());
    mc.bezierCurveTo(w * 0.3, h * 0.3 + j(), w * 0.65, h * 0.75 + j(), w - 4, h * 0.4 + j());
    mc.stroke();
    ul.getContext('2d').putImageData(crayonize(mc.getImageData(0, 0, W, H).data, W, H, dpr, MINT), 0, 0);
  }

  (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => { drawName(); drawUnderline(); });
  link.addEventListener('mouseenter', drawUnderline);
  link.addEventListener('focus', drawUnderline);
  let t; window.addEventListener('resize', () => { clearTimeout(t); t = setTimeout(() => { drawName(); drawUnderline(); }, 150); });
})();

/* Left menu: on hover a curly crayon arrow swoops in pointing at the word and a mint
   crayon underline draws itself under it (fresh wobble each time). CSS reveals them;
   the current page keeps both. */
(() => {
  const links = document.querySelectorAll('.menu .nav-link');
  if (!links.length || !window.CanvasRenderingContext2D) return;
  const INK = [240, 234, 222], MINT = [127, 214, 164];
  const dprNow = () => Math.min(window.devicePixelRatio || 1, 2) * 1.5;

  // draw `paths` (a function given the 2D context and size) as crayon onto canvas `cv`
  function paint(cv, w, h, color, paths, lineWidth) {
    const dpr = dprNow(), W = Math.round(w * dpr), H = Math.round(h * dpr);
    cv.width = W; cv.height = H; cv.style.width = w + 'px'; cv.style.height = h + 'px';
    const m = document.createElement('canvas'); m.width = W; m.height = H;
    const mc = m.getContext('2d');
    mc.scale(dpr, dpr);
    mc.lineWidth = lineWidth; mc.lineCap = 'round'; mc.lineJoin = 'round'; mc.strokeStyle = '#000';
    paths(mc, w, h);
    cv.getContext('2d').putImageData(crayonize(mc.getImageData(0, 0, W, H).data, W, H, dpr, color), 0, 0);
  }
  const j = s => (Math.random() - 0.5) * s;

  function draw(link) {
    const span = link.querySelector('span');
    const ul = link.querySelector('.nav-ul'), ar = link.querySelector('.nav-arrow');
    const fs = parseFloat(getComputedStyle(span).fontSize);
    const sw = span.offsetWidth, sh = span.offsetHeight, sx = span.offsetLeft, sy = span.offsetTop;
    // underline
    const uw = sw + 10, uh = Math.max(12, fs * 0.5);
    ul.style.left = (sx - 5) + 'px'; ul.style.top = (sy + sh - uh * 0.45) + 'px';
    paint(ul, uw, uh, MINT, (c, w, h) => {
      c.beginPath(); c.moveTo(4, h * 0.55 + j(h * 0.3));
      c.bezierCurveTo(w * 0.3, h * 0.3 + j(h * 0.3), w * 0.65, h * 0.75 + j(h * 0.3), w - 4, h * 0.4 + j(h * 0.3));
      c.stroke();
    }, Math.max(3, fs * 0.13));
    // arrow: a little swoop ending in an arrowhead that points at the word
    const aw = fs * 1.45, ah = fs * 1.05;
    ar.style.left = (sx - aw - 6) + 'px'; ar.style.top = (sy + sh / 2 - ah * 0.55) + 'px';
    paint(ar, aw, ah, INK, (c, w, h) => {
      const tipX = w - 3, tipY = h * 0.6;
      c.beginPath(); c.moveTo(3, h * 0.18 + j(h * 0.1));
      c.bezierCurveTo(w * 0.15, h * 0.75 + j(h * 0.1), w * 0.55, h * 0.85, tipX, tipY);
      c.stroke();
      c.beginPath(); c.moveTo(tipX - w * 0.3, tipY - h * 0.32 + j(2)); c.lineTo(tipX, tipY); c.lineTo(tipX - w * 0.32, tipY + h * 0.22 + j(2));
      c.stroke();
    }, Math.max(2.2, fs * 0.09));
  }

  const ready = document.fonts ? document.fonts.ready : Promise.resolve();
  links.forEach(link => {
    link.insertAdjacentHTML('beforeend', '<canvas class="nav-arrow" aria-hidden="true"></canvas><canvas class="nav-ul" aria-hidden="true"></canvas>');
    ready.then(() => draw(link));
    link.addEventListener('mouseenter', () => { if (link.getAttribute('aria-current') !== 'page') draw(link); });
    link.addEventListener('focus', () => draw(link));
  });
  let t; window.addEventListener('resize', () => { clearTimeout(t); t = setTimeout(() => links.forEach(draw), 150); });
})();
