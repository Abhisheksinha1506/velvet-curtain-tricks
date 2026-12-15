// Velvet Curtain Tricks — canvas renderer.
// A little theatre: swagged velvet curtains, gold proscenium, a wooden
// stage with footlights and a spotlight on Milo the magician, and an
// audience of heads in the front rows. Each prop sits on its own pedestal
// inside its clickable area and glows under the mouse; finished tricks show
// their result (a rabbit, the Ace, a flash, doves, knotted rope, the ball).
// The wand follows the mouse and sparkles while a trick is cast. Reads the
// state and draws it; it never changes the rules.
//
// Positions are fractions of the window, as before, because game.js finds
// the prop under the mouse from window fractions.
(function () {
'use strict';
const D = window.NM_DATA;
const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const TAU = Math.PI * 2;
const FONT = "Georgia,'Times New Roman',serif";
const INK = '#1a0d14';
const MAX_RATIO = 2;
const MILO = { x: 0.5, y: 0.4 };                // where the old renderer stood Milo
const calmQuery = typeof matchMedia === 'function' ? matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
const look = { last: 0, doneSeen: {} };

/** Kept for game.js; the canvas is sized every frame in draw(). */
function resize() {}

function begin() {
  const ratio = Math.min(MAX_RATIO, window.devicePixelRatio || 1);
  const cw = canvas.clientWidth, ch = canvas.clientHeight;
  const pw = Math.max(1, Math.round(cw * ratio)), ph = Math.max(1, Math.round(ch * ratio));
  if (canvas.width !== pw || canvas.height !== ph) { canvas.width = pw; canvas.height = ph; }
  const v = FX.view, now = performance.now() / 1000;
  v.dt = Math.min(0.05, look.last ? now - look.last : 0); look.last = now;
  v.t += v.dt; v.calm = calmQuery.matches;
  v.k = ratio; v.x = 0; v.y = 0; v.w = cw; v.h = ch;
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  return { v, cw, ch, k: Math.min(cw / 1280, ch / 760) };
}
const fill = (c, lw) => FX.ink(ctx, c, lw == null ? 2.5 : lw, INK);

// ---------- theatre ----------
function curtain(x0, w, h, side, t, open) {
  const folds = 6, sway = FX.view.calm ? 0 : Math.sin(t * 0.8) * 3;
  for (let i = 0; i < folds; i++) {
    const fx = x0 + i * w / folds;
    ctx.fillStyle = FX.fade(ctx, fx, 0, fx + w / folds, 0, ['#5a0a18', '#b01e34', '#6e0e1e']);
    ctx.beginPath(); ctx.moveTo(fx, 0); ctx.lineTo(fx + w / folds + 1, 0);
    const tie = side < 0 ? (i / folds) : 1 - i / folds;                 // tied back toward the edge
    ctx.lineTo(fx + w / folds + 1 + sway - tie * w * 0.25 * side * open, h);
    ctx.lineTo(fx + sway - tie * w * 0.25 * side * open, h); ctx.closePath(); ctx.fill();
  }
  ctx.strokeStyle = 'rgba(0,0,0,.25)'; ctx.lineWidth = 2;
  ctx.fillStyle = '#d4a637'; ctx.fillRect(side < 0 ? x0 + w - 10 : x0, h * 0.55, 10, 14);   // gold tie-back
}
function theatre(cw, ch, k, t, s) {
  ctx.fillStyle = FX.fade(ctx, 0, 0, 0, ch, ['#14081f', '#2a1240', '#140a1c']); ctx.fillRect(0, 0, cw, ch);
  ctx.fillStyle = 'rgba(255,255,255,.04)';                                   // star cloth behind the stage
  for (let i = 0; i < 60; i++) { FX.disc(ctx, FX.rnd(i) * cw, FX.rnd(i * 3) * ch * 0.55, 1 + FX.rnd(i * 5) * 1.5); ctx.fill(); }
  // stage floor
  const sy = ch * 0.5;
  FX.poly(ctx, [cw * 0.12, sy, cw * 0.88, sy, cw, ch * 0.86, 0, ch * 0.86]);
  ctx.fillStyle = FX.fade(ctx, 0, sy, 0, ch * 0.86, ['#5a3a22', '#7a4e2c', '#4a2e18']); ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,.25)'; ctx.lineWidth = 1.5;
  for (let i = 1; i < 14; i++) { const f = i / 14; ctx.beginPath(); ctx.moveTo(cw * (0.12 + 0.76 * f), sy); ctx.lineTo(cw * f, ch * 0.86); ctx.stroke(); }
  ctx.fillStyle = '#2a170c'; ctx.fillRect(0, ch * 0.86, cw, ch * 0.03);                   // stage lip
  ctx.fillStyle = '#d4a637'; ctx.fillRect(0, ch * 0.86, cw, 3);
  // spotlight on Milo
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const mx = cw * MILO.x, my = ch * MILO.y;
  const g = ctx.createLinearGradient(0, 0, 0, ch * 0.7); g.addColorStop(0, 'rgba(255,240,200,.28)'); g.addColorStop(1, 'rgba(255,240,200,0)');
  ctx.fillStyle = g; FX.poly(ctx, [mx - 30 * k, 0, mx + 30 * k, 0, mx + 160 * k, ch * 0.62, mx - 160 * k, ch * 0.62]); ctx.fill();
  ctx.restore();
  FX.disc(ctx, mx, ch * 0.6, 170 * k, 34 * k); ctx.fillStyle = 'rgba(255,240,200,.12)'; ctx.fill();
  // curtains + valance
  const open = 1;
  curtain(0, cw * 0.14, ch * 0.86, -1, t, open);
  curtain(cw * 0.86, cw * 0.14, ch * 0.86, 1, t, open);
  ctx.fillStyle = FX.fade(ctx, 0, 0, 0, ch * 0.1, ['#8a1428', '#5a0a18']); ctx.fillRect(0, 0, cw, ch * 0.08);
  for (let x = 0; x < cw; x += 60 * k) { FX.disc(ctx, x + 30 * k, ch * 0.08, 30 * k, 14 * k); ctx.fillStyle = '#7a1022'; ctx.fill(); }
  ctx.fillStyle = '#d4a637'; ctx.fillRect(0, ch * 0.08 - 3, cw, 4);
  for (let x = 0; x < cw; x += 60 * k) { ctx.strokeStyle = '#d4a637'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x + 30 * k, ch * 0.08 + 14 * k); ctx.lineTo(x + 30 * k, ch * 0.08 + 22 * k); ctx.stroke(); FX.disc(ctx, x + 30 * k, ch * 0.08 + 24 * k, 3 * k); ctx.fillStyle = '#d4a637'; ctx.fill(); }
  // footlights
  for (let i = 0; i < 12; i++) { const x = cw * (0.06 + i * 0.08); FX.glow(ctx, x, ch * 0.86, 30 * k, '#ffe082', 0.35); FX.disc(ctx, x, ch * 0.865, 6 * k, 4 * k); fill('#fff3c4', 1.5); }
  // audience: rows of heads, bobbing on applause
  const cheer = s && s.anim && s.anim.phase === 'result' ? 1 : s && (s.stage === 'finale' || s.stage === 'bow') ? 1 : 0;
  for (let row = 0; row < 2; row++) for (let i = 0; i < 26; i++) {
    const x = (i + (row ? 0.5 : 0)) * cw / 25, y = ch * (0.95 + row * 0.04);
    const hop = FX.view.calm ? 0 : cheer * Math.abs(Math.sin(t * 8 + i * 1.7)) * 8 * k;
    FX.disc(ctx, x, y - hop, 24 * k, 26 * k); ctx.fillStyle = row ? '#140a1a' : '#1f1028'; ctx.fill();
    if (cheer && i % 3 === row) { ctx.strokeStyle = row ? '#140a1a' : '#1f1028'; ctx.lineWidth = 8 * k; ctx.beginPath(); ctx.moveTo(x + 16 * k, y - hop); ctx.lineTo(x + 26 * k, y - 34 * k - hop); ctx.stroke(); }
  }
}

