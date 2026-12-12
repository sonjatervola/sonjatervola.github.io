/* Crayon icons for the email and profile links (bottom-left).
   Same wobbly-line + waxy-grain technique as the big doodle (crayon.js), drawn on small canvases.
   Each icon is drawn in a 100 x 100 box; hovering a link redraws it with a fresh wobble. */
(() => {
  const C = {
    red: '#ef4130', yellow: '#ffd21f', blue: '#3f7df2', green: '#40b84f',
    orange: '#f08a24', pink: '#f27bb0', white: '#f0eade', teal: '#2fb8a8'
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

    const css = canvas.clientWidth || 26;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const px = Math.round(css * dpr * 2.2);        // draw big, show small: fine crayon grain
    canvas.width = canvas.height = px;
    const ctx = canvas.getContext('2d');
    const k = px / 100;                            // 100-unit drawing box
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
      // Teal tile with "RG"
      researchgate() {
        hatch(square(10, 10, 90, 90), C.teal);
        stroke(outline(10, 10, 90, 90), C.teal, W);
        stroke([[22, 74], [22, 28], [32, 27], ...arc(32, 39, 11, 11, -Math.PI / 2, Math.PI / 2, 10), [24, 50], [43, 75]], C.white, W);
        stroke([...arc(66, 51, 15, 22, -Math.PI * 0.2, -Math.PI * 1.85, 20), [81, 56], [68, 56]], C.white, W);
      }
    };
    ctx.clearRect(0, 0, px, px);
    (icons[canvas.dataset.icon] || (() => {}))();
  }

  const fresh = () => (Math.random() * 1e9) | 0;
  document.querySelectorAll('canvas.crayon-icon').forEach(cv => {
    draw(cv, fresh());
    const link = cv.closest('a');
    if (link) link.addEventListener('mouseenter', () => draw(cv, fresh()));
  });
})();
