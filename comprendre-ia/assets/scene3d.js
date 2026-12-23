/* Petit moteur 3D sur canvas, sans dépendance.
   Repère : x vers la droite, y vers le haut, z vers l'observateur. */
const COL = { rouge: '#7A2E1F', rc: '#F0D9D1', anth: '#2C3E50', gris: '#7F8C8D', gc: '#BDC3C7', ocre: '#8A6B3A', fond: '#F3F4F5' };

function Scene3D(canvas, o) {
  const s = {
    W: o.W, H: o.H, yaw: o.yaw ?? -0.6, pitch: o.pitch ?? 0.35, zoom: o.zoom ?? 1,
    cx: o.cx ?? o.W / 2, cy: o.cy ?? o.H / 2, persp: o.persp ?? 1400,
    auto: o.auto ?? false, amp: o.amp ?? 0.3, base: o.yaw ?? -0.6, t0: performance.now()
  };
  canvas.width = o.W * 2; canvas.height = o.H * 2;
  canvas.style.width = o.W + 'px'; canvas.style.height = o.H + 'px';
  const ctx = canvas.getContext('2d'); ctx.scale(2, 2);
  s.ctx = ctx;

  s.proj = (x, y, z) => {
    const cy = Math.cos(s.yaw), sy = Math.sin(s.yaw);
    const x1 = x * cy + z * sy, z1 = -x * sy + z * cy;
    const cp = Math.cos(s.pitch), sp = Math.sin(s.pitch);
    const y1 = y * cp - z1 * sp, z2 = y * sp + z1 * cp;
    const f = s.persp / (s.persp - z2) * s.zoom;
    return [s.cx + x1 * f, s.cy - y1 * f, z2];
  };
  s.line = (a, b, col, w, dash) => {
    const p = s.proj(...a), q = s.proj(...b);
    ctx.beginPath(); ctx.setLineDash(dash || []); ctx.moveTo(p[0], p[1]); ctx.lineTo(q[0], q[1]);
    ctx.strokeStyle = col; ctx.lineWidth = w || 1; ctx.stroke(); ctx.setLineDash([]);
  };
  s.arrow = (a, b, col, w) => {
    const p = s.proj(...a), q = s.proj(...b);
    ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(q[0], q[1]);
    ctx.strokeStyle = col; ctx.lineWidth = w || 2; ctx.stroke();
    const ang = Math.atan2(q[1] - p[1], q[0] - p[0]), L = 7 + (w || 2) * 2.2;
    ctx.beginPath(); ctx.moveTo(q[0], q[1]);
    ctx.lineTo(q[0] - L * Math.cos(ang - 0.38), q[1] - L * Math.sin(ang - 0.38));
    ctx.lineTo(q[0] - L * Math.cos(ang + 0.38), q[1] - L * Math.sin(ang + 0.38));
    ctx.closePath(); ctx.fillStyle = col; ctx.fill();
  };
  s.dot = (a, r, col) => { const p = s.proj(...a); ctx.beginPath(); ctx.arc(p[0], p[1], r, 0, 7); ctx.fillStyle = col; ctx.fill(); return p; };
  s.text = (a, str, font, col, align, dx, dy) => {
    const p = s.proj(...a); ctx.font = font; ctx.fillStyle = col; ctx.textAlign = align || 'left';
    ctx.fillText(str, p[0] + (dx || 0), p[1] + (dy || 0)); return p;
  };
  s.poly = (pts, fill, stroke) => {
    ctx.beginPath(); pts.map(a => s.proj(...a)).forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]));
    ctx.closePath(); if (fill) { ctx.fillStyle = fill; ctx.fill(); } if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 1; ctx.stroke(); }
  };
  s.tick = now => { if (s.auto) s.yaw = s.base + s.amp * Math.sin((now - s.t0) / 5000); };

  /* Rotation à la souris : glisser horizontalement pour tourner, verticalement pour incliner */
  let drag = null;
  canvas.addEventListener('pointerdown', e => { drag = { x: e.clientX, y: e.clientY, yaw: s.yaw, pitch: s.pitch }; s.auto = false; canvas.setPointerCapture(e.pointerId); s.onUser && s.onUser(); });
  canvas.addEventListener('pointermove', e => {
    if (!drag) return; const k = window.STAGE_SCALE || 1;
    s.yaw = drag.yaw + (e.clientX - drag.x) / k * 0.006;
    s.pitch = Math.max(-0.1, Math.min(1.3, drag.pitch + (e.clientY - drag.y) / k * 0.004));
  });
  canvas.addEventListener('pointerup', () => drag = null);
  canvas.style.cursor = 'grab';
  return s;
}