// ---------- Milo ----------
function milo(s, cw, ch, k, t) {
  const x = cw * MILO.x, y = ch * MILO.y, bow = s.stage === 'bow' ? Math.min(1, (t * 2) % 4) : 0;
  const bob = FX.view.calm ? 0 : Math.sin(t * 2) * 3 * k;
  FX.shadow(ctx, x, y + 70 * k, 40 * k, 9 * k, 0.4);
  ctx.save(); ctx.translate(x, y + bob); ctx.scale(k * 1.2, k * 1.2);
  FX.poly(ctx, [-26, -20, 26, -20, 36, 60, -36, 60]); fill(FX.fade(ctx, 0, -20, 0, 60, ['#6a2aa0', '#3a1260']));       // cape
  ctx.fillStyle = '#c62828'; FX.poly(ctx, [-22, -16, 22, -16, 26, 50, -26, 50]); ctx.globalAlpha = 0.35; ctx.fill(); ctx.globalAlpha = 1;
  FX.box(ctx, -16, -24, 32, 64, 10); fill('#1a1a2e');                                                                   // tailcoat
  FX.poly(ctx, [-6, -24, 6, -24, 0, 4]); fill('#fafafa', 1.5);
  FX.poly(ctx, [-6, -20, 0, -16, 6, -20, 0, -24]); ctx.fillStyle = '#c62828'; ctx.fill();                                // bow tie
  for (const sx of [-1, 1]) { FX.box(ctx, sx * 6 - 5, 40, 10, 22, 4); fill('#1a1a2e', 2); }
  ctx.save(); ctx.translate(0, -24); ctx.rotate(bow * 0.5);
  FX.disc(ctx, 0, -22, 18); fill('#f3d2b0');
  for (const sx of [-1, 1]) { FX.disc(ctx, sx * 6, -24, 2.4, 3); ctx.fillStyle = INK; ctx.fill(); }
  ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(0, -16, 6, 0.3, Math.PI - 0.3); ctx.stroke();
  ctx.strokeStyle = '#4e342e'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-9, -13); ctx.quadraticCurveTo(0, -9, 9, -13); ctx.stroke();   // moustache
  FX.box(ctx, -22, -40, 44, 6, 3); fill('#141420', 2);                                                                  // top hat
  FX.box(ctx, -14, -72, 28, 34, 4); fill('#141420', 2);
  ctx.fillStyle = '#c62828'; ctx.fillRect(-14, -46, 28, 5);
  ctx.restore();
  ctx.restore();
}
function wand(s, mouse, cw, ch, k, t) {
  if (!mouse || mouse.x === undefined) return;
  const hx = cw * MILO.x + 30 * k, hy = ch * MILO.y + 6 * k;                // Milo's raised hand
  const ang = Math.atan2(mouse.y - hy, mouse.x - hx);
  FX.disc(ctx, hx, hy, 8 * k); fill('#fafafa', 2);
  ctx.save(); ctx.translate(hx, hy); ctx.rotate(ang);
  FX.box(ctx, 0, -4 * k, 70 * k, 8 * k, 3 * k); fill('#141420', 2);
  FX.box(ctx, 58 * k, -4 * k, 14 * k, 8 * k, 3 * k); fill('#fafafa', 2);
  ctx.restore();
  const tx = hx + Math.cos(ang) * 72 * k, ty = hy + Math.sin(ang) * 72 * k;
  if (s.anim && s.anim.phase === 'wave') {
    FX.glow(ctx, tx, ty, 40 * k, '#ffe082', 0.8);
    if (!FX.view.calm) for (let i = 0; i < 8; i++) { const a = t * 6 + i * TAU / 8; FX.text(ctx, '✦', tx + Math.cos(a) * 20 * k, ty + Math.sin(a) * 20 * k, { size: 12 * k + 4, weight: 900, font: FONT, color: '#fff3c4' }); }
  } else FX.glow(ctx, tx, ty, 14 * k, '#fff3c4', 0.4);
}

