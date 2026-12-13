// Velvet Curtain Tricks — canvas renderer
// Grand-vaudeville stage: heavy velvet curtains, proscenium arch,
// footlights, marquee-bulb applause meter, a spotlighted magician,
// detailed props and reveal animations. Same NM_RENDER { draw, resize }.
(function () {
'use strict';
const D = window.NM_DATA;
const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

function resize() {
  const d = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = Math.round(canvas.clientWidth * d);
  canvas.height = Math.round(canvas.clientHeight * d);
  canvas._dpr = d;
}
window.addEventListener('resize', resize);

function px(fx, fy) { return [fx * canvas.width, fy * canvas.height]; }

function draw(s, mouse) {
  const W = canvas.width, H = canvas.height;
  const t = s.t;
  // track stage transitions for bow animation timing
  if (s.stage !== draw._st) {
    if (s.stage === 'bow') draw._bowT = s.t;
    draw._st = s.stage;
  }
  // theater house — deep plum gradient + faint house lights
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#140a24'); g.addColorStop(0.55, '#2a1650'); g.addColorStop(1, '#0e0718');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  // faint wall sconces
  for (const sx of [0.08, 0.92]) {
    const rg = ctx.createRadialGradient(W * sx, H * 0.3, 4, W * sx, H * 0.3, H * 0.35);
    rg.addColorStop(0, 'rgba(255,190,90,0.14)'); rg.addColorStop(1, 'rgba(255,190,90,0)');
    ctx.fillStyle = rg; ctx.fillRect(0, 0, W, H);
  }

  if (s.scene === 'title') { drawTitle(s); return; }

  drawStage(s, mouse, t);
  drawHUD(s);
}

/* ---------------- stage ---------------- */

function drawStage(s, mouse, t) {
  const W = canvas.width, H = canvas.height;
  const curtainW = W * 0.16;
  const stageTop = H * 0.06, stageBot = H * 0.86;
  const stageL = curtainW, stageR = W - curtainW;

  // --- proscenium arch (gold trim frame) ---
  ctx.strokeStyle = '#8a6a1e'; ctx.lineWidth = Math.max(4, H * 0.012);
  ctx.strokeRect(stageL - 10, stageTop - 6, stageR - stageL + 20, stageBot - stageTop + 12);
  ctx.strokeStyle = 'rgba(255,215,100,0.5)'; ctx.lineWidth = 2;
  ctx.strokeRect(stageL - 4, stageTop, stageR - stageL + 8, stageBot - stageTop + 4);

  // --- back wall of stage (deep red) ---
  const bg = ctx.createLinearGradient(0, stageTop, 0, stageBot);
  bg.addColorStop(0, '#3a0f18'); bg.addColorStop(0.7, '#5a1420'); bg.addColorStop(1, '#2a0c14');
  ctx.fillStyle = bg;
  ctx.fillRect(stageL, stageTop, stageR - stageL, stageBot - stageTop);
  // subtle wallpaper damask dots
  ctx.fillStyle = 'rgba(255,200,120,0.05)';
  for (let y = stageTop + 30; y < stageBot - 20; y += 44)
    for (let x = stageL + 30 + ((y / 44 | 0) % 2) * 22; x < stageR - 20; x += 44)
      ctx.fillRect(x, y, 3, 3);

  // --- velvet curtains with folds ---
  for (const side of [0, 1]) {
    const x0 = side === 0 ? 0 : W - curtainW;
    const cw = curtainW;
    const cg = ctx.createLinearGradient(x0, 0, x0 + cw, 0);
    cg.addColorStop(0, '#4a0812'); cg.addColorStop(0.25, '#8a1024');
    cg.addColorStop(0.5, '#b02030'); cg.addColorStop(0.75, '#8a1024');
    cg.addColorStop(1, '#4a0812');
    ctx.fillStyle = cg;
    ctx.fillRect(x0, 0, cw, stageBot);
    // fold shading — repeating soft vertical gradients
    const folds = 7;
    for (let i = 0; i < folds; i++) {
      const fx0 = x0 + (cw / folds) * i;
      const fg = ctx.createLinearGradient(fx0, 0, fx0 + cw / folds, 0);
      fg.addColorStop(0, 'rgba(0,0,0,0.45)');
      fg.addColorStop(0.5, 'rgba(255,255,255,0.08)');
      fg.addColorStop(1, 'rgba(0,0,0,0.45)');
      ctx.fillStyle = fg;
      ctx.fillRect(fx0, 0, cw / folds, stageBot);
    }
    // gold tieback at mid height
    const ty = stageBot * 0.62;
    ctx.fillStyle = '#c9a227';
    ctx.beginPath(); ctx.ellipse(side === 0 ? x0 + cw * 0.7 : x0 + cw * 0.3, ty, cw * 0.34, H * 0.02, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#8a6a1e';
    ctx.beginPath(); ctx.arc(side === 0 ? x0 + cw * 0.7 : x0 + cw * 0.3, ty, cw * 0.07, 0, Math.PI * 2); ctx.fill();
    // inner edge shadow onto stage
    const es = ctx.createLinearGradient(side === 0 ? x0 + cw : x0 + cw, 0, side === 0 ? x0 + cw - 26 : x0 + cw + 26, 0);
    es.addColorStop(0, 'rgba(0,0,0,0.5)'); es.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = es;
    ctx.fillRect(side === 0 ? x0 + cw - 26 : x0, stageTop, 26, stageBot - stageTop);
  }

  // --- valance with scalloped hem + bulbs ---
  const vh = H * 0.085;
  ctx.fillStyle = '#5c0d1a';
  ctx.fillRect(0, 0, W, vh);
  for (let i = 0; i < 2; i++) {
    const vy = vh + i * vh * 0.55;
    ctx.fillStyle = i ? '#4a0a16' : '#5c0d1a';
    ctx.beginPath();
    ctx.moveTo(0, vy - vh * 0.5);
    for (let x = 0; x <= W; x += W / 16) {
      ctx.quadraticCurveTo(x + W / 32, vy + vh * 0.7, x + W / 16, vy - vh * 0.5);
    }
    ctx.lineTo(W, 0); ctx.lineTo(0, 0); ctx.closePath(); ctx.fill();
  }
  // marquee bulbs along valance edge
  const bulbs = 18;
  for (let i = 0; i < bulbs; i++) {
    const bx = (i + 0.5) * W / bulbs, by = vh * 0.75;
    const on = Math.floor(t * 4 + i) % 3 !== 0;
    ctx.fillStyle = on ? '#ffd76a' : '#6a5020';
    ctx.beginPath(); ctx.arc(bx, by, Math.max(3, H * 0.008), 0, Math.PI * 2); ctx.fill();
    if (on) {
      ctx.fillStyle = 'rgba(255,215,106,0.25)';
      ctx.beginPath(); ctx.arc(bx, by, Math.max(6, H * 0.016), 0, Math.PI * 2); ctx.fill();
    }
  }

  // --- stage floor: wood planks with perspective sheen ---
  const fl = H * 0.56;
  const fg2 = ctx.createLinearGradient(0, fl, 0, H);
  fg2.addColorStop(0, '#5a3d22'); fg2.addColorStop(0.15, '#4a3018'); fg2.addColorStop(1, '#241608');
  ctx.fillStyle = fg2;
  ctx.beginPath();
  ctx.moveTo(stageL, fl); ctx.lineTo(stageR, fl);
  ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.closePath(); ctx.fill();
  // plank lines converging
  ctx.strokeStyle = 'rgba(0,0,0,0.3)'; ctx.lineWidth = 1.5;
  for (let i = 0; i <= 8; i++) {
    const x0 = stageL + (stageR - stageL) * i / 8;
    ctx.beginPath(); ctx.moveTo(x0, fl); ctx.lineTo(W * 0.06 + (W * 0.88) * i / 8, H); ctx.stroke();
  }
  for (let i = 1; i < 4; i++) {
    const y = fl + (H - fl) * i / 4;
    ctx.beginPath(); ctx.moveTo(stageL, y); ctx.lineTo(stageR, y); ctx.stroke();
  }
  // center stage circle (magic circle decal)
  const [ccx, ccy] = px(0.5, 0.62);
  ctx.strokeStyle = 'rgba(255,210,63,0.28)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.ellipse(ccx, ccy, W * 0.16, H * 0.035, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.setLineDash([8, 10]);
  ctx.beginPath(); ctx.ellipse(ccx, ccy, W * 0.11, H * 0.024, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.setLineDash([]);

  // --- footlights along stage edge ---
  const flw = stageR - stageL;
  for (let i = 0; i < 9; i++) {
    const fx = stageL + flw * (i + 0.5) / 9, fy = fl + 6;
    const on = Math.floor(t * 3 + i * 0.7) % 4 !== 0;
    const fg3 = ctx.createRadialGradient(fx, fy, 1, fx, fy, 26);
    fg3.addColorStop(0, on ? 'rgba(255,230,150,0.9)' : 'rgba(120,90,40,0.5)');
    fg3.addColorStop(1, 'rgba(255,180,60,0)');
    ctx.fillStyle = fg3;
    ctx.beginPath(); ctx.arc(fx, fy, 26, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = on ? '#ffe9a8' : '#5a4620';
    ctx.beginPath(); ctx.arc(fx, fy, 4.5, 0, Math.PI * 2); ctx.fill();
  }

  // --- spotlight cone on Milo ---
  const [nx, ny] = px(0.5, 0.4);
  ctx.save();
  const cone = ctx.createLinearGradient(0, stageTop, 0, stageBot);
  cone.addColorStop(0, 'rgba(255,240,190,0.20)'); cone.addColorStop(1, 'rgba(255,240,190,0.02)');
  ctx.fillStyle = cone;
  ctx.beginPath();
  ctx.moveTo(nx - W * 0.015, stageTop);
  ctx.lineTo(nx + W * 0.015, stageTop);
  ctx.lineTo(nx + W * 0.13, ny + H * 0.1);
  ctx.lineTo(nx - W * 0.13, ny + H * 0.1);
  ctx.closePath(); ctx.fill();
  const spot = ctx.createRadialGradient(nx, ny, 8, nx, ny, H * 0.42);
  spot.addColorStop(0, 'rgba(255,244,200,0.34)'); spot.addColorStop(1, 'rgba(255,244,200,0)');
  ctx.fillStyle = spot; ctx.fillRect(0, 0, W, H);
  ctx.restore();

  drawMilo(s, nx, ny, t);

  // props
  for (const t2 of D.TRICKS) {
    if (s.done[t2.id]) { drawResult(s, t2, t); continue; }
    drawProp(s, t2, mouse, t);
  }

  drawWand(s, mouse);

  // --- audience silhouettes in front ---
  ctx.fillStyle = '#0a0512';
  const audN = 26;
  for (let i = 0; i < audN; i++) {
    const ax = (i / audN) * W + ((i * 37) % 11);
    const ay = H * 0.9 + ((i * 53) % 26);
    const ar = Math.max(10, H * 0.028) * (0.8 + ((i * 29) % 5) * 0.1);
    ctx.beginPath(); ctx.arc(ax, ay, ar, Math.PI, 0); ctx.fill();
    ctx.fillRect(ax - ar * 1.5, ay, ar * 3, H * 0.12);
    // occasional raised glowstick
    if (i % 7 === 2) {
      ctx.strokeStyle = '#0a0512'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(ax + ar, ay - ar * 2.4); ctx.lineTo(ax + ar + 6, ay - ar * 3.6); ctx.stroke();
      const gc = ['#7fd4ff', '#ff6a8a', '#ffd76a'][i % 3];
      ctx.fillStyle = gc;
      ctx.beginPath(); ctx.arc(ax + ar + 6, ay - ar * 3.8, 3.5, 0, Math.PI * 2); ctx.fill();
    }
  }
}

/* ---------------- Milo ---------------- */

function drawMilo(s, x, y, t) {
  const bob = Math.sin(t * 2.2) * 3.5;
  const bowK = s.stage === 'bow' ? Math.min(1, Math.max(0, (s.t - (draw._bowT || s.t)) * 2.5)) : 0;
  ctx.save(); ctx.translate(x, y + bob);
  // drop shadow
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath(); ctx.ellipse(0, 62, 30, 8, 0, 0, Math.PI * 2); ctx.fill();
  // cape — flowing behind
  const capeWave = Math.sin(t * 2.6) * 5;
  ctx.fillStyle = '#4a1260';
  ctx.beginPath();
  ctx.moveTo(-14, -22);
  ctx.quadraticCurveTo(-46 - capeWave, 20, -30 - capeWave * 1.4, 64);
  ctx.quadraticCurveTo(-8, 74, 0, 70);
  ctx.quadraticCurveTo(8, 74, 30 - capeWave, 64);
  ctx.quadraticCurveTo(46 - capeWave, 20, 14, -22);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(255,215,0,0.5)';
  ctx.beginPath(); ctx.moveTo(-14, -22); ctx.quadraticCurveTo(-46 - capeWave, 20, -30 - capeWave * 1.4, 64);
  ctx.quadraticCurveTo(-16, 62, -10, 40); ctx.quadraticCurveTo(-24, 10, -14, -22); ctx.fill();
  // body — tailcoat
  ctx.fillStyle = '#181828';
  ctx.beginPath();
  ctx.moveTo(-16, -20); ctx.lineTo(16, -20);
  ctx.lineTo(22, 40); ctx.lineTo(10, 58); ctx.lineTo(-10, 58); ctx.lineTo(-22, 40);
  ctx.closePath(); ctx.fill();
  // shirt front + bow tie
  ctx.fillStyle = '#f0e6d0'; ctx.fillRect(-7, -20, 14, 30);
  ctx.fillStyle = '#c00';
  ctx.beginPath(); ctx.moveTo(0, -12); ctx.lineTo(-8, -17); ctx.lineTo(-8, -7); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(0, -12); ctx.lineTo(8, -17); ctx.lineTo(8, -7); ctx.closePath(); ctx.fill();
  // arms
  ctx.strokeStyle = '#181828'; ctx.lineWidth = 9; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-14, -14); ctx.quadraticCurveTo(-24, 4, -16, 26); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(14, -14); ctx.quadraticCurveTo(22, 0, 16, 22); ctx.stroke();
  // hands
  ctx.fillStyle = '#f0d4b0';
  ctx.beginPath(); ctx.arc(-16, 27, 5, 0, Math.PI * 2); ctx.arc(16, 23, 5, 0, Math.PI * 2); ctx.fill();
  // head
  ctx.fillStyle = '#f0d4b0';
  ctx.beginPath(); ctx.arc(0, -36, 15, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(0,0,0,0.12)';
  ctx.beginPath(); ctx.arc(3, -32, 12, 0, Math.PI * 2); ctx.fill();
  // hair tuft
  ctx.fillStyle = '#3a2a1a';
  ctx.beginPath(); ctx.arc(-4, -46, 7, Math.PI, 0); ctx.fill();
  // face
  ctx.fillStyle = '#222';
  const lookX = 2;
  ctx.beginPath(); ctx.arc(-5 + lookX * 0.3, -36, 2.2, 0, Math.PI * 2); ctx.arc(5 + lookX * 0.3, -36, 2.2, 0, Math.PI * 2); ctx.fill();
  // smile / bow smile
  ctx.strokeStyle = '#7a4a2a'; ctx.lineWidth = 1.6;
  ctx.beginPath();
  if (bowK > 0) ctx.arc(0, -28, 6, Math.PI * 1.15, Math.PI * 1.85);
  else ctx.arc(0, -29, 7, Math.PI * 0.15, Math.PI * 0.85);
  ctx.stroke();
  // blush
  ctx.fillStyle = 'rgba(255,120,120,0.3)';
  ctx.beginPath(); ctx.arc(-9, -31, 3, 0, Math.PI * 2); ctx.arc(9, -31, 3, 0, Math.PI * 2); ctx.fill();
  // top hat — tilted with flourish
  const hatTilt = Math.sin(t * 1.8) * 0.06 + bowK * 0.4;
  ctx.save(); ctx.translate(0, -48); ctx.rotate(hatTilt);
  ctx.fillRect(-20, -8, 40, 7);                    // brim
  const hg2 = ctx.createLinearGradient(-13, 0, 13, 0);
  hg2.addColorStop(0, '#0c0c18'); hg2.addColorStop(0.5, '#2a2a4a'); hg2.addColorStop(1, '#0c0c18');
  ctx.fillStyle = hg2;
  ctx.fillRect(-13, -38, 26, 31);                  // crown
  ctx.fillStyle = '#c9a227';
  ctx.fillRect(-13, -16, 26, 6);                   // band
  ctx.fillStyle = '#14141f';
  ctx.beginPath(); ctx.moveTo(-13, -16); ctx.lineTo(0, -22); ctx.lineTo(13, -16); ctx.lineTo(13, -10); ctx.lineTo(-13, -10); ctx.closePath(); ctx.fill();
  // star emblem
  ctx.fillStyle = '#ffd76a';
  ctx.font = 'bold 11px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('★', 0, -5);
  ctx.restore();
  // bow confetti burst
  if (bowK > 0 && bowK < 1) {
    for (let i = 0; i < 10; i++) {
      const a = i * 0.63 + t * 3, d = bowK * 90;
      ctx.globalAlpha = 1 - bowK;
      ctx.fillStyle = ['#ffd76a', '#7fd4ff', '#ff8ab0', '#9dff8a'][Math.floor(t * 8 + i) % 4];
      ctx.fillRect(Math.cos(a) * d - 2, -50 + Math.sin(a) * d * 0.6 - 2, 4, 4);
    }
    ctx.globalAlpha = 1;
  }
  ctx.restore();
}

/* ---------------- props & results ---------------- */

function drawProp(s, t2, mouse, t) {
  const p = D.POSITIONS[t2.id];
  const [x, y] = px(p.x, p.y);
  const size = Math.min(canvas.width, canvas.height) * 0.085;
  const hov = s.selected === t2.id || (mouse && mouse.fx !== undefined &&
    Math.hypot(mouse.fx - p.x, (mouse.fy - p.y) * 1.6) < 0.12);

  ctx.save(); ctx.translate(x, y);
  // pedestal shadow + glow
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath(); ctx.ellipse(0, size * 1.15, size * 0.8, size * 0.2, 0, 0, Math.PI * 2); ctx.fill();
  if (hov) {
    const hg = ctx.createRadialGradient(0, 0, 4, 0, 0, size * 1.8);
    hg.addColorStop(0, 'rgba(255,215,63,0.35)'); hg.addColorStop(1, 'rgba(255,215,63,0)');
    ctx.fillStyle = hg; ctx.beginPath(); ctx.arc(0, 0, size * 1.8, 0, Math.PI * 2); ctx.fill();
    ctx.shadowColor = '#ffd23f'; ctx.shadowBlur = 22;
  }
  // pedestal plate
  ctx.fillStyle = '#2a2038';
  ctx.beginPath(); ctx.ellipse(0, size * 1.05, size * 0.85, size * 0.22, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(255,215,100,0.4)'; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.ellipse(0, size * 1.05, size * 0.85, size * 0.22, 0, 0, Math.PI * 2); ctx.stroke();

  const bob = Math.sin(t * 2 + p.x * 9) * 2;
  ctx.translate(0, bob * 0.4);
  switch (t2.id) {
    case 'hat': {
      ctx.rotate(-0.08);
      const hg3 = ctx.createLinearGradient(-size * 0.55, 0, size * 0.55, 0);
      hg3.addColorStop(0, '#0c0c18'); hg3.addColorStop(0.5, '#2a2a4a'); hg3.addColorStop(1, '#0c0c18');
      ctx.fillStyle = hg3;
      ctx.fillRect(-size * 0.55, -size * 0.85, size * 1.1, size * 0.8);   // crown
      ctx.fillStyle = '#10101c';
      ctx.fillRect(-size * 0.85, -size * 0.08, size * 1.7, size * 0.2);   // brim
      ctx.fillStyle = '#c9a227';
      ctx.fillRect(-size * 0.55, -size * 0.28, size * 1.1, size * 0.16);  // band
      ctx.fillStyle = 'rgba(255,255,255,0.15)';
      ctx.fillRect(-size * 0.4, -size * 0.8, size * 0.14, size * 0.7);   // sheen
      ctx.fillStyle = '#ffd76a';
      ctx.font = `bold ${size * 0.3}px serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('★', 0, -size * 0.2);
      break;
    }
    case 'card': {
      // fanned cards, one face-up '?'
      for (let i = -1; i <= 1; i++) {
        ctx.save(); ctx.rotate(i * 0.22 + -0.15);
        ctx.fillStyle = i === 0 ? '#f5f2e8' : '#ddd8c8';
        ctx.fillRect(-size * 0.34, -size * 0.62 + Math.abs(i) * 4, size * 0.68, size * 0.95);
        ctx.strokeStyle = 'rgba(0,0,0,0.3)'; ctx.lineWidth = 1;
        ctx.strokeRect(-size * 0.34, -size * 0.62 + Math.abs(i) * 4, size * 0.68, size * 0.95);
        if (i === 0) {
          ctx.fillStyle = '#b02030';
          ctx.font = `bold ${size * 0.5}px Georgia,serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
          ctx.fillText('?', 0, -size * 0.12);
          ctx.font = `${size * 0.18}px Georgia,serif`;
          ctx.fillText('♠', 0, -size * 0.42);
        }
        ctx.restore();
      }
      break;
    }
    case 'candle': {
      // taper candle in brass holder, animated flame
      ctx.fillStyle = '#6a5020';
      ctx.beginPath(); ctx.ellipse(0, size * 0.85, size * 0.5, size * 0.18, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#8a6a2a';
      ctx.fillRect(-size * 0.28, size * 0.7, size * 0.56, size * 0.2);
      // wax body
      const wg = ctx.createLinearGradient(-size * 0.15, 0, size * 0.15, 0);
      wg.addColorStop(0, '#e8d8b0'); wg.addColorStop(0.5, '#f8eed8'); wg.addColorStop(1, '#c8b088');
      ctx.fillStyle = wg;
      ctx.fillRect(-size * 0.15, -size * 0.5, size * 0.3, size * 1.25);
      // melted top
      ctx.fillStyle = '#fdf6e0';
      ctx.beginPath(); ctx.ellipse(0, -size * 0.5, size * 0.15, size * 0.07, 0, 0, Math.PI * 2); ctx.fill();
      // wick
      ctx.strokeStyle = '#2a2018'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(0, -size * 0.55); ctx.lineTo(0, -size * 0.68); ctx.stroke();
      // flame — layered teardrop
      const fl = 1 + Math.sin(t * 11 + p.x * 20) * 0.15;
      const fg4 = ctx.createRadialGradient(0, -size * 0.85, 1, 0, -size * 0.82, size * 0.3 * fl);
      fg4.addColorStop(0, 'rgba(255,255,200,0.95)'); fg4.addColorStop(0.4, 'rgba(255,160,60,0.8)'); fg4.addColorStop(1, 'rgba(255,80,20,0)');
      ctx.fillStyle = fg4;
      ctx.beginPath();
      ctx.moveTo(0, -size * (0.62 + 0.5 * fl));
      ctx.quadraticCurveTo(size * 0.16 * fl, -size * 0.75, size * 0.09 * fl, -size * 0.62);
      ctx.quadraticCurveTo(0, -size * 0.58, -size * 0.09 * fl, -size * 0.62);
      ctx.quadraticCurveTo(-size * 0.16 * fl, -size * 0.75, 0, -size * (0.62 + 0.5 * fl));
      ctx.fill();
      // halo
      const halo = ctx.createRadialGradient(0, -size * 0.8, 2, 0, -size * 0.8, size * 0.9);
      halo.addColorStop(0, 'rgba(255,200,100,0.3)'); halo.addColorStop(1, 'rgba(255,200,100,0)');
      ctx.fillStyle = halo; ctx.beginPath(); ctx.arc(0, -size * 0.8, size * 0.9, 0, Math.PI * 2); ctx.fill();
      break;
    }
    case 'vase': {
      // porcelain vase with painted band
      const vg = ctx.createLinearGradient(-size * 0.4, 0, size * 0.4, 0);
      vg.addColorStop(0, '#1e4a8a'); vg.addColorStop(0.45, '#5a9ae0'); vg.addColorStop(0.6, '#3a7bd5'); vg.addColorStop(1, '#16386a');
      ctx.fillStyle = vg;
      ctx.beginPath();
      ctx.moveTo(-size * 0.18, size * 0.95);
      ctx.bezierCurveTo(-size * 0.55, size * 0.55, -size * 0.5, -size * 0.15, -size * 0.22, -size * 0.45);
      ctx.lineTo(size * 0.22, -size * 0.45);
      ctx.bezierCurveTo(size * 0.5, -size * 0.15, size * 0.55, size * 0.55, size * 0.18, size * 0.95);
      ctx.closePath(); ctx.fill();
      // rim
      ctx.fillStyle = '#dfe8f2';
      ctx.beginPath(); ctx.ellipse(0, -size * 0.45, size * 0.24, size * 0.08, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#3a5a8a';
      ctx.beginPath(); ctx.ellipse(0, -size * 0.46, size * 0.18, size * 0.05, 0, 0, Math.PI * 2); ctx.fill();
      // painted band
      ctx.fillStyle = '#ffd76a';
      ctx.fillRect(-size * 0.4, -size * 0.1, size * 0.8, size * 0.1);
      ctx.fillStyle = '#c05070';
      ctx.fillRect(-size * 0.4, size * 0.05, size * 0.8, size * 0.06);
      // highlight
      ctx.fillStyle = 'rgba(255,255,255,0.3)';
      ctx.beginPath(); ctx.ellipse(-size * 0.22, size * 0.1, size * 0.07, size * 0.4, -0.2, 0, Math.PI * 2); ctx.fill();
      break;
    }
    case 'rope': {
      // coiled rope with loose end
      ctx.strokeStyle = '#b8894a'; ctx.lineWidth = size * 0.13; ctx.lineCap = 'round';
      for (let i = 0; i < 3; i++) {
        ctx.beginPath(); ctx.ellipse(0, size * 0.35, size * (0.55 - i * 0.13), size * (0.2 - i * 0.04), 0, 0, Math.PI * 2); ctx.stroke();
      }
      ctx.strokeStyle = '#8a6432';
      ctx.beginPath();
      ctx.moveTo(size * 0.4, size * 0.2);
      ctx.bezierCurveTo(size * 0.9, -size * 0.4, size * 0.6, -size * 0.9, size * 1.1, -size * 0.4);
      ctx.stroke();
      break;
    }
    case 'cup': {
      // brass cup with ball peeking
      const cg5 = ctx.createLinearGradient(-size * 0.5, 0, size * 0.5, 0);
      cg5.addColorStop(0, '#7a6420'); cg5.addColorStop(0.4, '#d8b84a'); cg5.addColorStop(1, '#6a5420');
      ctx.fillStyle = cg5;
      ctx.beginPath();
      ctx.moveTo(-size * 0.5, -size * 0.3);
      ctx.lineTo(size * 0.5, -size * 0.3);
      ctx.lineTo(size * 0.36, size * 0.7);
      ctx.lineTo(-size * 0.36, size * 0.7);
      ctx.closePath(); ctx.fill();
      // rim
      ctx.fillStyle = '#e8d090';
      ctx.beginPath(); ctx.ellipse(0, -size * 0.3, size * 0.5, size * 0.14, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#4a3a10';
      ctx.beginPath(); ctx.ellipse(0, -size * 0.28, size * 0.42, size * 0.1, 0, 0, Math.PI * 2); ctx.fill();
      // ball half-hidden inside
      ctx.fillStyle = '#ffd23f';
      ctx.beginPath(); ctx.arc(0, -size * 0.22, size * 0.22, 0, Math.PI); ctx.fill();
      ctx.fillStyle = '#c89000';
      ctx.beginPath(); ctx.arc(size * 0.08, -size * 0.3, size * 0.06, 0, Math.PI * 2); ctx.fill();
      break;
    }
  }
  ctx.restore();

  // label
  ctx.fillStyle = hov ? '#ffd23f' : 'rgba(255,255,255,0.6)';
  ctx.font = `${Math.max(11, canvas.height * 0.016)}px Georgia,serif`; ctx.textAlign = 'center';
  ctx.shadowColor = hov ? '#ffd23f' : 'transparent'; ctx.shadowBlur = hov ? 8 : 0;
  ctx.fillText(t2.label, x, y + size * 1.5);
  ctx.shadowBlur = 0;
}

function drawResult(s, t2, t) {
  const p = D.POSITIONS[t2.id];
  const [x, y] = px(p.x, p.y);
  const size = Math.min(canvas.width, canvas.height) * 0.085;
  ctx.save(); ctx.translate(x, y);
  switch (t2.id) {
    case 'hat': { // white rabbit pops out
      const hop = Math.abs(Math.sin(t * 6)) * size * 0.3;
      ctx.translate(0, -hop);
      ctx.fillStyle = '#f2ede0';
      ctx.beginPath(); ctx.ellipse(0, size * 0.35, size * 0.5, size * 0.38, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(0, -size * 0.35, size * 0.3, size * 0.34, 0, 0, Math.PI * 2); ctx.fill();
      // ears
      for (const sgn of [-1, 1]) {
        ctx.save(); ctx.rotate(sgn * 0.25);
        ctx.beginPath(); ctx.ellipse(sgn * size * 0.14, -size * 0.85, size * 0.09, size * 0.4, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#f0b8c8';
        ctx.beginPath(); ctx.ellipse(sgn * size * 0.14, -size * 0.82, size * 0.045, size * 0.28, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#f2ede0';
        ctx.restore();
      }
      ctx.fillStyle = '#222';
      ctx.beginPath(); ctx.arc(-size * 0.12, -size * 0.38, size * 0.05, 0, Math.PI * 2); ctx.arc(size * 0.12, -size * 0.38, size * 0.05, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#e88';
      ctx.beginPath(); ctx.arc(0, -size * 0.28, size * 0.04, 0, Math.PI * 2); ctx.fill();
      break;
    }
    case 'card': { // ace of spades revealed
      ctx.save(); ctx.rotate(0.12);
      ctx.fillStyle = '#fdfaf0';
      ctx.fillRect(-size * 0.62, -size * 0.9, size * 1.24, size * 1.75);
      ctx.strokeStyle = '#999'; ctx.lineWidth = 1; ctx.strokeRect(-size * 0.62, -size * 0.9, size * 1.24, size * 1.75);
      ctx.fillStyle = '#1a1a2e';
      ctx.font = `bold ${size * 1.1}px Georgia,serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('A', 0, size * 0.1);
      ctx.font = `${size * 0.55}px Georgia,serif`;
      ctx.fillText('♠', 0, -size * 0.45);
      ctx.restore();
      break;
    }
    case 'candle': { // flash burst
      const fl = 1 + Math.sin(t * 9) * 0.15;
      const fg6 = ctx.createRadialGradient(0, 0, 2, 0, 0, size * 1.6 * fl);
      fg6.addColorStop(0, 'rgba(255,255,230,0.95)'); fg6.addColorStop(0.4, 'rgba(255,200,80,0.7)'); fg6.addColorStop(1, 'rgba(255,120,30,0)');
      ctx.fillStyle = fg6; ctx.beginPath(); ctx.arc(0, 0, size * 1.6 * fl, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#fff6cc';
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2 + t * 0.8;
        const r1 = size * 0.4, r2 = size * (0.9 + 0.3 * Math.sin(t * 7 + i));
        ctx.beginPath();
        ctx.moveTo(Math.cos(a - 0.12) * r1, Math.sin(a - 0.12) * r1);
        ctx.lineTo(Math.cos(a) * r2, Math.sin(a) * r2);
        ctx.lineTo(Math.cos(a + 0.12) * r1, Math.sin(a + 0.12) * r1);
        ctx.closePath(); ctx.fill();
      }
      break;
    }
    case 'vase': { // doves burst upward
      for (let i = 0; i < 3; i++) {
        const ph = (t * 1.4 + i * 0.33) % 1;
        const dx = (i - 1) * size * 0.55 + Math.sin(t * 2 + i * 2) * 8;
        const dy = -size * (0.3 + ph * 1.4);
        const al = ph < 0.8 ? 1 : (1 - ph) * 5;
        ctx.globalAlpha = al;
        // body
        ctx.fillStyle = '#f4f2ea';
        ctx.beginPath(); ctx.ellipse(dx, dy, size * 0.3, size * 0.17, -0.35, 0, Math.PI * 2); ctx.fill();
        // wing
        const flap = Math.sin(t * 14 + i * 2) * 0.5;
        ctx.save(); ctx.translate(dx - size * 0.05, dy - size * 0.05); ctx.rotate(-0.5 - flap * 0.4);
        ctx.beginPath(); ctx.ellipse(-size * 0.12, 0, size * 0.2, size * 0.07, 0, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
        // head + beak
        ctx.beginPath(); ctx.arc(dx + size * 0.26, dy - size * 0.1, size * 0.11, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#e8a030';
        ctx.beginPath(); ctx.moveTo(dx + size * 0.35, dy - size * 0.1); ctx.lineTo(dx + size * 0.48, dy - size * 0.06); ctx.lineTo(dx + size * 0.35, dy - size * 0.02); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#222';
        ctx.beginPath(); ctx.arc(dx + size * 0.3, dy - size * 0.13, size * 0.03, 0, Math.PI * 2); ctx.fill();
      }
      break;
    }
    case 'rope': { // three linked rings
      ctx.strokeStyle = '#c9a06a'; ctx.lineWidth = size * 0.13; ctx.lineCap = 'round';
      for (let i = 0; i < 3; i++) {
        const ox = (i - 1) * size * 0.55, oy = Math.sin(t * 3 + i) * 6 - i * 4;
        ctx.beginPath(); ctx.arc(ox, oy, size * 0.24, 0.4, Math.PI * 1.7); ctx.stroke();
        ctx.strokeStyle = i === 1 ? '#8a6432' : '#c9a06a';
      }
      break;
    }
    case 'cup': { // ball levitates above cup
      const lev = 1 + Math.sin(t * 2.4) * 0.06;
      ctx.fillStyle = '#ffd23f';
      ctx.beginPath(); ctx.arc(0, -size * 0.9 * lev, size * 0.3, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#c89000';
      ctx.beginPath(); ctx.arc(size * 0.1, -size * 0.98 * lev, size * 0.08, 0, Math.PI * 2); ctx.fill();
      // sparkle trail
      ctx.fillStyle = 'rgba(255,230,120,0.7)';
      for (let i = 0; i < 4; i++) {
        ctx.globalAlpha = 0.5 * (1 - i / 4);
        ctx.beginPath(); ctx.arc(0, -size * (0.4 + i * 0.15), size * 0.08 * (1 - i / 5), 0, Math.PI * 2); ctx.fill();
      }
      ctx.globalAlpha = 1;
      break;
    }
  }
  ctx.restore();
  ctx.fillStyle = 'rgba(255,255,255,0.65)'; ctx.font = 'italic 13px Georgia,serif'; ctx.textAlign = 'center';
  ctx.shadowColor = 'rgba(0,0,0,0.8)'; ctx.shadowBlur = 4;
  ctx.fillText(t2.resultLabel, x, y + size * 1.5);
  ctx.shadowBlur = 0;
}

/* ---------------- wand ---------------- */

function drawWand(s, mouse) {
  if (!mouse || mouse.x === undefined) return;
  const [x, y] = px(D.WAND.x, D.WAND.y);
  const [nx, ny] = px(0.5, 0.42);
  // arm from Milo toward wand
  ctx.strokeStyle = '#f0d4b0'; ctx.lineWidth = 8; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(nx + 14, ny + 18); ctx.lineTo(x, y); ctx.stroke();
  ctx.strokeStyle = '#181828'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(nx + 14, ny + 18); ctx.lineTo(x, y); ctx.stroke();
  ctx.save(); ctx.translate(x, y);
  const ang = Math.atan2(mouse.y - y, mouse.x - x);
  ctx.rotate(ang);
  // wand shaft
  const wg = ctx.createLinearGradient(0, -3, 0, 3);
  wg.addColorStop(0, '#8a5a2a'); wg.addColorStop(0.5, '#5a3a18'); wg.addColorStop(1, '#2a1a0c');
  ctx.fillStyle = wg; ctx.fillRect(-14, -3, 74, 6);
  // grip wrap
  ctx.fillStyle = '#1a1a2e'; ctx.fillRect(-14, -3.5, 14, 7);
  // gold ferrule + star tip
  ctx.fillStyle = '#c9a227'; ctx.fillRect(58, -4, 6, 8);
  ctx.fillStyle = '#ffd76a';
  ctx.beginPath();
  ctx.moveTo(64, -9); ctx.lineTo(69, 0); ctx.lineTo(64, 9); ctx.lineTo(74, 0);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.beginPath(); ctx.arc(69, 0, 2, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  // sparkle at tip when wave animating
  if (s.anim && s.anim.phase === 'wave') {
    const tx = x + Math.cos(ang) * 74, ty = y + Math.sin(ang) * 74;
    const hg = ctx.createRadialGradient(tx, ty, 0, tx, ty, 20);
    hg.addColorStop(0, 'rgba(255,240,160,0.9)'); hg.addColorStop(1, 'rgba(255,240,160,0)');
    ctx.fillStyle = hg; ctx.beginPath(); ctx.arc(tx, ty, 20, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,235,140,0.95)';
    for (let i = 0; i < 6; i++) {
      const a = s.t * 6 + i * 1.05;
      const rr = 8 + (i % 3) * 5;
      ctx.beginPath(); ctx.arc(tx + Math.cos(a) * rr, ty + Math.sin(a) * rr * 0.7, 2.2, 0, Math.PI * 2); ctx.fill();
    }
    // motion trail along wand arc
    ctx.strokeStyle = 'rgba(255,230,140,0.35)'; ctx.lineWidth = 3; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(x, y, 74, ang - 0.5, ang + 0.15);
    ctx.stroke();
  }
}

/* ---------------- HUD & title ---------------- */

function drawHUD(s) {
  const W = canvas.width, H = canvas.height;
  // applause meter — marquee bulb bar
  const bx = W * 0.3, bw = W * 0.4, by = H * 0.014, bh = 24;
  ctx.fillStyle = 'rgba(0,0,0,0.55)';
  ctx.beginPath();
  if (ctx.roundRect) ctx.roundRect(bx - 4, by - 4, bw + 8, bh + 8, 12); else ctx.rect(bx - 4, by - 4, bw + 8, bh + 8);
  ctx.fill();
  const frac = s.applause / s.maxApplause;
  const segs = 24;
  for (let i = 0; i < segs; i++) {
    const lit = i / segs < frac;
    const px2 = bx + (i + 0.5) * bw / segs;
    ctx.fillStyle = lit ? (Math.floor(s.t * 6 + i) % 5 === 0 ? '#fff2c0' : '#ffd76a') : '#2a2418';
    ctx.beginPath(); ctx.arc(px2, by + bh / 2, bh * 0.36, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = '#fff'; ctx.font = `bold ${Math.max(11, H * 0.02)}px Georgia,serif`; ctx.textAlign = 'center';
  ctx.shadowColor = 'rgba(0,0,0,0.9)'; ctx.shadowBlur = 4;
  ctx.fillText(`APPLAUSE  ${s.applause} / ${s.maxApplause}`, W * 0.5, by + bh + 18);
  ctx.shadowBlur = 0;

  // trick counter — top right card
  ctx.fillStyle = 'rgba(0,0,0,0.5)'; ctx.fillRect(W * 0.86, H * 0.014, W * 0.12, 26);
  ctx.strokeStyle = 'rgba(255,215,100,0.4)'; ctx.strokeRect(W * 0.86 + 0.5, H * 0.014 + 0.5, W * 0.12 - 1, 25);
  ctx.fillStyle = '#ffd76a'; ctx.font = `bold ${Math.max(12, H * 0.022)}px Georgia,serif`; ctx.textAlign = 'center';
  ctx.fillText(`${s.current}/${D.TRICKS.length}`, W * 0.92, H * 0.014 + 18);
  ctx.fillStyle = 'rgba(201,184,232,0.8)'; ctx.font = `${Math.max(9, H * 0.014)}px Georgia,serif`;
  ctx.fillText('TRICKS', W * 0.92, H * 0.014 + 38);

  // progress pips
  for (let i = 0; i < D.TRICKS.length; i++) {
    const px3 = W * 0.5 + (i - (D.TRICKS.length - 1) / 2) * 26;
    ctx.fillStyle = s.done[D.TRICKS[i].id] ? '#ffd76a' : 'rgba(255,255,255,0.2)';
    ctx.beginPath(); ctx.arc(px3, H * 0.95, 6, 0, Math.PI * 2); ctx.fill();
    if (s.done[D.TRICKS[i].id]) {
      ctx.fillStyle = '#7a5a10'; ctx.font = 'bold 9px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('✓', px3, H * 0.95 + 0.5);
    }
  }

  // message banner
  if (s.messageT > 0) {
    ctx.globalAlpha = Math.min(1, s.messageT);
    ctx.fillStyle = 'rgba(0,0,0,0.45)';
    const mw = Math.min(W * 0.7, ctx.measureText(s.message).width + 60);
    ctx.fillRect(W / 2 - mw / 2, H * 0.44 - 22, mw, 40);
    ctx.strokeStyle = 'rgba(255,215,100,0.4)'; ctx.strokeRect(W / 2 - mw / 2 + 0.5, H * 0.44 - 21.5, mw - 1, 39);
    ctx.fillStyle = '#ffe9a8'; ctx.font = `bold ${Math.max(15, H * 0.028)}px Georgia,serif`; ctx.textAlign = 'center';
    ctx.shadowColor = 'rgba(0,0,0,0.8)'; ctx.shadowBlur = 6;
    ctx.fillText(s.message, W / 2, H * 0.44 + 7);
    ctx.shadowBlur = 0;
    ctx.globalAlpha = 1;
  }

  // finale prompt
  if (s.stage === 'finale' && !s.anim) {
    const pu = 0.6 + 0.4 * Math.sin(s.t * 4);
    ctx.globalAlpha = pu;
    ctx.fillStyle = '#ffd23f'; ctx.font = `bold ${Math.max(17, H * 0.032)}px Georgia,serif`; ctx.textAlign = 'center';
    ctx.shadowColor = '#ffd23f'; ctx.shadowBlur = 14;
    ctx.fillText('Click anywhere to take a bow!', W * 0.5, H * 0.6);
    ctx.shadowBlur = 0;
    ctx.globalAlpha = 1;
  }
  if (s.stage === 'bow') {
    ctx.fillStyle = 'rgba(10,4,16,0.45)'; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#fff'; ctx.font = `bold ${Math.max(24, H * 0.05)}px Georgia,serif`; ctx.textAlign = 'center';
    ctx.shadowColor = '#ffd76a'; ctx.shadowBlur = 20;
    ctx.fillText('★ THE END ★', W * 0.5, H * 0.42);
    ctx.shadowBlur = 0;
    ctx.font = `${Math.max(14, H * 0.024)}px Georgia,serif`; ctx.fillStyle = '#ffe9a8';
    ctx.fillText(`Final applause: ${s.applause} — a legendary show!`, W * 0.5, H * 0.48);
    const pu = 0.6 + 0.4 * Math.sin(s.t * 4);
    ctx.globalAlpha = pu;
    ctx.fillStyle = '#c9b8e8'; ctx.font = `${Math.max(13, H * 0.02)}px Georgia,serif`;
    ctx.fillText('Click to play again', W * 0.5, H * 0.54);
    ctx.globalAlpha = 1;
  }
}

function drawTitle(s) {
  const W = canvas.width, H = canvas.height;
  // closed curtains
  for (const side of [0, 1]) {
    const x0 = side === 0 ? 0 : W * 0.5;
    const cw = W * 0.5;
    const cg = ctx.createLinearGradient(x0, 0, x0 + cw, 0);
    cg.addColorStop(0, '#4a0812'); cg.addColorStop(0.5, '#a01828'); cg.addColorStop(1, '#4a0812');
    ctx.fillStyle = cg; ctx.fillRect(x0, 0, cw, H);
    for (let i = 0; i < 8; i++) {
      const fx0 = x0 + (cw / 8) * i;
      const fg = ctx.createLinearGradient(fx0, 0, fx0 + cw / 8, 0);
      fg.addColorStop(0, 'rgba(0,0,0,0.4)'); fg.addColorStop(0.5, 'rgba(255,255,255,0.07)'); fg.addColorStop(1, 'rgba(0,0,0,0.4)');
      ctx.fillStyle = fg; ctx.fillRect(fx0, 0, cw / 8, H);
    }
  }
  // valance
  ctx.fillStyle = '#5c0d1a'; ctx.fillRect(0, 0, W, H * 0.1);
  ctx.fillStyle = '#ffd23f';
  for (let x = 0; x < W; x += 44) {
    ctx.beginPath(); ctx.arc(x + 22, H * 0.1, 13, 0, Math.PI); ctx.fill();
  }
  for (let i = 0; i < 16; i++) {
    const bx = (i + 0.5) * W / 16, by = H * 0.075;
    ctx.fillStyle = Math.floor(s.t * 4 + i) % 3 ? '#ffd76a' : '#6a5020';
    ctx.beginPath(); ctx.arc(bx, by, 4, 0, Math.PI * 2); ctx.fill();
  }
  // spotlight on title
  const tg = ctx.createRadialGradient(W / 2, H * 0.38, 10, W / 2, H * 0.38, H * 0.4);
  tg.addColorStop(0, 'rgba(255,240,190,0.22)'); tg.addColorStop(1, 'rgba(255,240,190,0)');
  ctx.fillStyle = tg; ctx.fillRect(0, 0, W, H);
  // marquee sign
  ctx.fillStyle = '#1a1028';
  ctx.fillRect(W * 0.14, H * 0.24, W * 0.72, H * 0.34);
  ctx.strokeStyle = '#c9a227'; ctx.lineWidth = 4; ctx.strokeRect(W * 0.14 + 6, H * 0.24 + 6, W * 0.72 - 12, H * 0.34 - 12);
  ctx.strokeStyle = 'rgba(255,215,100,0.4)'; ctx.lineWidth = 1.5;
  ctx.strokeRect(W * 0.14 + 14, H * 0.24 + 14, W * 0.72 - 28, H * 0.34 - 28);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffd23f';
  ctx.font = `bold ${Math.min(W * 0.055, H * 0.09)}px Georgia,serif`;
  ctx.shadowColor = '#ffb040'; ctx.shadowBlur = 24;
  ctx.fillText('VELVET CURTAIN TRICKS', W / 2, H * 0.33);
  ctx.shadowBlur = 0;
  ctx.fillStyle = '#e8c8f0';
  ctx.font = `${Math.max(14, H * 0.026)}px Georgia,serif`;
  ctx.fillText('Six tricks to win the crowd', W / 2, H * 0.42);
  ctx.fillStyle = '#8aa8c8';
  ctx.font = `${Math.max(12, H * 0.02)}px Georgia,serif`;
  ctx.fillText('Click a prop on stage to make Milo perform its trick', W / 2, H * 0.52);
  ctx.fillText('Complete all 6 tricks, then take a bow', W / 2, H * 0.56);
  const pu = 0.6 + 0.4 * Math.sin(s.t * 3.5);
  ctx.globalAlpha = pu;
  ctx.fillStyle = '#7dff9a';
  ctx.font = `bold ${Math.max(14, H * 0.024)}px Georgia,serif`;
  ctx.fillText('Click or press Enter to begin the show', W / 2, H * 0.66);
  ctx.globalAlpha = 1;
}

window.NM_RENDER = { draw, resize };
})();