// ---------- props and results ----------
function pedestal(x, y, k) {
  FX.shadow(ctx, x, y + 26 * k, 46 * k, 9 * k, 0.4);
  FX.disc(ctx, x, y + 20 * k, 42 * k, 10 * k); fill('#3a1a4a', 2);
  FX.box(ctx, x - 34 * k, y + 6 * k, 68 * k, 14 * k, 4 * k); fill(FX.fade(ctx, x - 34 * k, 0, x + 34 * k, 0, ['#4a2060', '#7a3a9a', '#4a2060']), 2);
  ctx.fillStyle = '#d4a637'; ctx.fillRect(x - 34 * k, y + 6 * k, 68 * k, 3 * k);
}
const PROP = {
  hat(x, y, k) { FX.disc(ctx, x, y, 30 * k, 8 * k); fill('#141420'); FX.box(ctx, x - 20 * k, y - 38 * k, 40 * k, 38 * k, 4 * k); fill('#1f1f2e'); ctx.fillStyle = '#c62828'; ctx.fillRect(x - 20 * k, y - 10 * k, 40 * k, 6 * k); },
  card(x, y, k) { ctx.save(); ctx.translate(x, y - 18 * k); ctx.rotate(-0.15); FX.box(ctx, -18 * k, -26 * k, 36 * k, 52 * k, 5 * k); fill('#fafafa'); ctx.strokeStyle = '#1565c0'; ctx.lineWidth = 2; ctx.strokeRect(-13 * k, -21 * k, 26 * k, 42 * k); FX.text(ctx, '?', 0, 8 * k, { size: 22 * k, weight: 900, font: FONT, color: '#1565c0' }); ctx.restore(); },
  candle(x, y, k, t) { FX.box(ctx, x - 9 * k, y - 46 * k, 18 * k, 46 * k, 4 * k); fill('#fff8e1'); FX.disc(ctx, x, y, 20 * k, 6 * k); fill('#d4a637', 2); FX.glow(ctx, x, y - 56 * k, 26 * k, '#ffb300', 0.6); const f = FX.view.calm ? 0 : Math.sin(t * 12) * 2 * k; FX.poly(ctx, [x, y - 68 * k + f, x + 6 * k, y - 52 * k, x - 6 * k, y - 52 * k]); ctx.fillStyle = '#ffca28'; ctx.fill(); },
  vase(x, y, k) { ctx.beginPath(); ctx.moveTo(x - 10 * k, y - 50 * k); ctx.quadraticCurveTo(x - 32 * k, y - 20 * k, x - 14 * k, y); ctx.lineTo(x + 14 * k, y); ctx.quadraticCurveTo(x + 32 * k, y - 20 * k, x + 10 * k, y - 50 * k); ctx.closePath(); fill(FX.fade(ctx, x - 30 * k, 0, x + 30 * k, 0, ['#0d47a1', '#42a5f5', '#0d47a1'])); ctx.strokeStyle = '#d4a637'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x - 22 * k, y - 22 * k); ctx.lineTo(x + 22 * k, y - 22 * k); ctx.stroke(); },
  rope(x, y, k) { ctx.strokeStyle = INK; ctx.lineWidth = 9 * k; ctx.beginPath(); ctx.ellipse(x, y - 14 * k, 26 * k, 12 * k, 0, 0, TAU); ctx.stroke(); ctx.strokeStyle = '#d7b37a'; ctx.lineWidth = 5 * k; ctx.stroke(); ctx.beginPath(); ctx.ellipse(x + 4 * k, y - 22 * k, 20 * k, 9 * k, 0.2, 0, TAU); ctx.strokeStyle = INK; ctx.lineWidth = 9 * k; ctx.stroke(); ctx.strokeStyle = '#d7b37a'; ctx.lineWidth = 5 * k; ctx.stroke(); },
  cup(x, y, k) { for (const dx of [-26, 0, 26]) { FX.poly(ctx, [x + (dx - 12) * k, y, x + (dx + 12) * k, y, x + (dx + 8) * k, y - 30 * k, x + (dx - 8) * k, y - 30 * k]); fill(FX.fade(ctx, 0, y - 30 * k, 0, y, ['#ffd54f', '#c79100'])); } },
};
const RESULT = {
  hat(x, y, k, a) { PROP.hat(x, y, k); const up = 26 * k * a; FX.disc(ctx, x, y - 44 * k - up, 15 * k, 13 * k); fill('#fafafa'); for (const s of [-1, 1]) { FX.disc(ctx, x + s * 6 * k, y - 66 * k - up, 4.5 * k, 13 * k); fill('#fafafa', 2); } for (const s of [-1, 1]) { FX.disc(ctx, x + s * 5 * k, y - 46 * k - up, 2 * k); ctx.fillStyle = INK; ctx.fill(); } FX.disc(ctx, x, y - 41 * k - up, 2.2 * k); ctx.fillStyle = '#f48fb1'; ctx.fill(); },
  card(x, y, k) { ctx.save(); ctx.translate(x, y - 22 * k); FX.box(ctx, -20 * k, -28 * k, 40 * k, 56 * k, 5 * k); fill('#fafafa'); FX.text(ctx, 'A', -11 * k, -12 * k, { size: 14 * k, weight: 900, font: FONT, color: INK }); FX.text(ctx, '♠', 0, 12 * k, { size: 30 * k, weight: 900, font: FONT, color: INK }); ctx.restore(); },
  candle(x, y, k, a, t) { PROP.candle(x, y, k, t); FX.glow(ctx, x, y - 56 * k, 80 * k * (0.6 + a * 0.6), '#fff59d', 0.7); for (let i = 0; i < 8; i++) { const ang = i * TAU / 8 + t; FX.text(ctx, '✦', x + Math.cos(ang) * 40 * k, y - 56 * k + Math.sin(ang) * 40 * k, { size: 12 * k + 3, weight: 900, font: FONT, color: '#fff59d' }); } },
  vase(x, y, k, a, t) { PROP.vase(x, y, k); for (let i = 0; i < 2; i++) { const fly = FX.view.calm ? 0 : Math.sin(t * 6 + i) * 4 * k; const dx = (i ? 26 : -24) * k, dy = -70 * k - a * 20 * k + fly; FX.disc(ctx, x + dx, y + dy, 11 * k, 8 * k); fill('#fafafa', 2); FX.poly(ctx, [x + dx - 4 * k, y + dy, x + dx - 20 * k, y + dy - 14 * k + fly, x + dx + 2 * k, y + dy - 4 * k]); fill('#eceff1', 2); FX.disc(ctx, x + dx + 9 * k, y + dy - 3 * k, 5 * k); fill('#fafafa', 2); } },
  rope(x, y, k) { ctx.strokeStyle = '#d7b37a'; ctx.lineWidth = 5 * k; ctx.beginPath(); ctx.moveTo(x - 30 * k, y - 10 * k); ctx.bezierCurveTo(x - 10 * k, y - 50 * k, x + 10 * k, y + 20 * k, x + 30 * k, y - 20 * k); ctx.stroke(); for (const dx of [-12, 6, 20]) { FX.disc(ctx, x + dx * k, y - 16 * k, 6 * k); fill('#c49a5a', 2); } },
  cup(x, y, k) { PROP.cup(x, y, k); FX.disc(ctx, x, y - 42 * k, 9 * k); fill('#e53935', 2); },
};
function prop(s, tr, mouse, cw, ch, k, t) {
  const p = D.POSITIONS[tr.id], x = p.x * cw, y = p.y * ch;
  const hov = !s.done[tr.id] && (s.selected === tr.id || (mouse && mouse.fx !== undefined && Math.pow((mouse.fx - p.x) * 1.6, 2) + Math.pow(mouse.fy - p.y, 2) < 0.012));
  const casting = s.anim && s.anim.trickId === tr.id;
  pedestal(x, y, k);
  if (hov || casting) FX.glow(ctx, x, y - 20 * k, 70 * k, '#ffd54f', casting ? 0.7 : 0.45);
  const done = s.done[tr.id];
  if (done) {
    const a = casting && s.anim.phase === 'result' ? Math.min(1, s.anim.t / 0.6) : 1;
    if (casting && s.anim.phase === 'result' && s.anim.t < 0.3 && !FX.view.calm) { FX.glow(ctx, x, y - 20 * k, 90 * k, '#fff', 0.9 - s.anim.t * 3); }
    RESULT[tr.id](x, y, k, FX.ease ? FX.ease(a) : a, t);
  } else {
    const shake = casting && !FX.view.calm ? Math.sin(t * 40) * 2 * k * Math.min(1, s.anim.t) : 0;
    PROP[tr.id](x + shake, y, k, t);
  }
  FX.text(ctx, done ? `✓ ${tr.resultLabel}` : tr.label, x, y + 44 * k, { size: Math.max(11, 15 * k), weight: 700, font: FONT, color: done ? '#a5d6a7' : hov ? '#ffd54f' : '#f3e5f5', line: INK, width: 3 });
}

// ---------- HUD ----------
function hud(s, cw, ch, k, t) {
  const w = Math.min(520, cw * 0.46), x = cw / 2 - w / 2, y = ch * 0.105;
  FX.box(ctx, x, y, w, 40, 20); fill('rgba(26,13,20,.85)', 2);
  ctx.strokeStyle = '#d4a637'; ctx.lineWidth = 2; ctx.stroke();
  FX.text(ctx, '✦', x + 22, y + 27, { size: 18, weight: 900, font: FONT, color: '#ffd54f' });
  FX.bar(ctx, x + 42, y + 12, w - 170, 16, s.applause / s.maxApplause, ['#ffd54f', '#c79100']);
  FX.text(ctx, `${s.applause} / ${s.maxApplause}`, x + w - 66, y + 26, { size: 15, weight: 700, font: FONT, color: '#ffe082' });
  for (let i = 0; i < D.TRICKS.length; i++) {
    const sx = cw / 2 + (i - 2.5) * 22, on = i < s.current;
    FX.text(ctx, '★', sx, y + 66, { size: 18, weight: 900, font: FONT, color: on ? '#ffd54f' : 'rgba(255,255,255,.2)', line: on ? INK : null, width: 2 });
  }
  if (s.messageT > 0 && s.stage !== 'bow') {
    ctx.globalAlpha = Math.min(1, s.messageT);
    ctx.font = `italic 700 ${Math.max(14, 20 * k)}px ${FONT}`; const mw = Math.min(cw - 30, ctx.measureText(s.message).width + 44);
    FX.box(ctx, cw / 2 - mw / 2, ch * 0.2, mw, 40, 20); fill('rgba(26,13,20,.85)', 2);
    FX.text(ctx, s.message, cw / 2, ch * 0.2 + 27, { size: Math.max(14, 20 * k), weight: 700, font: FONT, color: '#fff3e0', fit: mw - 24 });
    ctx.globalAlpha = 1;
  }
  if (s.stage === 'finale' && !s.anim) {
    const p = FX.view.calm ? 1 : 0.7 + Math.sin(t * 4) * 0.3;
    ctx.globalAlpha = p;
    FX.text(ctx, 'Click or press Enter to take a bow', cw / 2, ch * 0.92, { size: Math.max(16, 24 * k), weight: 700, font: FONT, color: '#ffd54f', line: INK, width: 5 });
    ctx.globalAlpha = 1;
  }
}
function confetti(cw, ch, t) {
  if (FX.view.calm) return;
  for (let i = 0; i < 80; i++) {
    const x = (FX.rnd(i) * cw + Math.sin(t + i) * 30) % cw, y = ((FX.rnd(i * 3) * ch + t * (60 + FX.rnd(i * 7) * 80)) % ch);
    ctx.save(); ctx.translate(x, y); ctx.rotate(t * 3 + i);
    ctx.fillStyle = ['#ffd54f', '#e53935', '#42a5f5', '#66bb6a', '#ab47bc'][i % 5]; ctx.fillRect(-4, -2, 8, 4); ctx.restore();
  }
  for (let i = 0; i < 6; i++) { const x = cw * (0.2 + i * 0.12) + Math.sin(t + i) * 10, y = ch * 0.8; ctx.strokeStyle = '#2e7d32'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 6, y + 18); ctx.stroke(); FX.disc(ctx, x, y, 6); fill('#e53935', 1.5); }   // thrown roses
}
function bowCard(s, cw, ch, k, t) {
  const w = Math.min(560, cw - 30), x = cw / 2 - w / 2, y = ch * 0.17;
  FX.box(ctx, x, y, w, 170, 16); fill('rgba(26,13,20,.92)', 2.5); ctx.strokeStyle = '#d4a637'; ctx.lineWidth = 3; ctx.stroke();
  FX.text(ctx, 'BRAVO!', cw / 2, y + 60, { size: 46, weight: 700, font: FONT, color: '#ffd54f', line: INK, width: 6 });
  FX.text(ctx, `Final applause: ${s.applause}`, cw / 2, y + 100, { size: 20, weight: 700, font: FONT, color: '#fff3e0' });
  ctx.globalAlpha = FX.view.calm ? 1 : 0.7 + Math.sin(t * 3) * 0.3;
  FX.text(ctx, 'Click or press Enter for an encore', cw / 2, y + 140, { size: 16, weight: 700, font: FONT, color: '#ffe082' });
  ctx.globalAlpha = 1;
}

function drawTitle(cw, ch, k, t) {
  theatre(cw, ch, k, t, null);
  ctx.fillStyle = 'rgba(10,4,14,.35)'; ctx.fillRect(0, 0, cw, ch);
  milo({ stage: 'intro' }, cw, ch, k, t);
  const w = Math.min(680, cw - 30), x = cw / 2 - w / 2, y = ch * 0.56;
  FX.box(ctx, x, y, w, 200, 16); fill('rgba(26,13,20,.9)', 2.5); ctx.strokeStyle = '#d4a637'; ctx.lineWidth = 3; ctx.stroke();
  FX.text(ctx, 'VELVET CURTAIN TRICKS', cw / 2, y + 64, { size: Math.min(48, w / 13), weight: 700, font: FONT, color: '#ffd54f', line: INK, width: 6, fit: w - 30 });
  FX.text(ctx, 'Six tricks to win the crowd', cw / 2, y + 100, { size: 18, weight: 400, font: FONT, color: '#f3e5f5' });
  FX.text(ctx, 'Click a prop on stage to make Milo perform its trick. Complete all six, then take a bow.', cw / 2, y + 130, { size: 14, weight: 400, font: FONT, color: '#c9a8d6', fit: w - 40 });
  ctx.globalAlpha = FX.view.calm ? 1 : 0.65 + Math.sin(t * 3) * 0.35;
  FX.text(ctx, 'Click or press Enter to begin the show', cw / 2, y + 172, { size: 17, weight: 700, font: FONT, color: '#ffe082' });
  ctx.globalAlpha = 1;
}

function draw(s, mouse) {
  const { v, cw, ch, k } = begin(), t = v.t;
  if (s.scene === 'title') { drawTitle(cw, ch, k, t); return; }
  theatre(cw, ch, k, t, s);
  milo(s, cw, ch, k, t);
  const order = D.TRICKS.slice().sort((a, b) => D.POSITIONS[a.id].y - D.POSITIONS[b.id].y);
  for (const tr of order) prop(s, tr, mouse, cw, ch, k, t);
  wand(s, mouse, cw, ch, k, t);
  FX.vignette(ctx, 0.45);
  if (s.stage === 'finale' || s.stage === 'bow') confetti(cw, ch, t);
  hud(s, cw, ch, k, t);
  if (s.stage === 'bow') bowCard(s, cw, ch, k, t);
}

window.NM_RENDER = { draw, resize };
})();
