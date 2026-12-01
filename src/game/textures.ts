import Phaser from 'phaser';
import { DISTRICTS, DistrictMeta, GAME_HEIGHT, GAME_WIDTH } from './levelData';
import { BatColor, DragonBreed, GargoyleColor, GuardColor, KnightOutfit } from './types';

function makeCanvas(scene: Phaser.Scene, key: string, w: number, h: number) {
  if (scene.textures.exists(key)) {
    scene.textures.remove(key);
  }
  const tex = scene.textures.createCanvas(key, w, h);
  if (!tex) throw new Error(`Failed to create canvas texture: ${key}`);
  return { ctx: tex.getContext(), refresh: () => tex.refresh() };
}

function drawFacetedGem(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  cLight: string,
  cMid: string,
  cDark: string,
  glowColor: string
) {
  // Soft outer glow
  const glow = ctx.createRadialGradient(cx, cy, r * 0.2, cx, cy, r * 1.7);
  glow.addColorStop(0, glowColor);
  glow.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(cx, cy, r * 1.7, 0, Math.PI * 2);
  ctx.fill();

  // Octagonal outer silhouette
  const pts: [number, number][] = [];
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 - Math.PI / 8;
    pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
  }
  const g = ctx.createLinearGradient(cx - r, cy - r, cx + r, cy + r);
  g.addColorStop(0, cLight);
  g.addColorStop(0.5, cMid);
  g.addColorStop(1, cDark);
  ctx.fillStyle = g;
  ctx.beginPath();
  pts.forEach(([x, y], idx) => (idx === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
  ctx.closePath();
  ctx.fill();

  // Inner facet triangles for jewel refraction
  const inner = r * 0.52;
  for (let i = 0; i < 8; i++) {
    const p1 = pts[i];
    const p2 = pts[(i + 1) % 8];
    const a1 = (i / 8) * Math.PI * 2 - Math.PI / 8;
    const a2 = ((i + 1) / 8) * Math.PI * 2 - Math.PI / 8;
    const ip1: [number, number] = [cx + Math.cos(a1) * inner, cy + Math.sin(a1) * inner];
    const ip2: [number, number] = [cx + Math.cos(a2) * inner, cy + Math.sin(a2) * inner];

    ctx.fillStyle = i < 3 ? 'rgba(255,255,255,0.28)' : i < 6 ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.22)';
    ctx.beginPath();
    ctx.moveTo(p1[0], p1[1]);
    ctx.lineTo(p2[0], p2[1]);
    ctx.lineTo(ip2[0], ip2[1]);
    ctx.lineTo(ip1[0], ip1[1]);
    ctx.closePath();
    ctx.fill();
  }

  // Table top reflection
  ctx.fillStyle = 'rgba(255,255,255,0.22)';
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 - Math.PI / 8;
    const x = cx + Math.cos(a) * inner;
    const y = cy + Math.sin(a) * inner;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fill();

  // Crisp specular sparkle
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(cx - r * 0.32, cy - r * 0.34, Math.max(1.5, r * 0.16), 0, Math.PI * 2);
  ctx.fill();
}

export function buildJewelTextures(scene: Phaser.Scene): void {
  // 1. Soft additive glow sprite & diamond sparkle
  {
    const { ctx, refresh } = makeCanvas(scene, 'glow_soft', 64, 64);
    const g = ctx.createRadialGradient(32, 32, 2, 32, 32, 32);
    g.addColorStop(0, 'rgba(255, 244, 196, 0.95)');
    g.addColorStop(0.35, 'rgba(255, 198, 84, 0.45)');
    g.addColorStop(1, 'rgba(255, 160, 40, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 64, 64);
    refresh();
  }
  {
    const { ctx, refresh } = makeCanvas(scene, 'spark_diamond', 24, 24);
    const g = ctx.createRadialGradient(12, 12, 1, 12, 12, 12);
    g.addColorStop(0, '#ffffff');
    g.addColorStop(0.4, 'rgba(255,230,140,0.8)');
    g.addColorStop(1, 'rgba(255,200,80,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(12, 12, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(12, 2);
    ctx.lineTo(14.5, 9.5);
    ctx.lineTo(22, 12);
    ctx.lineTo(14.5, 14.5);
    ctx.lineTo(12, 22);
    ctx.lineTo(9.5, 14.5);
    ctx.lineTo(2, 12);
    ctx.lineTo(9.5, 9.5);
    ctx.closePath();
    ctx.fill();
    refresh();
  }

  // 2. Sky & Crescent Moon
  {
    const { ctx, refresh } = makeCanvas(scene, 'sky', GAME_WIDTH, GAME_HEIGHT);
    const g = ctx.createLinearGradient(0, 0, 0, GAME_HEIGHT);
    g.addColorStop(0, '#070316');
    g.addColorStop(0.35, '#1c0c3d');
    g.addColorStop(0.68, '#581c4c');
    g.addColorStop(0.9, '#a64446');
    g.addColorStop(1, '#e58f55');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

    // Subtle nebula glow band
    const neb = ctx.createRadialGradient(480, 160, 20, 480, 160, 420);
    neb.addColorStop(0, 'rgba(180, 90, 220, 0.22)');
    neb.addColorStop(0.6, 'rgba(255, 140, 90, 0.08)');
    neb.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = neb;
    ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

    // Twinkling stars
    for (let i = 0; i < 190; i++) {
      const sx = Math.random() * GAME_WIDTH;
      const sy = Math.random() * GAME_HEIGHT * 0.58;
      const sr = 0.6 + Math.random() * 1.5;
      const alpha = 0.35 + Math.random() * 0.65;
      ctx.fillStyle = i % 7 === 0 ? `rgba(255, 225, 140, ${alpha})` : `rgba(235, 245, 255, ${alpha})`;
      ctx.beginPath();
      ctx.arc(sx, sy, sr, 0, Math.PI * 2);
      ctx.fill();
    }

    // Radiant golden crescent moon
    const mx = 760;
    const my = 96;
    const moonGlow = ctx.createRadialGradient(mx, my, 12, mx, my, 130);
    moonGlow.addColorStop(0, 'rgba(255, 232, 165, 0.65)');
    moonGlow.addColorStop(0.45, 'rgba(255, 190, 90, 0.2)');
    moonGlow.addColorStop(1, 'rgba(255, 160, 60, 0)');
    ctx.fillStyle = moonGlow;
    ctx.beginPath();
    ctx.arc(mx, my, 130, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#fff3c4';
    ctx.beginPath();
    ctx.arc(mx, my, 38, 0, Math.PI * 2);
    ctx.fill();
    // Cut crescent shadow
    ctx.fillStyle = '#140830';
    ctx.beginPath();
    ctx.arc(mx + 14, my - 8, 32, 0, Math.PI * 2);
    ctx.fill();
    refresh();
  }

  // 3. Drifting luminous clouds
  {
    const { ctx, refresh } = makeCanvas(scene, 'clouds', 512, 220);
    for (let i = 0; i < 6; i++) {
      const cx = 40 + i * 86;
      const cy = 70 + (i % 2) * 35;
      const cg = ctx.createRadialGradient(cx, cy, 8, cx, cy, 78);
      cg.addColorStop(0, 'rgba(255, 196, 150, 0.2)');
      cg.addColorStop(0.5, 'rgba(130, 60, 145, 0.14)');
      cg.addColorStop(1, 'rgba(40, 15, 70, 0)');
      ctx.fillStyle = cg;
      ctx.beginPath();
      ctx.ellipse(cx, cy, 82, 28, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    refresh();
  }

  // 4. Far Persian Palace Skyline (Domes & Minarets with Golden Windows)
  {
    const { ctx, refresh } = makeCanvas(scene, 'palace_far', 512, 380);
    const pg = ctx.createLinearGradient(0, 60, 0, 380);
    pg.addColorStop(0, '#2a124d');
    pg.addColorStop(1, '#120726');
    ctx.fillStyle = pg;

    // Distant silhouette wall
    ctx.fillRect(0, 230, 512, 150);

    // Onion domes & minarets
    const domes = [
      { x: 90, y: 230, r: 58 },
      { x: 256, y: 210, r: 78 },
      { x: 420, y: 235, r: 52 },
    ];
    domes.forEach((d) => {
      ctx.fillStyle = pg;
      ctx.beginPath();
      ctx.moveTo(d.x - d.r, d.y);
      ctx.quadraticCurveTo(d.x - d.r * 1.05, d.y - d.r * 0.75, d.x, d.y - d.r * 1.35);
      ctx.quadraticCurveTo(d.x + d.r * 1.05, d.y - d.r * 0.75, d.x + d.r, d.y);
      ctx.closePath();
      ctx.fill();

      // Golden finial spire
      ctx.fillStyle = '#fbbf24';
      ctx.fillRect(d.x - 1.5, d.y - d.r * 1.35 - 18, 3, 18);
      ctx.beginPath();
      ctx.arc(d.x, d.y - d.r * 1.35 - 20, 3.5, 0, Math.PI * 2);
      ctx.fill();

      // Warm lit arched palace windows
      for (let wx = -1; wx <= 1; wx++) {
        const winX = d.x + wx * 22;
        const winY = d.y + 22;
        ctx.fillStyle = 'rgba(255, 200, 90, 0.75)';
        ctx.beginPath();
        ctx.arc(winX, winY, 4.5, Math.PI, 0);
        ctx.lineTo(winX + 4.5, winY + 11);
        ctx.lineTo(winX - 4.5, winY + 11);
        ctx.closePath();
        ctx.fill();
      }
    });

    // Slender minarets
    [26, 175, 338, 486].forEach((mx) => {
      ctx.fillStyle = '#1b0b36';
      ctx.fillRect(mx - 8, 125, 16, 110);
      ctx.fillStyle = '#391c63';
      ctx.fillRect(mx - 12, 122, 24, 6);
      ctx.beginPath();
      ctx.arc(mx, 114, 9, Math.PI, 0);
      ctx.fill();
      ctx.fillStyle = '#fbbf24';
      ctx.fillRect(mx - 1, 96, 2, 10);
    });
    refresh();
  }

  // 5. Mid Persian Arches & Glowing Hanging Lanterns
  {
    const { ctx, refresh } = makeCanvas(scene, 'palace_mid', 512, 320);
    const mg = ctx.createLinearGradient(0, 40, 0, 320);
    mg.addColorStop(0, '#1f0d3a');
    mg.addColorStop(1, '#0b051b');
    ctx.fillStyle = mg;

    // Carved palace colonnade with pointed arches
    for (let x = 0; x < 512; x += 128) {
      ctx.fillStyle = '#15082b';
      ctx.fillRect(x, 120, 22, 200);
      ctx.fillRect(x + 106, 120, 22, 200);
      ctx.beginPath();
      ctx.moveTo(x, 120);
      ctx.lineTo(x + 128, 120);
      ctx.lineTo(x + 128, 175);
      ctx.quadraticCurveTo(x + 90, 145, x + 64, 130);
      ctx.quadraticCurveTo(x + 38, 145, x, 175);
      ctx.closePath();
      ctx.fill();

      // Golden arch trim
      ctx.strokeStyle = 'rgba(245, 185, 66, 0.35)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x + 18, 180);
      ctx.quadraticCurveTo(x + 42, 148, x + 64, 134);
      ctx.quadraticCurveTo(x + 86, 148, x + 110, 180);
      ctx.stroke();

      // Hanging glowing jewel lantern
      const lx = x + 64;
      const ly = 166;
      ctx.strokeStyle = 'rgba(255, 210, 100, 0.55)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(lx, 134);
      ctx.lineTo(lx, ly - 8);
      ctx.stroke();

      const lg = ctx.createRadialGradient(lx, ly, 2, lx, ly, 36);
      lg.addColorStop(0, 'rgba(255, 230, 130, 0.85)');
      lg.addColorStop(0.4, 'rgba(255, 165, 50, 0.32)');
      lg.addColorStop(1, 'rgba(255, 120, 20, 0)');
      ctx.fillStyle = lg;
      ctx.beginPath();
      ctx.arc(lx, ly, 36, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#fde68a';
      ctx.beginPath();
      ctx.moveTo(lx, ly - 9);
      ctx.lineTo(lx + 6, ly);
      ctx.lineTo(lx, ly + 10);
      ctx.lineTo(lx - 6, ly);
      ctx.closePath();
      ctx.fill();
    }
    refresh();
  }

  // 6. Foreground Mystic Mist
  {
    const { ctx, refresh } = makeCanvas(scene, 'palace_fog', 512, 180);
    const fg = ctx.createLinearGradient(0, 20, 0, 180);
    fg.addColorStop(0, 'rgba(88, 38, 122, 0)');
    fg.addColorStop(0.5, 'rgba(72, 28, 102, 0.25)');
    fg.addColorStop(1, 'rgba(25, 12, 46, 0.55)');
    ctx.fillStyle = fg;
    ctx.beginPath();
    ctx.moveTo(0, 180);
    for (let x = 0; x <= 512; x += 8) {
      ctx.lineTo(x, 76 - Math.sin((x / 512) * Math.PI * 4) * 24);
    }
    ctx.lineTo(512, 180);
    ctx.closePath();
    ctx.fill();
    refresh();
  }

  // 7. Gilded Persian Sandstone & Marble Ground + Sapphire-Gold Platform
  {
    const { ctx, refresh } = makeCanvas(scene, 'ground', 256, 80);
    const g = ctx.createLinearGradient(0, 0, 0, 80);
    g.addColorStop(0, '#6d472b');
    g.addColorStop(0.18, '#462b1a');
    g.addColorStop(0.55, '#29170e');
    g.addColorStop(1, '#100806');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 256, 80);

    const topG = ctx.createLinearGradient(0, 0, 0, 11);
    topG.addColorStop(0, '#fde68a');
    topG.addColorStop(0.5, '#d97706');
    topG.addColorStop(1, '#78350f');
    ctx.fillStyle = topG;
    ctx.fillRect(0, 0, 256, 9);

    for (let bx = 0; bx < 256; bx += 32) {
      ctx.strokeStyle = 'rgba(255, 225, 160, 0.16)';
      ctx.lineWidth = 1;
      ctx.strokeRect(bx + 1, 12, 30, 22);
      ctx.strokeRect(bx - 15, 36, 30, 22);
      ctx.fillStyle = bx % 64 === 0 ? '#38bdf8' : '#fde68a';
      ctx.beginPath();
      ctx.arc(bx + 16, 4.5, 2, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
    ctx.fillRect(0, 0, 256, 1.5);
    refresh();
  }
  {
    const { ctx: pctx, refresh: prefresh } = makeCanvas(scene, 'platform', 128, 32);
    const sh = pctx.createLinearGradient(0, 22, 0, 32);
    sh.addColorStop(0, 'rgba(0,0,0,0.45)');
    sh.addColorStop(1, 'rgba(0,0,0,0)');
    pctx.fillStyle = sh;
    pctx.fillRect(0, 22, 128, 10);

    const pg = pctx.createLinearGradient(0, 0, 0, 26);
    pg.addColorStop(0, '#fbbf24');
    pg.addColorStop(0.25, '#0369a1');
    pg.addColorStop(1, '#0f172a');
    pctx.fillStyle = pg;
    pctx.fillRect(0, 0, 128, 26);

    pctx.fillStyle = 'rgba(255, 250, 220, 0.72)';
    pctx.fillRect(0, 0, 128, 2);
    pctx.strokeStyle = 'rgba(251, 191, 36, 0.45)';
    pctx.strokeRect(1, 7, 126, 17);

    [24, 64, 104].forEach((gx) => {
      drawFacetedGem(pctx, gx, 15, 4.5, '#e0f2fe', '#38bdf8', '#0369a1', 'rgba(56,189,248,0.35)');
    });
    prefresh();
  }

  // 8. Obsidian & Ruby Spikes
  {
    const { ctx, refresh } = makeCanvas(scene, 'spikes', 64, 24);
    for (let i = 0; i < 64; i += 10) {
      const sg = ctx.createLinearGradient(i, 2, i + 10, 22);
      sg.addColorStop(0, '#f8fafc');
      sg.addColorStop(0.45, '#94a3b8');
      sg.addColorStop(1, '#1e293b');
      ctx.fillStyle = sg;
      ctx.beginPath();
      ctx.moveTo(i, 24);
      ctx.lineTo(i + 5, 2);
      ctx.lineTo(i + 10, 24);
      ctx.closePath();
      ctx.fill();

      // Ruby glint tip
      ctx.fillStyle = '#ff3b5c';
      ctx.beginPath();
      ctx.moveTo(i + 3.5, 9);
      ctx.lineTo(i + 5, 2);
      ctx.lineTo(i + 6.5, 9);
      ctx.closePath();
      ctx.fill();
    }
    ctx.fillStyle = '#334155';
    ctx.fillRect(0, 18, 64, 6);
    refresh();
  }

  // 9. Royal Emerald Checkpoint Flag
  {
    const { ctx, refresh } = makeCanvas(scene, 'flag', 52, 96);
    const pole = ctx.createLinearGradient(18, 0, 24, 0);
    pole.addColorStop(0, '#fde68a');
    pole.addColorStop(0.5, '#f59e0b');
    pole.addColorStop(1, '#78350f');
    ctx.fillStyle = pole;
    ctx.fillRect(19, 10, 5, 86);

    const banner = ctx.createLinearGradient(24, 14, 50, 48);
    banner.addColorStop(0, '#34d399');
    banner.addColorStop(0.6, '#059669');
    banner.addColorStop(1, '#064e3b');
    ctx.fillStyle = banner;
    ctx.beginPath();
    ctx.moveTo(24, 14);
    ctx.lineTo(50, 26);
    ctx.lineTo(24, 44);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    drawFacetedGem(ctx, 21.5, 9, 6, '#a7f3d0', '#10b981', '#065f46', 'rgba(52,211,153,0.65)');
    refresh();
  }

  // 10. Gilded Persian Cage
  {
    const { ctx, refresh } = makeCanvas(scene, 'cage', 150, 168);
    // Warm aura
    const cg = ctx.createRadialGradient(75, 90, 10, 75, 90, 72);
    cg.addColorStop(0, 'rgba(251, 191, 36, 0.24)');
    cg.addColorStop(1, 'rgba(251, 191, 36, 0)');
    ctx.fillStyle = cg;
    ctx.fillRect(0, 0, 150, 168);

    // Ornate gold bars
    for (let x = 22; x <= 128; x += 21) {
      const bg = ctx.createLinearGradient(x - 2, 0, x + 2, 0);
      bg.addColorStop(0, '#fde68a');
      bg.addColorStop(0.5, '#d97706');
      bg.addColorStop(1, '#78350f');
      ctx.fillStyle = bg;
      ctx.fillRect(x - 2.5, 34, 5, 118);
    }

    // Pointed Persian dome crown
    const dg = ctx.createLinearGradient(15, 6, 135, 38);
    dg.addColorStop(0, '#fef08a');
    dg.addColorStop(0.5, '#f59e0b');
    dg.addColorStop(1, '#92400e');
    ctx.fillStyle = dg;
    ctx.beginPath();
    ctx.moveTo(12, 36);
    ctx.quadraticCurveTo(32, 16, 75, 4);
    ctx.quadraticCurveTo(118, 16, 138, 36);
    ctx.closePath();
    ctx.fill();
    ctx.fillRect(14, 148, 122, 12);

    drawFacetedGem(ctx, 75, 92, 9, '#fecdd3', '#f43f5e', '#881337', 'rgba(244,63,94,0.6)');
    refresh();
  }

  // 11. Enchanted Arrow
  {
    const { ctx, refresh } = makeCanvas(scene, 'arrow', 38, 12);
    const g = ctx.createLinearGradient(0, 0, 38, 0);
    g.addColorStop(0, '#92400e');
    g.addColorStop(0.65, '#fbbf24');
    g.addColorStop(1, '#ffffff');
    ctx.fillStyle = g;
    ctx.fillRect(3, 5, 24, 2.5);
    ctx.fillStyle = '#bae6fd';
    ctx.beginPath();
    ctx.moveTo(25, 1);
    ctx.lineTo(37, 6);
    ctx.lineTo(25, 11);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#fb7185';
    ctx.beginPath();
    ctx.moveTo(0, 1);
    ctx.lineTo(8, 6);
    ctx.lineTo(0, 11);
    ctx.closePath();
    ctx.fill();
    refresh();
  }

  // 12. Jewel Coin (Faceted Gold-Topaz Medallion)
  {
    const { ctx, refresh } = makeCanvas(scene, 'coin', 28, 28);
    drawFacetedGem(ctx, 14, 14, 10, '#fffbeb', '#fbbf24', '#b45309', 'rgba(255, 200, 60, 0.55)');
    ctx.strokeStyle = '#fef08a';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(14, 14, 6.5, 0, Math.PI * 2);
    ctx.stroke();
    refresh();
  }

  // 13. Faceted Keys
  (['bronze', 'silver', 'gold'] as const).forEach((t) => {
    const { ctx, refresh } = makeCanvas(scene, `key_${t}`, 32, 32);
    const palette = {
      bronze: { l: '#fed7aa', m: '#ea580c', d: '#7c2d12', glow: 'rgba(234,88,12,0.55)' },
      silver: { l: '#f8fafc', m: '#94a3b8', d: '#334155', glow: 'rgba(148,163,184,0.55)' },
      gold: { l: '#fef9c3', m: '#facc15', d: '#a16207', glow: 'rgba(250,204,21,0.65)' },
    }[t];

    drawFacetedGem(ctx, 16, 10, 7, palette.l, palette.m, palette.d, palette.glow);

    const shaft = ctx.createLinearGradient(13, 15, 19, 28);
    shaft.addColorStop(0, palette.l);
    shaft.addColorStop(0.5, palette.m);
    shaft.addColorStop(1, palette.d);
    ctx.fillStyle = shaft;
    ctx.fillRect(14, 15, 4, 13);
    ctx.fillRect(18, 21, 5, 2.5);
    ctx.fillRect(18, 25.5, 4, 2.5);
    refresh();
  });

  // 14. Jewel Treasure Chests (+ Magic & Armory Chests)
  (['simple', 'bronze', 'silver', 'gold', 'magic', 'armory'] as const).forEach((t) => {
    const { ctx, refresh } = makeCanvas(scene, `chest_${t}`, 58, 48);
    const cfg = {
      simple: { b1: '#b45309', b2: '#78350f', trim: '#fbbf24', gem: null },
      bronze: { b1: '#ea580c', b2: '#7c2d12', trim: '#fed7aa', gem: ['#fed7aa', '#f97316', '#7c2d12', 'rgba(249,115,22,0.5)'] },
      silver: { b1: '#cbd5e1', b2: '#475569', trim: '#f8fafc', gem: ['#e0f2fe', '#38bdf8', '#0369a1', 'rgba(56,189,248,0.55)'] },
      gold: { b1: '#fde047', b2: '#b45309', trim: '#fffbeb', gem: ['#fecdd3', '#f43f5e', '#9f1239', 'rgba(250,204,21,0.65)'] },
      magic: { b1: '#7e22ce', b2: '#3b0764', trim: '#f0abfc', gem: ['#fae8ff', '#d946ef', '#701a75', 'rgba(217,70,239,0.72)'] },
      armory: { b1: '#0f766e', b2: '#134e4a', trim: '#fde047', gem: ['#d1fae5', '#10b981', '#065f46', 'rgba(16,185,129,0.7)'] },
    }[t];

    // Drop shadow
    ctx.fillStyle = 'rgba(0,0,0,0.45)';
    ctx.beginPath();
    ctx.ellipse(29, 44, 22, 4, 0, 0, Math.PI * 2);
    ctx.fill();

    // Base body
    const bg = ctx.createLinearGradient(10, 18, 48, 42);
    bg.addColorStop(0, cfg.b1);
    bg.addColorStop(1, cfg.b2);
    ctx.fillStyle = bg;
    ctx.fillRect(9, 20, 40, 22);

    // Dome lid
    ctx.beginPath();
    ctx.moveTo(9, 20);
    ctx.quadraticCurveTo(29, 4, 49, 20);
    ctx.closePath();
    ctx.fill();

    // Trim straps
    ctx.fillStyle = cfg.trim;
    ctx.fillRect(14, 15, 4, 27);
    ctx.fillRect(40, 15, 4, 27);
    ctx.fillRect(9, 20, 40, 3);

    // Specular rim
    ctx.fillStyle = 'rgba(255,255,255,0.45)';
    ctx.fillRect(12, 19, 34, 1.5);

    if (cfg.gem) {
      drawFacetedGem(ctx, 29, 24, 5.5, cfg.gem[0], cfg.gem[1], cfg.gem[2], cfg.gem[3]);
    }
    refresh();
  });

  // 15. Jewel Relics / Powerups
  drawItemTexture(scene, 'item_health', 'health');
  drawItemTexture(scene, 'item_sword', 'sword');
  drawItemTexture(scene, 'item_shield', 'shield');
  drawItemTexture(scene, 'item_armor', 'armor');

  // 16. Angel Guardian
  drawAngelTexture(scene);

  // 17. Knight Animations across 4 Outfits (drawn, sheathed, unarmed + 3-frame climb)
  const bladeStates = [
    { state: 'drawn' as const, sub: '' },
    { state: 'sheathed' as const, sub: 'sheathed_' },
    { state: 'unarmed' as const, sub: 'unarmed_' },
  ];
  (['royal', 'crimson', 'emerald', 'sultan'] as const).forEach((outfit) => {
    const outPrefix = outfit === 'royal' ? 'k_' : `k_${outfit}_`;
    bladeStates.forEach(({ state, sub }) => {
      const prefix = `${outPrefix}${sub}`;
      drawKnightFrame(scene, `${prefix}stand`, 0, 'stand', state, outfit);
      drawKnightFrame(scene, `${prefix}jump`, 0, 'jump', state, outfit);
      drawKnightFrame(scene, `${prefix}hang`, 0, 'hang', state, outfit);
      drawKnightFrame(scene, `${prefix}crouch`, 0, 'crouch', state, outfit);
      drawKnightFrame(scene, `${prefix}climb0`, 0, 'climb', state, outfit);
      drawKnightFrame(scene, `${prefix}climb1`, 1, 'climb', state, outfit);
      drawKnightFrame(scene, `${prefix}climb2`, 2, 'climb', state, outfit);
      for (let i = 0; i < 4; i++) drawKnightFrame(scene, `${prefix}idle${i}`, i, 'idle', state, outfit);
      for (let i = 0; i < 8; i++) drawKnightFrame(scene, `${prefix}run${i}`, i, 'run', state, outfit);
    });
    for (let i = 0; i < 5; i++) drawKnightFrame(scene, `${outPrefix}atk${i}`, i, 'attack', 'drawn', outfit);
  });

  // 18. Multi-Color Dragon Breeds + Boss Sultan Dragon + Colored Fireballs
  (['crimson', 'emerald', 'sapphire', 'gold'] as const).forEach((breed) => {
    for (let f = 0; f < 6; f++) drawDragonFrame(scene, `dragon_${breed}_${f}`, f, false, breed);
  });
  for (let f = 0; f < 6; f++) drawDragonFrame(scene, `boss_fly${f}`, f, true, 'crimson');

  drawFireballTexture(scene, 'fireball', '#fde047', '#f97316', 'rgba(220, 38, 38, 0)');
  drawFireballTexture(scene, 'fireball_emerald', '#d9f99d', '#10b981', 'rgba(6, 95, 70, 0)');
  drawFireballTexture(scene, 'fireball_gold', '#ffffff', '#facc15', 'rgba(180, 83, 9, 0)');

  // 19. New Enemy Archetypes (Palace Guards + Block Stance, Shadow Bats, Stone Gargoyles)
  (['turquoise', 'crimson', 'obsidian'] as const).forEach((col) => {
    for (let f = 0; f < 4; f++) drawGuardFrame(scene, `guard_${col}_${f}`, f, col, false);
    drawGuardFrame(scene, `guard_${col}_block`, 0, col, true);
  });
  (['amethyst', 'violet', 'obsidian'] as const).forEach((col) => {
    for (let f = 0; f < 4; f++) drawBatFrame(scene, `bat_${col}_${f}`, f, col);
  });
  (['sandstone', 'jade', 'obsidian'] as const).forEach((col) => {
    drawGargoyleFrame(scene, `gargoyle_${col}_0`, false, col);
    drawGargoyleFrame(scene, `gargoyle_${col}_1`, true, col);
  });

  // 20. 12 Distinct Architectural District Backdrops & Landmark Props
  DISTRICTS.forEach((d) => drawDistrictBackdrop(scene, d));
  drawLandmarkTextures(scene);
  drawCampaignTextures(scene);

  // 21. Princess (calm + happy cheering)
  drawPrincessTexture(scene, 'princess', false);
  drawPrincessTexture(scene, 'princess_happy', true);
}

function drawItemTexture(
  scene: Phaser.Scene,
  key: string,
  type: 'health' | 'sword' | 'shield' | 'armor'
) {
  const { ctx, refresh } = makeCanvas(scene, key, 40, 40);
  const cx = 20;
  const cy = 20;

  if (type === 'health') {
    const g = ctx.createRadialGradient(cx, cy, 2, cx, cy, 19);
    g.addColorStop(0, 'rgba(255, 70, 110, 0.65)');
    g.addColorStop(1, 'rgba(255, 70, 110, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(cx, cy, 19, 0, Math.PI * 2);
    ctx.fill();

    const hg = ctx.createLinearGradient(cx - 10, cy - 10, cx + 10, cy + 12);
    hg.addColorStop(0, '#fda4af');
    hg.addColorStop(0.45, '#f43f5e');
    hg.addColorStop(1, '#881337');
    ctx.fillStyle = hg;
    ctx.beginPath();
    ctx.moveTo(cx, cy + 11);
    ctx.bezierCurveTo(cx - 17, cy - 1, cx - 10, cy - 14, cx, cy - 5);
    ctx.bezierCurveTo(cx + 10, cy - 14, cx + 17, cy - 1, cx, cy + 11);
    ctx.fill();

    ctx.fillStyle = 'rgba(255,255,255,0.65)';
    ctx.beginPath();
    ctx.arc(cx - 4.5, cy - 4.5, 2.6, 0, Math.PI * 2);
    ctx.fill();
  } else if (type === 'sword') {
    const g = ctx.createRadialGradient(cx, cy, 2, cx, cy, 19);
    g.addColorStop(0, 'rgba(56, 189, 248, 0.6)');
    g.addColorStop(1, 'rgba(56, 189, 248, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(cx, cy, 19, 0, Math.PI * 2);
    ctx.fill();

    const bg = ctx.createLinearGradient(cx - 3, cy - 15, cx + 3, cy + 12);
    bg.addColorStop(0, '#ffffff');
    bg.addColorStop(0.5, '#7dd3fc');
    bg.addColorStop(1, '#0284c7');
    ctx.fillStyle = bg;
    ctx.fillRect(cx - 2.5, cy - 12, 5, 19);
    ctx.beginPath();
    ctx.moveTo(cx - 2.5, cy - 12);
    ctx.lineTo(cx, cy - 17);
    ctx.lineTo(cx + 2.5, cy - 12);
    ctx.fill();

    ctx.fillStyle = '#fbbf24';
    ctx.fillRect(cx - 8, cy + 6, 16, 3.5);
    ctx.fillStyle = '#78350f';
    ctx.fillRect(cx - 2, cy + 9.5, 4, 6);
  } else if (type === 'shield') {
    drawFacetedGem(ctx, cx, cy, 13, '#fef9c3', '#facc15', '#b45309', 'rgba(250,204,21,0.65)');
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cx, cy - 7);
    ctx.lineTo(cx, cy + 7);
    ctx.moveTo(cx - 6, cy);
    ctx.lineTo(cx + 6, cy);
    ctx.stroke();
  } else {
    drawFacetedGem(ctx, cx, cy, 13, '#f0fdf4', '#34d399', '#065f46', 'rgba(52,211,153,0.6)');
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(cx, cy - 7);
    ctx.lineTo(cx + 6, cy);
    ctx.lineTo(cx, cy + 7);
    ctx.lineTo(cx - 6, cy);
    ctx.closePath();
    ctx.fill();
  }
  refresh();
}

function drawAngelTexture(scene: Phaser.Scene) {
  const { ctx, refresh } = makeCanvas(scene, 'angel', 96, 124);
  const g = ctx.createRadialGradient(48, 62, 8, 48, 62, 54);
  g.addColorStop(0, 'rgba(255, 252, 214, 0.95)');
  g.addColorStop(0.45, 'rgba(255, 224, 130, 0.4)');
  g.addColorStop(1, 'rgba(255, 200, 100, 0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(48, 62, 54, 0, Math.PI * 2);
  ctx.fill();

  // Left & Right layered wings
  const wg = ctx.createLinearGradient(8, 30, 48, 86);
  wg.addColorStop(0, '#ffffff');
  wg.addColorStop(1, '#fde68a');
  ctx.fillStyle = wg;

  ctx.beginPath();
  ctx.moveTo(42, 50);
  ctx.bezierCurveTo(4, 16, 0, 58, 18, 82);
  ctx.bezierCurveTo(28, 72, 34, 62, 44, 58);
  ctx.closePath();
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(54, 50);
  ctx.bezierCurveTo(92, 16, 96, 58, 78, 82);
  ctx.bezierCurveTo(68, 72, 62, 62, 52, 58);
  ctx.closePath();
  ctx.fill();

  // Golden silk robe
  const rg = ctx.createLinearGradient(0, 60, 0, 114);
  rg.addColorStop(0, '#fffbeb');
  rg.addColorStop(1, '#fbbf24');
  ctx.fillStyle = rg;
  ctx.beginPath();
  ctx.moveTo(41, 60);
  ctx.lineTo(31, 114);
  ctx.lineTo(65, 114);
  ctx.lineTo(55, 60);
  ctx.closePath();
  ctx.fill();

  // Head
  ctx.fillStyle = '#ffedd5';
  ctx.beginPath();
  ctx.arc(48, 48, 12.5, 0, Math.PI * 2);
  ctx.fill();

  // Eyes & serene smile
  ctx.fillStyle = '#78350f';
  ctx.beginPath();
  ctx.arc(44, 47, 1.5, 0, Math.PI * 2);
  ctx.arc(52, 47, 1.5, 0, Math.PI * 2);
  ctx.fill();

  // Halo
  ctx.strokeStyle = '#fde047';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(48, 29, 14, 3.5, 0, 0, Math.PI * 2);
  ctx.stroke();
  refresh();
}

function drawTaperedSegment(
  ctx: CanvasRenderingContext2D,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  r1: number,
  r2: number,
  fill: string,
  outline?: string
) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy) || 1;
  const nx = -dy / len;
  const ny = dx / len;
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.moveTo(x1 + nx * r1, y1 + ny * r1);
  ctx.lineTo(x2 + nx * r2, y2 + ny * r2);
  ctx.arc(x2, y2, r2, Math.atan2(ny, nx), Math.atan2(-ny, -nx), false);
  ctx.lineTo(x1 - nx * r1, y1 - ny * r1);
  ctx.arc(x1, y1, r1, Math.atan2(-ny, -nx), Math.atan2(ny, nx), false);
  ctx.closePath();
  ctx.fill();
  if (outline) {
    ctx.strokeStyle = outline;
    ctx.lineWidth = 0.85;
    ctx.stroke();
  }
}

function drawArticulatedHand(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  angle: number,
  palmColor: string,
  fingerColor: string,
  grip: 'open' | 'fist' | 'ledge'
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  // Wrist cuff
  ctx.fillStyle = '#d97706';
  ctx.fillRect(-3.2, -2, 6.4, 2.6);
  // Palm
  ctx.fillStyle = palmColor;
  ctx.beginPath();
  ctx.roundRect(-3, 0, 6, 4.8, 1.8);
  ctx.fill();

  if (grip === 'open') {
    // Thumb + 4 distinct fingers
    ctx.fillStyle = fingerColor;
    ctx.beginPath();
    ctx.roundRect(-4.6, 1.5, 2.1, 3.6, 1);
    ctx.fill();
    for (let i = 0; i < 4; i++) {
      const fx = -2.7 + i * 1.6;
      const fh = i === 1 || i === 2 ? 4.4 : 3.6;
      ctx.beginPath();
      ctx.roundRect(fx, 4.2, 1.25, fh, 0.6);
      ctx.fill();
    }
  } else if (grip === 'ledge') {
    // 4 curled fingers hooking over stone edge + thumb brace
    ctx.fillStyle = fingerColor;
    for (let i = 0; i < 4; i++) {
      const fx = -2.8 + i * 1.65;
      ctx.beginPath();
      ctx.roundRect(fx, -4.6, 1.3, 4.2, 0.6);
      ctx.fill();
    }
    ctx.beginPath();
    ctx.roundRect(-4.5, -1.5, 2.2, 3.4, 0.9);
    ctx.fill();
  } else {
    // Wrapped fist around weapon hilt (knuckles & finger ridges visible)
    ctx.fillStyle = fingerColor;
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.roundRect(-2.6 + i * 1.45, 2.4, 1.2, 3.2, 0.6);
      ctx.fill();
    }
    ctx.beginPath();
    ctx.roundRect(-4.1, 1.2, 2.1, 2.8, 0.8);
    ctx.fill();
  }
  ctx.restore();
}

function drawPersianBoot(
  ctx: CanvasRenderingContext2D,
  ankleX: number,
  ankleY: number,
  facingAngle: number,
  bootBase: string,
  bootHighlight: string,
  cuffColor: string
) {
  ctx.save();
  ctx.translate(ankleX, ankleY);
  ctx.rotate(facingAngle);
  // Boot flared top cuff
  ctx.fillStyle = cuffColor;
  ctx.beginPath();
  ctx.roundRect(-4.5, -2.5, 9, 3.4, 1.2);
  ctx.fill();
  // Leather boot shaft, heel, and curled Persian toe
  const bg = ctx.createLinearGradient(-4, 0, 9, 8);
  bg.addColorStop(0, bootHighlight);
  bg.addColorStop(1, bootBase);
  ctx.fillStyle = bg;
  ctx.beginPath();
  ctx.moveTo(-4.2, 0.5);
  ctx.lineTo(3.8, 0.5);
  ctx.quadraticCurveTo(6.8, 4.2, 9.6, 4.6); // upturned toe tip
  ctx.quadraticCurveTo(10.2, 7.6, 5.4, 7.8); // forefoot sole
  ctx.lineTo(0.8, 7.8); // arch
  ctx.lineTo(-1.0, 8.2); // distinct boot heel
  ctx.lineTo(-4.8, 8.2);
  ctx.closePath();
  ctx.fill();
  // Boot rim highlight
  ctx.strokeStyle = 'rgba(255,255,255,0.22)';
  ctx.lineWidth = 0.9;
  ctx.stroke();
  ctx.restore();
}

function drawArticulatedLeg(
  ctx: CanvasRenderingContext2D,
  hipX: number,
  hipY: number,
  kneeX: number,
  kneeY: number,
  ankleX: number,
  ankleY: number,
  bootAngle: number,
  thighColor: string,
  shinColor: string,
  kneeCapColor: string,
  bootDark: string,
  bootLight: string
) {
  // Thigh
  drawTaperedSegment(ctx, hipX, hipY, kneeX, kneeY, 4.3, 3.5, thighColor, '#0f172a');
  // Shin / Greave
  drawTaperedSegment(ctx, kneeX, kneeY, ankleX, ankleY, 3.3, 2.7, shinColor, '#0f172a');
  // Articulated Knee Joint & Poleyn Cap
  ctx.fillStyle = kneeCapColor;
  ctx.beginPath();
  ctx.arc(kneeX, kneeY, 3.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#cbd5e1';
  ctx.lineWidth = 0.8;
  ctx.stroke();
  // Persian Boot
  drawPersianBoot(ctx, ankleX, ankleY, bootAngle, bootDark, bootLight, '#b45309');
}

function drawKnightFrame(
  scene: Phaser.Scene,
  key: string,
  frame: number,
  mode: 'stand' | 'idle' | 'run' | 'jump' | 'attack' | 'hang' | 'crouch' | 'climb',
  bladeState: 'drawn' | 'sheathed' | 'unarmed' = 'drawn',
  outfit: KnightOutfit = 'royal'
) {
  const pal = {
    royal: {
      backThigh: '#1e293b',
      backShin: '#334155',
      backGreave: '#64748b',
      frontThigh: '#334155',
      frontShin: '#475569',
      frontGreave: '#94a3b8',
      bootDark: '#451a03',
      bootMain: '#78350f',
      bootLight: '#b45309',
      armDark: '#64748b',
      armLight: '#cbd5e1',
      shoulder: '#475569',
      armor0: '#f1f5f9',
      armor1: '#64748b',
      armor2: '#334155',
      belt: '#d97706',
      gem: '#38bdf8',
      helm0: '#f8fafc',
      helm1: '#94a3b8',
      helm2: '#475569',
      visor: '#38bdf8',
      plume0: '#fb7185',
      plume1: '#be123c',
      trim: '#fbbf24',
    },
    crimson: {
      backThigh: '#450a0a',
      backShin: '#7f1d1d',
      backGreave: '#b91c1c',
      frontThigh: '#7f1d1d',
      frontShin: '#991b1b',
      frontGreave: '#dc2626',
      bootDark: '#270909',
      bootMain: '#581c1c',
      bootLight: '#991b1b',
      armDark: '#991b1b',
      armLight: '#fca5a5',
      shoulder: '#7f1d1d',
      armor0: '#fca5a5',
      armor1: '#b91c1c',
      armor2: '#450a0a',
      belt: '#f59e0b',
      gem: '#fde047',
      helm0: '#fecaca',
      helm1: '#b91c1c',
      helm2: '#450a0a',
      visor: '#fbbf24',
      plume0: '#fef08a',
      plume1: '#f97316',
      trim: '#fde047',
    },
    emerald: {
      backThigh: '#064e3b',
      backShin: '#065f46',
      backGreave: '#10b981',
      frontThigh: '#065f46',
      frontShin: '#047857',
      frontGreave: '#34d399',
      bootDark: '#1c1917',
      bootMain: '#3f6212',
      bootLight: '#65a30d',
      armDark: '#047857',
      armLight: '#6ee7b7',
      shoulder: '#064e3b',
      armor0: '#a7f3d0',
      armor1: '#059669',
      armor2: '#064e3b',
      belt: '#fbbf24',
      gem: '#f43f5e',
      helm0: '#d1fae5',
      helm1: '#10b981',
      helm2: '#064e3b',
      visor: '#5eead4',
      plume0: '#5eead4',
      plume1: '#0f766e',
      trim: '#34d399',
    },
    sultan: {
      backThigh: '#451a03',
      backShin: '#78350f',
      backGreave: '#d97706',
      frontThigh: '#78350f',
      frontShin: '#b45309',
      frontGreave: '#fbbf24',
      bootDark: '#451a03',
      bootMain: '#92400e',
      bootLight: '#f59e0b',
      armDark: '#b45309',
      armLight: '#fde68a',
      shoulder: '#92400e',
      armor0: '#fef9c3',
      armor1: '#f59e0b',
      armor2: '#78350f',
      belt: '#7c3aed',
      gem: '#c084fc',
      helm0: '#fef9c3',
      helm1: '#f59e0b',
      helm2: '#92400e',
      visor: '#38bdf8',
      plume0: '#e879f9',
      plume1: '#7e22ce',
      trim: '#fef08a',
    },
  }[outfit];

  const { ctx, refresh } = makeCanvas(scene, key, 104, 114);
  const cx = 52;
  const cy =
    mode === 'crouch'
      ? 75
      : mode === 'hang'
        ? 69
        : mode === 'climb'
          ? frame === 0
            ? 58
            : frame === 1
              ? 48
              : 39
          : 58;

  let bob = 0;
  let torsoLean = 0;
  let runPhase = 0;

  if (mode === 'run') {
    runPhase = (frame / 8) * Math.PI * 2;
    bob = Math.abs(Math.sin(runPhase * 2)) * 2.5;
    torsoLean = 0.14;
  } else if (mode === 'idle') {
    bob = Math.sin((frame / 4) * Math.PI * 2) * 1.4;
  } else if (mode === 'jump') {
    torsoLean = 0.1;
  } else if (mode === 'attack') {
    const p = frame / 4;
    torsoLean = (p - 0.35) * 0.35;
  } else if (mode === 'crouch') {
    torsoLean = 0.28;
  } else if (mode === 'hang') {
    torsoLean = -0.06;
  } else if (mode === 'climb') {
    torsoLean = frame === 0 ? 0.22 : frame === 1 ? 0.32 : 0.14;
  }

  const y = cy - bob;
  // Idle boot-ground invariance: planted legs stay locked to `cy` so boots rest firmly on floor
  const legBaseY = mode === 'idle' || mode === 'stand' ? cy : y;

  // Ground shadow
  if (mode !== 'hang' && mode !== 'climb') {
    ctx.fillStyle = 'rgba(0,0,0,0.45)';
    ctx.beginPath();
    ctx.ellipse(cx, 109, mode === 'crouch' ? 23 : 20, 4.8, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Compute articulated hip -> knee -> ankle positions for back & front legs
  const hipY = legBaseY + 14;
  let bHipX = cx - 4;
  let bKneeX = cx - 5;
  let bKneeY = hipY + 14;
  let bAnkleX = cx - 6;
  let bAnkleY = legBaseY + 41; // sole lands at 107 when cy = 58
  let bBootAng = 0;

  let fHipX = cx + 4;
  let fKneeX = cx + 5;
  let fKneeY = hipY + 14;
  let fAnkleX = cx + 5;
  let fAnkleY = legBaseY + 41;
  let fBootAng = 0;

  if (mode === 'run') {
    const s1 = Math.sin(runPhase);
    const s2 = Math.sin(runPhase + Math.PI);
    fHipX = cx + 3;
    fKneeX = cx + 3 + s1 * 9;
    fKneeY = hipY + 13 - Math.max(0, s1) * 4;
    fAnkleX = cx + 2 + s1 * 14 - Math.max(0, -s1) * 4;
    fAnkleY = hipY + 26 - Math.max(0, -s1) * 7;
    fBootAng = -s1 * 0.22;

    bHipX = cx - 3;
    bKneeX = cx - 3 + s2 * 9;
    bKneeY = hipY + 13 - Math.max(0, s2) * 4;
    bAnkleX = cx - 3 + s2 * 14 - Math.max(0, -s2) * 4;
    bAnkleY = hipY + 26 - Math.max(0, -s2) * 7;
    bBootAng = -s2 * 0.22;
  } else if (mode === 'jump') {
    fKneeX = cx + 11;
    fKneeY = hipY + 8;
    fAnkleX = cx + 5;
    fAnkleY = hipY + 21;
    fBootAng = 0.25;
    bKneeX = cx - 9;
    bKneeY = hipY + 12;
    bAnkleX = cx - 14;
    bAnkleY = hipY + 24;
    bBootAng = -0.3;
  } else if (mode === 'crouch') {
    fKneeX = cx + 12;
    fKneeY = hipY + 6;
    fAnkleX = cx + 6;
    fAnkleY = legBaseY + 24;
    bKneeX = cx - 4;
    bKneeY = hipY + 8;
    bAnkleX = cx - 9;
    bAnkleY = legBaseY + 24;
  } else if (mode === 'hang') {
    fKneeX = cx + 5;
    fKneeY = hipY + 14;
    fAnkleX = cx + 2;
    fAnkleY = hipY + 27;
    bKneeX = cx - 3;
    bKneeY = hipY + 15;
    bAnkleX = cx - 7;
    bAnkleY = hipY + 28;
  } else if (mode === 'climb') {
    if (frame === 0) {
      fKneeX = cx + 14;
      fKneeY = hipY + 3;
      fAnkleX = cx + 11;
      fAnkleY = hipY + 15;
      bKneeX = cx - 4;
      bKneeY = hipY + 13;
      bAnkleX = cx - 6;
      bAnkleY = hipY + 25;
    } else if (frame === 1) {
      fKneeX = cx + 13;
      fKneeY = hipY + 9;
      fAnkleX = cx + 10;
      fAnkleY = hipY + 22;
      bKneeX = cx - 1;
      bKneeY = hipY + 10;
      bAnkleX = cx - 5;
      bAnkleY = hipY + 23;
    } else {
      fKneeX = cx + 8;
      fKneeY = hipY + 13;
      fAnkleX = cx + 6;
      fAnkleY = hipY + 28;
      bKneeX = cx - 4;
      bKneeY = hipY + 14;
      bAnkleX = cx - 7;
      bAnkleY = hipY + 28;
    }
  } else if (mode === 'attack') {
    const p = frame / 4;
    fKneeX = cx + 10 + p * 4;
    fKneeY = hipY + 12;
    fAnkleX = cx + 12 + p * 4;
    fAnkleY = legBaseY + 41;
    bKneeX = cx - 9;
    bKneeY = hipY + 13;
    bAnkleX = cx - 13;
    bAnkleY = legBaseY + 41;
  }

  // 1. Back Leg (darker shaded for depth separation)
  drawArticulatedLeg(
    ctx,
    bHipX,
    hipY,
    bKneeX,
    bKneeY,
    bAnkleX,
    bAnkleY,
    bBootAng,
    pal.backThigh,
    pal.backShin,
    pal.backGreave,
    pal.bootDark,
    pal.bootMain
  );

  // 2. Back Arm (Left/Shield Arm: shoulder -> elbow -> forearm -> hand)
  const shBackX = cx - 10;
  const shBackY = y - 13;
  if (mode === 'hang' || mode === 'climb') {
    const gripY = mode === 'hang' ? y - 55 : frame === 0 ? y - 34 : frame === 1 ? y - 18 : y - 4;
    const elbX = cx - 13;
    const elbY = (shBackY + gripY) * 0.52;
    drawTaperedSegment(ctx, shBackX, shBackY, elbX, elbY, 3.6, 3.0, pal.armDark, '#0f172a');
    drawTaperedSegment(ctx, elbX, elbY, cx - 8, gripY, 2.9, 2.5, pal.armLight, '#0f172a');
    ctx.fillStyle = pal.armLight;
    ctx.beginPath();
    ctx.arc(elbX, elbY, 3.2, 0, Math.PI * 2);
    ctx.fill();
    drawArticulatedHand(ctx, cx - 8, gripY, 0, '#fed7aa', '#fdba74', 'ledge');
  } else {
    const armSwing = mode === 'run' ? Math.sin(runPhase) * 7 : 0;
    const elbX = cx - 15 - armSwing * 0.35;
    const elbY = y - 2 + Math.abs(armSwing) * 0.2;
    const handX = cx - 18 - armSwing * 0.6;
    const handY = y + 8;
    drawTaperedSegment(ctx, shBackX, shBackY, elbX, elbY, 3.6, 3.0, pal.armDark, '#0f172a');
    drawTaperedSegment(ctx, elbX, elbY, handX, handY, 2.9, 2.5, pal.armLight, '#0f172a');
    drawArticulatedHand(
      ctx,
      handX,
      handY,
      0.2,
      pal.armLight,
      pal.armDark,
      bladeState === 'unarmed' ? 'open' : 'fist'
    );
  }

  // 3. Front Leg
  drawArticulatedLeg(
    ctx,
    fHipX,
    hipY,
    fKneeX,
    fKneeY,
    fAnkleX,
    fAnkleY,
    fBootAng,
    pal.frontThigh,
    pal.frontShin,
    pal.frontGreave,
    pal.bootMain,
    pal.bootLight
  );

  // 4. Sculpted Torso, Shoulders, Neck & Helmet
  ctx.save();
  ctx.translate(cx, y);
  ctx.rotate(torsoLean);

  // Sloped armored shoulders / trapezius base
  ctx.fillStyle = pal.shoulder;
  ctx.beginPath();
  ctx.moveTo(-15, -12);
  ctx.quadraticCurveTo(-13, -19, -5, -20);
  ctx.lineTo(5, -20);
  ctx.quadraticCurveTo(13, -19, 15, -12);
  ctx.lineTo(13, 14);
  ctx.lineTo(-13, 14);
  ctx.closePath();
  ctx.fill();

  // Cuirass chest plate
  const ag = ctx.createLinearGradient(-13, -18, 13, 15);
  ag.addColorStop(0, pal.armor0);
  ag.addColorStop(0.55, pal.armor1);
  ag.addColorStop(1, pal.armor2);
  ctx.fillStyle = ag;
  ctx.beginPath();
  ctx.roundRect(-12, -17, 24, 31, 4);
  ctx.fill();

  // Belt & chest jewel core
  ctx.fillStyle = pal.belt;
  ctx.fillRect(-12, 8, 24, 5);
  ctx.fillStyle = pal.gem;
  ctx.beginPath();
  ctx.arc(0, -4, 3.8, 0, Math.PI * 2);
  ctx.fill();

  // Visible Neck + Gorget Collar connecting shoulders and helmet
  ctx.fillStyle = '#fed7aa';
  ctx.fillRect(-4.5, -25.5, 9, 7);
  ctx.fillStyle = 'rgba(120, 53, 15, 0.35)';
  ctx.fillRect(-4.5, -25.5, 9, 2.2); // chin shadow on neck
  ctx.fillStyle = pal.armor1;
  ctx.beginPath();
  ctx.roundRect(-7, -20.5, 14, 3.5, 1.5);
  ctx.fill();

  // Helmet & Visor
  const hg = ctx.createLinearGradient(-10, -46, 12, -23);
  hg.addColorStop(0, pal.helm0);
  hg.addColorStop(0.6, pal.helm1);
  hg.addColorStop(1, pal.helm2);
  ctx.fillStyle = hg;
  ctx.beginPath();
  ctx.roundRect(-10, -45, 20, 21, 5);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(9, -41);
  ctx.lineTo(16.5, -35.5);
  ctx.lineTo(9, -29);
  ctx.closePath();
  ctx.fill();

  // Eye slit
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(-4, -36, 12, 4);
  ctx.fillStyle = pal.visor;
  ctx.fillRect(3, -35, 4, 2);

  // Flowing helmet plume
  const plume = ctx.createLinearGradient(-18, -55, 0, -41);
  plume.addColorStop(0, pal.plume0);
  plume.addColorStop(1, pal.plume1);
  ctx.fillStyle = plume;
  ctx.beginPath();
  ctx.moveTo(-2, -54);
  ctx.quadraticCurveTo(-18, -48 - bob * 0.6, -10, -40);
  ctx.lineTo(-2, -46);
  ctx.fill();

  // Back Shoulder Pauldron (shield itself is drawn dynamically on top by PhaserScene per ShieldStyle)
  const bpGrad = ctx.createLinearGradient(-17, -20, -7, -9);
  bpGrad.addColorStop(0, pal.helm0);
  bpGrad.addColorStop(1, pal.armDark);
  ctx.fillStyle = bpGrad;
  ctx.beginPath();
  ctx.ellipse(-11.5, -14, 5.8, 4.8, -0.25, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = pal.trim;
  ctx.lineWidth = 1.0;
  ctx.stroke();

  // Hip Scabbard (drawn when sword is owned: empty when drawn, sword hilted when sheathed)
  if (bladeState !== 'unarmed') {
    ctx.save();
    ctx.translate(-3, 10);
    ctx.rotate(0.55);
    ctx.fillStyle = '#5c2d16';
    ctx.beginPath();
    ctx.roundRect(-2.5, -2, 5, 29, 1.5);
    ctx.fill();
    ctx.fillStyle = '#fbbf24';
    ctx.fillRect(-3, -2, 6, 3.5);
    ctx.fillRect(-2.5, 23, 5, 3.5);
    if (bladeState === 'sheathed') {
      // Gold crossguard & leather hilt protruding from hip scabbard
      ctx.fillStyle = '#f59e0b';
      ctx.fillRect(-6, -5, 12, 3);
      ctx.fillStyle = '#78350f';
      ctx.fillRect(-1.8, -13, 3.6, 8);
      ctx.fillStyle = '#fde047';
      ctx.beginPath();
      ctx.arc(0, -14.5, 2.4, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // Front Shoulder Pauldron
  const pGrad = ctx.createLinearGradient(7, -20, 17, -9);
  pGrad.addColorStop(0, pal.helm0);
  pGrad.addColorStop(1, pal.armDark);
  ctx.fillStyle = pGrad;
  ctx.beginPath();
  ctx.ellipse(11.5, -14, 6.2, 5.2, 0.25, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = pal.trim;
  ctx.lineWidth = 1.1;
  ctx.stroke();

  ctx.restore();

  // 5. Front Arm (Shoulder -> Upper Arm -> Elbow -> Forearm -> Hand + Fingers -> Sword)
  const shFrontX = cx + 11;
  const shFrontY = y - 13;

  if (mode === 'hang' || mode === 'climb') {
    const gripY = mode === 'hang' ? y - 55 : frame === 0 ? y - 34 : frame === 1 ? y - 18 : y - 4;
    const elbX = cx + 14;
    const elbY = (shFrontY + gripY) * 0.52;
    drawTaperedSegment(ctx, shFrontX, shFrontY, elbX, elbY, 3.8, 3.1, pal.armDark, '#0f172a');
    drawTaperedSegment(ctx, elbX, elbY, cx + 8, gripY, 3.0, 2.5, pal.armLight, '#0f172a');
    ctx.fillStyle = pal.armLight;
    ctx.beginPath();
    ctx.arc(elbX, elbY, 3.3, 0, Math.PI * 2);
    ctx.fill();
    drawArticulatedHand(ctx, cx + 8, gripY, 0, '#fed7aa', '#fdba74', 'ledge');
  } else {
    let elbX = cx + 15;
    let elbY = y - 3;
    let handX = cx + 18;
    let handY = y + 7;
    let handAngle = -0.25;
    let swordRot = 1.85;

    if (mode === 'run') {
      const sw = Math.sin(runPhase + Math.PI) * 9;
      elbX = cx + 13 + sw * 0.45;
      elbY = y - 3;
      handX = cx + 16 + sw * 0.9;
      handY = y + 6 - Math.abs(sw) * 0.25;
      handAngle = -0.35 - sw * 0.04;
      swordRot = 1.65 - sw * 0.04;
    } else if (mode === 'jump') {
      elbX = cx + 16;
      elbY = y - 10;
      handX = cx + 22;
      handY = y - 16;
      handAngle = -1.6;
      swordRot = -0.45;
    } else if (mode === 'crouch') {
      elbX = cx + 14;
      elbY = y - 2;
      handX = cx + 19;
      handY = y + 6;
      handAngle = -0.3;
      swordRot = 1.25;
    } else if (mode === 'attack') {
      const p = frame / 4;
      const swingA = -1.6 + p * 2.55;
      elbX = shFrontX + Math.cos(swingA) * 11;
      elbY = shFrontY + Math.sin(swingA) * 11;
      handX = elbX + Math.cos(swingA + 0.12) * 12;
      handY = elbY + Math.sin(swingA + 0.12) * 12;
      handAngle = swingA + 1.57;
      swordRot = swingA + 1.57;
    }

    // Upper Arm
    drawTaperedSegment(ctx, shFrontX, shFrontY, elbX, elbY, 3.8, 3.1, '#94a3b8', '#0f172a');
    // Forearm
    drawTaperedSegment(ctx, elbX, elbY, handX, handY, 3.0, 2.5, '#cbd5e1', '#0f172a');
    // Elbow Joint Cap
    ctx.fillStyle = '#e2e8f0';
    ctx.beginPath();
    ctx.arc(elbX, elbY, 3.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 0.8;
    ctx.stroke();

    // Sword in hand when drawn
    if (bladeState === 'drawn') {
      ctx.save();
      ctx.translate(handX, handY);
      ctx.rotate(swordRot);
      // Pommel + grip + gold crossguard
      ctx.fillStyle = '#f59e0b';
      ctx.fillRect(-6.5, -4, 13, 3.2);
      ctx.fillStyle = '#78350f';
      ctx.fillRect(-2, -1, 4, 7);
      ctx.fillStyle = '#fde047';
      ctx.beginPath();
      ctx.arc(0, 7, 2.2, 0, Math.PI * 2);
      ctx.fill();

      const blade = ctx.createLinearGradient(-2.5, -40, 3, -4);
      blade.addColorStop(0, '#ffffff');
      blade.addColorStop(0.5, '#bae6fd');
      blade.addColorStop(1, '#64748b');
      ctx.fillStyle = blade;
      ctx.fillRect(-2.3, -38, 4.6, 34);
      ctx.beginPath();
      ctx.moveTo(-2.3, -38);
      ctx.lineTo(0, -45);
      ctx.lineTo(2.3, -38);
      ctx.fill();
      ctx.restore();
    }

    // Hand with Wrist & Articulated Fingers drawn on top of grip or open
    drawArticulatedHand(
      ctx,
      handX,
      handY,
      handAngle,
      '#fed7aa',
      '#fdba74',
      bladeState === 'drawn' ? 'fist' : 'open'
    );
  }

  refresh();
}

function drawDragonFrame(
  scene: Phaser.Scene,
  key: string,
  frame: number,
  isBoss: boolean,
  breed: DragonBreed = 'crimson'
) {
  const w = isBoss ? 260 : 190;
  const h = isBoss ? 190 : 140;
  const scale = isBoss ? 1.35 : breed === 'gold' ? 1.1 : 1;
  const { ctx, refresh } = makeCanvas(scene, key, w, h);

  const pal = {
    crimson: {
      tail: '#7f1d1d',
      farWing: '#4a0606',
      bodyTop: isBoss ? '#f43f5e' : '#ef4444',
      bodyMid: '#991b1b',
      bodyBot: '#450a0a',
      neck: '#b91c1c',
      head: isBoss ? '#e11d48' : '#dc2626',
      wingTop: isBoss ? '#fb7185' : '#f87171',
      wingMid: '#b91c1c',
      eye: '#fde047',
      horn: '#fbbf24',
    },
    emerald: {
      tail: '#065f46',
      farWing: '#022c22',
      bodyTop: '#34d399',
      bodyMid: '#059669',
      bodyBot: '#064e3b',
      neck: '#047857',
      head: '#10b981',
      wingTop: '#6ee7b7',
      wingMid: '#059669',
      eye: '#fef08a',
      horn: '#a7f3d0',
    },
    sapphire: {
      tail: '#1e3a8a',
      farWing: '#0f172a',
      bodyTop: '#38bdf8',
      bodyMid: '#0284c7',
      bodyBot: '#1e3a8a',
      neck: '#0369a1',
      head: '#0ea5e9',
      wingTop: '#7dd3fc',
      wingMid: '#0284c7',
      eye: '#e0f2fe',
      horn: '#bae6fd',
    },
    gold: {
      tail: '#92400e',
      farWing: '#451a03',
      bodyTop: '#fde047',
      bodyMid: '#d97706',
      bodyBot: '#78350f',
      neck: '#b45309',
      head: '#f59e0b',
      wingTop: '#fef08a',
      wingMid: '#d97706',
      eye: '#ffffff',
      horn: '#fffbeb',
    },
  }[breed];

  const ph = (frame / 6) * Math.PI * 2;
  const wu = Math.sin(ph) * 28;
  const bob = Math.cos(ph) * 3;
  const cx = w / 2;
  const cy = h / 2 + bob;

  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);

  // Drop shadow
  ctx.fillStyle = 'rgba(0,0,0,0.34)';
  ctx.beginPath();
  ctx.ellipse(0, 58, 44, 7, 0, 0, Math.PI * 2);
  ctx.fill();

  // Tail
  ctx.fillStyle = isBoss ? '#991b1b' : pal.tail;
  ctx.beginPath();
  ctx.moveTo(25, 0);
  ctx.quadraticCurveTo(65, 8 + Math.sin(ph) * 4, 82, -16);
  ctx.quadraticCurveTo(75, 5, 50, 9);
  ctx.fill();

  // Far wing
  ctx.fillStyle = isBoss ? '#450a0a' : pal.farWing;
  ctx.beginPath();
  ctx.moveTo(-8, -5);
  ctx.quadraticCurveTo(-52, -32 - wu, -72, 8 - wu);
  ctx.quadraticCurveTo(-42, 5 - wu * 0.5, -12, 10);
  ctx.fill();

  // Body
  const bg = ctx.createLinearGradient(0, -18, 0, 22);
  bg.addColorStop(0, pal.bodyTop);
  bg.addColorStop(0.6, pal.bodyMid);
  bg.addColorStop(1, pal.bodyBot);
  ctx.fillStyle = bg;
  ctx.beginPath();
  ctx.ellipse(0, 8, 36, 19, 0, 0, Math.PI * 2);
  ctx.fill();

  // Chest gem core for Boss or Gold Elder
  if (isBoss || breed === 'gold') {
    drawFacetedGem(ctx, -10, 10, isBoss ? 8 : 6, '#fef08a', '#f97316', '#9a3412', 'rgba(251,146,60,0.75)');
  }

  // Neck & Head
  ctx.fillStyle = pal.neck;
  ctx.beginPath();
  ctx.moveTo(-18, -2);
  ctx.quadraticCurveTo(-40, -24, -50, -30);
  ctx.lineTo(-40, -26);
  ctx.quadraticCurveTo(-24, -6, -12, 5);
  ctx.fill();

  ctx.fillStyle = pal.head;
  ctx.beginPath();
  ctx.ellipse(-56, -33, 18, 12, -0.3, 0, Math.PI * 2);
  ctx.fill();

  // Distinctive breed crest/horns
  if (isBoss || breed === 'gold' || breed === 'sapphire') {
    ctx.fillStyle = pal.horn;
    ctx.beginPath();
    ctx.moveTo(-48, -42);
    ctx.lineTo(-34, -58);
    ctx.lineTo(-42, -38);
    ctx.fill();
  }
  if (breed === 'emerald') {
    ctx.fillStyle = pal.horn;
    for (let s = 0; s < 3; s++) {
      ctx.beginPath();
      ctx.moveTo(-40 + s * 10, -20 + s * 6);
      ctx.lineTo(-35 + s * 10, -31 + s * 5);
      ctx.lineTo(-31 + s * 10, -18 + s * 6);
      ctx.fill();
    }
  }

  // Glowing dragon eye
  ctx.fillStyle = pal.eye;
  ctx.beginPath();
  ctx.arc(-61, -36, 3.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#09090b';
  ctx.beginPath();
  ctx.arc(-61, -36, 1.4, 0, Math.PI * 2);
  ctx.fill();

  // Near wing with molten/jewel membrane gradient
  const wg = ctx.createLinearGradient(0, -38, -40, 0);
  wg.addColorStop(0, pal.wingTop);
  wg.addColorStop(0.55, pal.wingMid);
  wg.addColorStop(1, pal.bodyBot);
  ctx.fillStyle = wg;
  ctx.beginPath();
  ctx.moveTo(5, -6);
  ctx.quadraticCurveTo(-28, -56 - wu, -54, -8 - wu);
  ctx.quadraticCurveTo(-28, -3 - wu * 0.5, 5, 8);
  ctx.fill();

  ctx.restore();
  refresh();
}

function drawPrincessTexture(scene: Phaser.Scene, key: string, happy: boolean) {
  const { ctx, refresh } = makeCanvas(scene, key, 68, 108);
  const cx = 34;
  const cy = 54;

  // Soft royal aura
  const aura = ctx.createRadialGradient(cx, cy, 4, cx, cy, 34);
  aura.addColorStop(0, 'rgba(244, 114, 182, 0.35)');
  aura.addColorStop(1, 'rgba(244, 114, 182, 0)');
  ctx.fillStyle = aura;
  ctx.beginPath();
  ctx.arc(cx, cy, 34, 0, Math.PI * 2);
  ctx.fill();

  // Gown
  const dg = ctx.createLinearGradient(0, cy, 0, 96);
  dg.addColorStop(0, '#f472b6');
  dg.addColorStop(0.55, '#db2777');
  dg.addColorStop(1, '#831843');
  ctx.fillStyle = dg;
  ctx.beginPath();
  ctx.moveTo(cx - 10, cy + 10);
  ctx.lineTo(cx - 22, 95);
  ctx.lineTo(cx + 22, 95);
  ctx.lineTo(cx + 10, cy + 10);
  ctx.closePath();
  ctx.fill();

  // Golden waist sash
  ctx.fillStyle = '#fbbf24';
  ctx.fillRect(cx - 10, cy + 8, 20, 4);

  // Bodice & arms
  ctx.fillStyle = '#fbcfe8';
  ctx.fillRect(cx - 7, cy - 4, 14, 14);
  ctx.strokeStyle = '#ffedd5';
  ctx.lineWidth = 3.5;
  ctx.lineCap = 'round';
  if (happy) {
    ctx.beginPath();
    ctx.moveTo(cx - 7, cy);
    ctx.lineTo(cx - 18, cy - 16);
    ctx.moveTo(cx + 7, cy);
    ctx.lineTo(cx + 18, cy - 16);
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.moveTo(cx - 7, cy);
    ctx.lineTo(cx - 14, cy + 10);
    ctx.moveTo(cx + 7, cy);
    ctx.lineTo(cx + 14, cy + 10);
    ctx.stroke();
  }

  // Head & flowing hair
  ctx.fillStyle = '#78350f';
  ctx.beginPath();
  ctx.arc(cx, cy - 16, 12.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffedd5';
  ctx.beginPath();
  ctx.arc(cx, cy - 15, 10, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#1c1917';
  ctx.beginPath();
  ctx.arc(cx - 3.2, cy - 15.5, 1.5, 0, Math.PI * 2);
  ctx.arc(cx + 3.2, cy - 15.5, 1.5, 0, Math.PI * 2);
  ctx.fill();

  // Jeweled crown
  ctx.fillStyle = '#facc15';
  ctx.beginPath();
  ctx.moveTo(cx - 9, cy - 25);
  ctx.lineTo(cx - 7, cy - 34);
  ctx.lineTo(cx - 3, cy - 28);
  ctx.lineTo(cx, cy - 37);
  ctx.lineTo(cx + 3, cy - 28);
  ctx.lineTo(cx + 7, cy - 34);
  ctx.lineTo(cx + 9, cy - 25);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#f43f5e';
  ctx.beginPath();
  ctx.arc(cx, cy - 29, 2, 0, Math.PI * 2);
  ctx.fill();

  refresh();
}

function drawFireballTexture(
  scene: Phaser.Scene,
  key: string,
  inner: string,
  mid: string,
  outer: string
) {
  const { ctx, refresh } = makeCanvas(scene, key, 36, 36);
  const g = ctx.createRadialGradient(18, 18, 2, 18, 18, 18);
  g.addColorStop(0, '#ffffff');
  g.addColorStop(0.28, inner);
  g.addColorStop(0.65, mid);
  g.addColorStop(1, outer);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(18, 18, 18, 0, Math.PI * 2);
  ctx.fill();
  refresh();
}

function drawGuardFrame(
  scene: Phaser.Scene,
  key: string,
  frame: number,
  color: GuardColor,
  blocking = false
) {
  const { ctx, refresh } = makeCanvas(scene, key, 84, 96);
  const pal = {
    turquoise: { tunic: '#0d9488', dark: '#134e4a', turban: '#2dd4bf', trim: '#fbbf24', gem: '#67e8f9' },
    crimson: { tunic: '#be123c', dark: '#4c0519', turban: '#fb7185', trim: '#fde047', gem: '#fda4af' },
    obsidian: { tunic: '#334155', dark: '#0f172a', turban: '#64748b', trim: '#f97316', gem: '#fb7185' },
  }[color];

  const ph = (frame / 4) * Math.PI * 2;
  const stride = blocking ? 0 : Math.sin(ph) * 8;
  const bob = blocking ? 0 : Math.abs(Math.cos(ph)) * 2;
  const cx = 42;
  const cy = 49 - bob;

  // Shadow
  ctx.fillStyle = 'rgba(0,0,0,0.42)';
  ctx.beginPath();
  ctx.ellipse(cx, 91, 18, 4.5, 0, 0, Math.PI * 2);
  ctx.fill();

  // Articulated Back & Front Legs with Knees and Cuffed Boots
  const hipY = cy + 13;
  drawArticulatedLeg(
    ctx,
    cx - 4,
    hipY,
    cx - 5 - stride * 0.45,
    hipY + 12,
    cx - 6 - stride * 0.7,
    cy + 34,
    0,
    '#0f172a',
    '#1e293b',
    '#475569',
    '#451a03',
    '#78350f'
  );
  drawArticulatedLeg(
    ctx,
    cx + 4,
    hipY,
    cx + 5 + stride * 0.45,
    hipY + 12,
    cx + 5 + stride * 0.7,
    cy + 34,
    0,
    '#1e293b',
    '#334155',
    '#64748b',
    '#78350f',
    '#b45309'
  );

  // Sloped Shoulders & Armored Lamellar Coat
  ctx.fillStyle = pal.dark;
  ctx.beginPath();
  ctx.moveTo(cx - 14, cy - 12);
  ctx.quadraticCurveTo(cx, cy - 19, cx + 14, cy - 12);
  ctx.lineTo(cx + 12, cy + 16);
  ctx.lineTo(cx - 12, cy + 16);
  ctx.closePath();
  ctx.fill();

  const bg = ctx.createLinearGradient(cx - 12, cy - 14, cx + 12, cy + 16);
  bg.addColorStop(0, pal.tunic);
  bg.addColorStop(1, pal.dark);
  ctx.fillStyle = bg;
  ctx.beginPath();
  ctx.roundRect(cx - 11.5, cy - 14, 23, 30, 3.5);
  ctx.fill();
  ctx.fillStyle = pal.trim;
  ctx.fillRect(cx - 11.5, cy + 7, 23, 3.8);

  // Visible Neck + Collar
  ctx.fillStyle = '#fed7aa';
  ctx.fillRect(cx - 4, cy - 20, 8, 6);
  ctx.fillStyle = pal.trim;
  ctx.fillRect(cx - 6, cy - 16, 12, 2.5);

  // Head & jeweled turban helmet
  ctx.fillStyle = '#fed7aa';
  ctx.beginPath();
  ctx.arc(cx, cy - 25, 8.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(cx + 2, cy - 27, 4, 2.5);

  const tg = ctx.createLinearGradient(cx - 12, cy - 40, cx + 12, cy - 25);
  tg.addColorStop(0, pal.turban);
  tg.addColorStop(1, pal.dark);
  ctx.fillStyle = tg;
  ctx.beginPath();
  ctx.ellipse(cx, cy - 31.5, 11.5, 7.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = pal.gem;
  ctx.beginPath();
  ctx.arc(cx + 3, cy - 32.5, 2.5, 0, Math.PI * 2);
  ctx.fill();

  // Back Buckler / Shield Arm (brought forward prominently when blocking!)
  const bHandX = blocking ? cx + 15 : cx - 13;
  const bHandY = blocking ? cy - 3 : cy + 2;
  drawTaperedSegment(ctx, cx - 10, cy - 11, bHandX, bHandY, 3.1, 2.5, pal.tunic, '#0f172a');
  const shieldR = blocking ? 12 : 8.2;
  ctx.fillStyle = pal.trim;
  ctx.beginPath();
  ctx.arc(bHandX, bHandY, shieldR, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = pal.dark;
  ctx.beginPath();
  ctx.arc(bHandX, bHandY, shieldR * 0.65, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = pal.gem;
  ctx.beginPath();
  ctx.arc(bHandX, bHandY, blocking ? 3.2 : 2, 0, Math.PI * 2);
  ctx.fill();

  // Front Sword Arm (shoulder -> elbow -> forearm -> hand with fingers + scimitar)
  const shX = cx + 10;
  const shY = cy - 11;
  const elbX = blocking ? cx + 15 : cx + 14;
  const elbY = blocking ? cy - 3 : cy - 1;
  const handX = blocking ? cx + 17 : cx + 16;
  const handY = blocking ? cy - 11 : cy + 5;

  drawTaperedSegment(ctx, shX, shY, elbX, elbY, 3.4, 2.8, pal.tunic, '#0f172a');
  drawTaperedSegment(ctx, elbX, elbY, handX, handY, 2.7, 2.3, '#fed7aa', '#0f172a');
  ctx.fillStyle = pal.trim;
  ctx.beginPath();
  ctx.arc(elbX, elbY, 2.8, 0, Math.PI * 2);
  ctx.fill();

  // Curved scimitar (vertical parry stance when blocking, forward swing when patrolling)
  ctx.save();
  ctx.translate(handX, handY);
  ctx.rotate(blocking ? -0.08 : -0.35 + Math.sin(ph) * 0.25);
  ctx.strokeStyle = blocking ? '#f8fafc' : '#e2e8f0';
  ctx.lineWidth = blocking ? 4.5 : 3.8;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(blocking ? 7 : 12, -16, blocking ? 1 : 4, -30);
  ctx.stroke();
  ctx.fillStyle = pal.trim;
  ctx.fillRect(-4, -2, 8, 3);
  ctx.restore();

  drawArticulatedHand(ctx, handX, handY, blocking ? -1.4 : -0.4, '#fed7aa', '#fdba74', 'fist');

  refresh();
}

function drawBatFrame(scene: Phaser.Scene, key: string, frame: number, color: BatColor) {
  const { ctx, refresh } = makeCanvas(scene, key, 76, 56);
  const pal = {
    amethyst: { body: '#7e22ce', wing: '#a855f7', dark: '#3b0764', eye: '#fde047' },
    violet: { body: '#4f46e5', wing: '#818cf8', dark: '#1e1b4b', eye: '#38bdf8' },
    obsidian: { body: '#334155', wing: '#475569', dark: '#090d16', eye: '#fb7185' },
  }[color];

  const ph = (frame / 4) * Math.PI * 2;
  const wy = Math.sin(ph) * 14;
  const cx = 38;
  const cy = 28;

  // Wings
  const wg = ctx.createLinearGradient(0, cy - 16, 0, cy + 16);
  wg.addColorStop(0, pal.wing);
  wg.addColorStop(1, pal.dark);
  ctx.fillStyle = wg;

  // Left wing
  ctx.beginPath();
  ctx.moveTo(cx - 5, cy);
  ctx.quadraticCurveTo(cx - 20, cy - 18 - wy, cx - 35, cy - 4 - wy);
  ctx.quadraticCurveTo(cx - 22, cy + 7, cx - 5, cy + 6);
  ctx.closePath();
  ctx.fill();

  // Right wing
  ctx.beginPath();
  ctx.moveTo(cx + 5, cy);
  ctx.quadraticCurveTo(cx + 20, cy - 18 - wy, cx + 35, cy - 4 - wy);
  ctx.quadraticCurveTo(cx + 22, cy + 7, cx + 5, cy + 6);
  ctx.closePath();
  ctx.fill();

  // Body & crescent ears
  ctx.fillStyle = pal.body;
  ctx.beginPath();
  ctx.ellipse(cx, cy + 2, 8.5, 11, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(cx - 7, cy - 6);
  ctx.lineTo(cx - 10, cy - 16);
  ctx.lineTo(cx - 2, cy - 9);
  ctx.moveTo(cx + 7, cy - 6);
  ctx.lineTo(cx + 10, cy - 16);
  ctx.lineTo(cx + 2, cy - 9);
  ctx.fill();

  // Glowing jewel eyes
  ctx.fillStyle = pal.eye;
  ctx.beginPath();
  ctx.arc(cx - 3.2, cy - 1, 2, 0, Math.PI * 2);
  ctx.arc(cx + 3.2, cy - 1, 2, 0, Math.PI * 2);
  ctx.fill();

  refresh();
}

function drawGargoyleFrame(scene: Phaser.Scene, key: string, firing: boolean, color: GargoyleColor) {
  const { ctx, refresh } = makeCanvas(scene, key, 76, 86);
  const pal = {
    sandstone: { stone1: '#d6a36b', stone2: '#78502c', wing: '#5c3b1e', gem: '#fbbf24' },
    jade: { stone1: '#34d399', stone2: '#065f46', wing: '#064e3b', gem: '#67e8f9' },
    obsidian: { stone1: '#64748b', stone2: '#1e293b', wing: '#0f172a', gem: '#fb7185' },
  }[color];

  const cx = 38;
  const cy = 48;

  // Pedestal base
  ctx.fillStyle = pal.stone2;
  ctx.fillRect(cx - 20, 74, 40, 10);
  ctx.fillStyle = pal.stone1;
  ctx.fillRect(cx - 22, 71, 44, 4);

  // Stone wings folded/spread
  ctx.fillStyle = pal.wing;
  ctx.beginPath();
  ctx.moveTo(cx - 6, cy - 4);
  ctx.lineTo(cx - 32, cy - 26);
  ctx.lineTo(cx - 26, cy + 8);
  ctx.closePath();
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(cx + 6, cy - 4);
  ctx.lineTo(cx + 32, cy - 26);
  ctx.lineTo(cx + 26, cy + 8);
  ctx.closePath();
  ctx.fill();

  // Crouching torso
  const sg = ctx.createLinearGradient(cx - 14, cy - 20, cx + 14, cy + 24);
  sg.addColorStop(0, pal.stone1);
  sg.addColorStop(1, pal.stone2);
  ctx.fillStyle = sg;
  ctx.beginPath();
  ctx.ellipse(cx, cy + 6, 15, 18, 0, 0, Math.PI * 2);
  ctx.fill();

  // Horned head
  ctx.beginPath();
  ctx.arc(cx, cy - 16, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(cx - 8, cy - 23);
  ctx.lineTo(cx - 15, cy - 35);
  ctx.lineTo(cx - 3, cy - 25);
  ctx.moveTo(cx + 8, cy - 23);
  ctx.lineTo(cx + 15, cy - 35);
  ctx.lineTo(cx + 3, cy - 25);
  ctx.fill();

  // Chest jewel + glowing firing eyes
  drawFacetedGem(ctx, cx, cy + 4, 4.5, '#ffffff', pal.gem, pal.stone2, 'rgba(255,255,255,0.45)');
  if (firing) {
    ctx.fillStyle = '#ffffff';
    ctx.shadowColor = pal.gem;
    ctx.shadowBlur = 10;
  } else {
    ctx.fillStyle = pal.gem;
  }
  ctx.beginPath();
  ctx.arc(cx - 4, cy - 17, firing ? 2.8 : 2, 0, Math.PI * 2);
  ctx.arc(cx + 4, cy - 17, firing ? 2.8 : 2, 0, Math.PI * 2);
  ctx.fill();
  ctx.shadowBlur = 0;

  refresh();
}

function drawDistrictBackdrop(scene: Phaser.Scene, d: DistrictMeta) {
  const w = 760;
  const h = 340;
  const { ctx, refresh } = makeCanvas(scene, `district_bg_${d.index}`, w, h);

  const farGrad = ctx.createLinearGradient(0, 40, 0, h);
  farGrad.addColorStop(0, d.farColorTop);
  farGrad.addColorStop(1, d.farColorBot);

  const midGrad = ctx.createLinearGradient(0, 100, 0, h);
  midGrad.addColorStop(0, d.midColorTop);
  midGrad.addColorStop(1, d.midColorBot);

  // Subtle horizon atmospheric band
  const hGlow = ctx.createLinearGradient(0, 170, 0, h);
  hGlow.addColorStop(0, 'rgba(0,0,0,0)');
  hGlow.addColorStop(1, `${d.accentColor}22`);
  ctx.fillStyle = hGlow;
  ctx.fillRect(0, 170, w, 170);

  // Generate 7 varied houses/towers per district with unique silhouettes by roofStyle
  const seedBase = (d.index + 1) * 37;
  const rng = (i: number) => ((Math.sin(seedBase + i * 91.7) + 1) * 0.5);

  // Back silhouette row (tall domes, spires, towers)
  for (let i = 0; i < 6; i++) {
    const bx = i * 128 + rng(i) * 16;
    const bw = 96 + rng(i + 10) * 44;
    const bh = 135 + rng(i + 20) * 95;
    const topY = h - bh;

    ctx.fillStyle = farGrad;
    ctx.fillRect(bx, topY, bw, bh);

    if (d.roofStyle === 'gatehouse' || d.roofStyle === 'citadel') {
      // Crenellations & horned spires
      for (let c = 4; c < bw - 8; c += 16) {
        ctx.fillRect(bx + c, topY - 12, 9, 12);
      }
      if (i % 2 === 0) {
        ctx.beginPath();
        ctx.moveTo(bx + bw * 0.25, topY);
        ctx.lineTo(bx + bw * 0.5, topY - 62);
        ctx.lineTo(bx + bw * 0.75, topY);
        ctx.fill();
      }
    } else if (d.roofStyle === 'observatory' || d.roofStyle === 'conservatory' || d.roofStyle === 'treasury') {
      // Wide hemispherical / ribbed domes
      ctx.beginPath();
      ctx.arc(bx + bw / 2, topY, bw * 0.44, Math.PI, 0);
      ctx.fill();
      if (d.roofStyle === 'observatory' && i % 2 === 1) {
        ctx.strokeStyle = d.accentColor;
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(bx + bw / 2, topY - bw * 0.28);
        ctx.lineTo(bx + bw / 2 + 28, topY - bw * 0.54);
        ctx.stroke();
      }
      if (d.roofStyle === 'treasury') {
        ctx.fillStyle = '#facc15';
        ctx.fillRect(bx + bw / 2 - 2, topY - bw * 0.44 - 22, 4, 22);
        ctx.fillRect(bx, topY, bw, 4);
      }
    } else if (d.roofStyle === 'aqueduct') {
      // Tall stone bridge arches
      ctx.fillStyle = farGrad;
      ctx.fillRect(bx, topY + 25, bw + 20, 26);
      ctx.clearRect(bx + 18, topY + 55, bw - 36, bh - 55);
      ctx.fillStyle = farGrad;
      ctx.beginPath();
      ctx.arc(bx + bw / 2, topY + 60, (bw - 36) / 2, Math.PI, 0);
      ctx.fill();
    } else if (d.roofStyle === 'minaret') {
      // Slender stepped clock/astrolabe towers
      const mx = bx + bw / 2;
      ctx.fillRect(mx - 14, topY - 72, 28, 72);
      ctx.strokeStyle = d.accentColor;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(mx, topY - 40, 10, 0, Math.PI * 2);
      ctx.stroke();
    } else {
      // Classic varied onion domes
      const r = bw * 0.38;
      ctx.beginPath();
      ctx.moveTo(bx + bw / 2 - r, topY);
      ctx.quadraticCurveTo(bx + bw / 2 - r * 1.1, topY - r * 0.85, bx + bw / 2, topY - r * 1.4);
      ctx.quadraticCurveTo(bx + bw / 2 + r * 1.1, topY - r * 0.85, bx + bw / 2 + r, topY);
      ctx.fill();
    }
  }

  // Front varied houses row (townhouses, awnings, stained glass windows, balconies)
  let curX = 0;
  let houseIdx = 0;
  while (curX < w) {
    const hw = 78 + Math.floor(rng(houseIdx + 50) * 58);
    const hh = 82 + Math.floor(rng(houseIdx + 70) * 90);
    const hy = h - hh;

    ctx.fillStyle = midGrad;
    ctx.fillRect(curX, hy, hw - 4, hh);

    // Cornice / rooftop trim
    ctx.fillStyle = d.accentColor;
    ctx.globalAlpha = 0.45;
    ctx.fillRect(curX, hy, hw - 4, 3);
    ctx.globalAlpha = 1;

    // Distinct district roof/facade feature
    if (d.roofStyle === 'bazaar' || d.roofStyle === 'guildhall') {
      // Striped silk market awning
      for (let s = 0; s < 5; s++) {
        ctx.fillStyle = s % 2 === 0 ? d.accentColor : '#fef3c7';
        ctx.globalAlpha = 0.65;
        ctx.fillRect(curX + 4 + s * ((hw - 12) / 5), hy + hh * 0.45, (hw - 12) / 5, 11);
      }
      ctx.globalAlpha = 1;
    } else if (d.roofStyle === 'terraces' || d.roofStyle === 'courtyard') {
      // Stepped wooden balcony & rooftop parapet
      ctx.fillStyle = midGrad;
      ctx.fillRect(curX + 6, hy - 14, hw * 0.55, 14);
      ctx.fillStyle = 'rgba(255, 220, 160, 0.35)';
      ctx.fillRect(curX - 4, hy + 28, hw + 4, 4);
    } else if (d.roofStyle === 'obsidian') {
      // Brazier glow along battlements
      ctx.fillStyle = '#f97316';
      ctx.beginPath();
      ctx.arc(curX + hw * 0.5, hy - 5, 5, 0, Math.PI * 2);
      ctx.fill();
    }

    // Lit arched palace windows
    const cols = hw > 105 ? 3 : 2;
    const rows = hh > 125 ? 2 : 1;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const wx = curX + 16 + c * ((hw - 32) / Math.max(1, cols - 1));
        const wy = hy + 22 + r * 36;
        ctx.fillStyle = d.windowColor;
        ctx.globalAlpha = 0.72;
        ctx.beginPath();
        ctx.arc(wx, wy, 5, Math.PI, 0);
        ctx.lineTo(wx + 5, wy + 12);
        ctx.lineTo(wx - 5, wy + 12);
        ctx.closePath();
        ctx.fill();
        ctx.globalAlpha = 1;
      }
    }

    curX += hw + 6;
    houseIdx++;
  }

  refresh();
}

function drawLandmarkTextures(scene: Phaser.Scene) {
  // Glowing ornate street lanterns
  const lanternCols = [
    { key: 'prop_lantern_gold', core: '#fef08a', glow: 'rgba(251, 191, 36, 0.5)' },
    { key: 'prop_lantern_ruby', core: '#fda4af', glow: 'rgba(244, 63, 94, 0.5)' },
    { key: 'prop_lantern_turquoise', core: '#a5f3fc', glow: 'rgba(34, 211, 238, 0.5)' },
  ];
  lanternCols.forEach(({ key, core, glow }) => {
    const { ctx, refresh } = makeCanvas(scene, key, 48, 128);
    ctx.fillStyle = '#3f2e21';
    ctx.fillRect(22, 26, 4, 102);
    ctx.fillRect(14, 122, 20, 6);
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(24, 28);
    ctx.quadraticCurveTo(36, 18, 36, 34);
    ctx.stroke();

    const g = ctx.createRadialGradient(36, 42, 2, 36, 42, 20);
    g.addColorStop(0, glow);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(36, 42, 20, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = core;
    ctx.beginPath();
    ctx.moveTo(36, 33);
    ctx.lineTo(42, 42);
    ctx.lineTo(36, 52);
    ctx.lineTo(30, 42);
    ctx.closePath();
    ctx.fill();
    refresh();
  });

  // Fluttering silk palace banners
  const bannerCols = [
    { key: 'prop_banner_crimson', top: '#f43f5e', bot: '#881337' },
    { key: 'prop_banner_sapphire', top: '#38bdf8', bot: '#1e3a8a' },
    { key: 'prop_banner_emerald', top: '#34d399', bot: '#064e3b' },
    { key: 'prop_banner_gold', top: '#fde047', bot: '#92400e' },
  ];
  bannerCols.forEach(({ key, top, bot }) => {
    const { ctx, refresh } = makeCanvas(scene, key, 64, 148);
    ctx.fillStyle = '#d97706';
    ctx.fillRect(14, 12, 4, 136);
    ctx.fillStyle = '#fef08a';
    ctx.beginPath();
    ctx.arc(16, 10, 4, 0, Math.PI * 2);
    ctx.fill();

    const g = ctx.createLinearGradient(18, 16, 60, 74);
    g.addColorStop(0, top);
    g.addColorStop(1, bot);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(18, 18);
    ctx.quadraticCurveTo(40, 12, 60, 26);
    ctx.lineTo(46, 42);
    ctx.lineTo(58, 58);
    ctx.quadraticCurveTo(36, 64, 18, 56);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    refresh();
  });

  // Animated 2-frame jeweled palace fountains
  for (let f = 0; f < 2; f++) {
    const { ctx, refresh } = makeCanvas(scene, `prop_fountain_${f}`, 110, 96);
    // Marble basin
    const mg = ctx.createLinearGradient(10, 62, 100, 94);
    mg.addColorStop(0, '#e2e8f0');
    mg.addColorStop(1, '#475569');
    ctx.fillStyle = mg;
    ctx.fillRect(12, 72, 86, 18);
    ctx.fillRect(6, 66, 98, 8);
    ctx.fillRect(46, 38, 18, 30);
    ctx.fillRect(34, 34, 42, 6);

    // Glowing turquoise water pool & arcs
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(10, 65, 90, 4);
    ctx.strokeStyle = f === 0 ? '#bae6fd' : '#7dd3fc';
    ctx.lineWidth = 2.5;
    [-1, 1].forEach((dir) => {
      ctx.beginPath();
      ctx.moveTo(55, 34);
      ctx.quadraticCurveTo(55 + dir * 24, 6 + f * 5, 55 + dir * 38, 66);
      ctx.stroke();
    });
    // Center spout
    ctx.fillStyle = '#e0f2fe';
    ctx.beginPath();
    ctx.arc(55, 16 - f * 4, 4, 0, Math.PI * 2);
    ctx.fill();
    refresh();
  }

  // Desert palm trees (tall & wide)
  (['prop_palm_tall', 'prop_palm_wide'] as const).forEach((key, idx) => {
    const w = 128;
    const h = idx === 0 ? 190 : 156;
    const { ctx, refresh } = makeCanvas(scene, key, w, h);
    const topX = idx === 0 ? 68 : 58;
    const topY = 44;

    // Curved trunk
    ctx.strokeStyle = '#5c3a21';
    ctx.lineWidth = 10;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(64, h - 4);
    ctx.quadraticCurveTo(52, h * 0.55, topX, topY);
    ctx.stroke();

    // Fronds
    const angles = [-2.6, -2.0, -1.2, -0.5, 0.2, 0.8];
    angles.forEach((a, fi) => {
      const len = idx === 0 ? 46 : 54;
      const ex = topX + Math.cos(a) * len;
      const ey = topY + Math.sin(a) * len * 0.72 + 12;
      ctx.fillStyle = fi % 2 === 0 ? '#065f46' : '#047857';
      ctx.beginPath();
      ctx.moveTo(topX, topY);
      ctx.quadraticCurveTo((topX + ex) / 2, topY - 16, ex, ey);
      ctx.quadraticCurveTo((topX + ex) / 2, topY + 4, topX, topY);
      ctx.fill();
    });
    refresh();
  });
}

function drawCampaignTextures(scene: Phaser.Scene) {
  // 1. Dungeon Wall Backdrop (tileable 760x480 stone vault with arches, bars, torches)
  {
    const w = 760;
    const h = 480;
    const { ctx, refresh } = makeCanvas(scene, 'bg_dungeon_wall', w, h);

    const bg = ctx.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, '#090616');
    bg.addColorStop(0.5, '#17112b');
    bg.addColorStop(1, '#0d091c');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    // Stone brick grid
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.08)';
    ctx.lineWidth = 1.5;
    for (let row = 0; row < 12; row++) {
      const y = row * 40;
      const offset = (row % 2) * 48;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
      for (let x = offset; x < w; x += 96) {
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x, y + 40);
        ctx.stroke();
      }
    }

    // Recessed Persian dungeon archways & barred cell windows
    [130, 380, 630].forEach((ax, idx) => {
      ctx.fillStyle = '#070412';
      ctx.beginPath();
      ctx.arc(ax, 220, 62, Math.PI, 0);
      ctx.lineTo(ax + 62, 420);
      ctx.lineTo(ax - 62, 420);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = 'rgba(251, 191, 36, 0.14)';
      ctx.lineWidth = 3;
      ctx.stroke();

      // Iron prison bars inside middle arch
      if (idx === 1) {
        ctx.strokeStyle = '#334155';
        ctx.lineWidth = 4;
        for (let bx = ax - 42; bx <= ax + 42; bx += 21) {
          ctx.beginPath();
          ctx.moveTo(bx, 185);
          ctx.lineTo(bx, 420);
          ctx.stroke();
        }
      }

      // Warm flickering wall torch sconce
      const tx = ax + 95;
      const ty = 215;
      const tg = ctx.createRadialGradient(tx, ty - 14, 4, tx, ty - 14, 92);
      tg.addColorStop(0, 'rgba(251, 146, 60, 0.34)');
      tg.addColorStop(0.45, 'rgba(245, 158, 11, 0.12)');
      tg.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = tg;
      ctx.beginPath();
      ctx.arc(tx, ty - 14, 92, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#475569';
      ctx.fillRect(tx - 3, ty, 6, 26);
      ctx.fillStyle = '#f97316';
      ctx.beginPath();
      ctx.ellipse(tx, ty - 10, 8, 14, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fef08a';
      ctx.beginPath();
      ctx.ellipse(tx, ty - 8, 4, 8, 0, 0, Math.PI * 2);
      ctx.fill();
    });

    refresh();
  }

  // 2. Pressure Plates (up / pressed)
  ([
    { key: 'plate_up', h: 9, color: '#fbbf24', edge: '#b45309' },
    { key: 'plate_down', h: 4, color: '#34d399', edge: '#065f46' },
  ] as const).forEach(({ key, h, color, edge }) => {
    const { ctx, refresh } = makeCanvas(scene, key, 52, 14);
    ctx.fillStyle = edge;
    ctx.fillRect(2, 14 - h, 48, h);
    ctx.fillStyle = color;
    ctx.fillRect(4, 14 - h, 44, Math.max(2, h - 3));
    refresh();
  });

  // 3. Iron Portcullis Gate
  {
    const { ctx, refresh } = makeCanvas(scene, 'iron_gate', 36, 160);
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(2, 0, 32, 160);
    ctx.fillStyle = '#475569';
    [6, 16, 26].forEach((bx) => ctx.fillRect(bx, 0, 4, 156));
    for (let y = 18; y < 152; y += 26) {
      ctx.fillStyle = '#64748b';
      ctx.fillRect(0, y, 36, 6);
      ctx.fillStyle = '#fbbf24';
      ctx.fillRect(6, y + 1, 4, 4);
      ctx.fillRect(26, y + 1, 4, 4);
    }
    // Bottom spikes of portcullis
    ctx.fillStyle = '#94a3b8';
    [8, 18, 28].forEach((sx) => {
      ctx.beginPath();
      ctx.moveTo(sx - 4, 152);
      ctx.lineTo(sx, 160);
      ctx.lineTo(sx + 4, 152);
      ctx.fill();
    });
    refresh();
  }

  // 4. Crumbling Stone Tile
  {
    const { ctx, refresh } = makeCanvas(scene, 'crumble_tile', 104, 26);
    const g = ctx.createLinearGradient(0, 0, 0, 26);
    g.addColorStop(0, '#94a3b8');
    g.addColorStop(0.35, '#475569');
    g.addColorStop(1, '#1e293b');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 104, 24);
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(0, 0, 104, 3);
    // Cracks indicating fragility
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(22, 0);
    ctx.lineTo(28, 12);
    ctx.lineTo(20, 23);
    ctx.moveTo(56, 0);
    ctx.lineTo(50, 10);
    ctx.lineTo(62, 23);
    ctx.moveTo(82, 2);
    ctx.lineTo(78, 16);
    ctx.stroke();
    refresh();
  }

  // 5. Three Classic Potions (Red Heal, Golden MaxHP Vessel, Green Poison)
  const drawPotion = (
    key: string,
    w: number,
    h: number,
    liquidTop: string,
    liquidBot: string,
    glowCol: string,
    large: boolean
  ) => {
    const { ctx, refresh } = makeCanvas(scene, key, w, h);
    const cx = w / 2;
    const cy = h * 0.62;
    const r = large ? 14 : 11;

    const glow = ctx.createRadialGradient(cx, cy, 2, cx, cy, r + 9);
    glow.addColorStop(0, glowCol);
    glow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(cx, cy, r + 9, 0, Math.PI * 2);
    ctx.fill();

    // Bottle neck & cork
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(cx - 4, 6, 8, 10);
    ctx.fillStyle = large ? '#fbbf24' : '#92400e';
    ctx.fillRect(cx - 5, 3, 10, 5);

    // Flask body
    const lg = ctx.createLinearGradient(cx - r, cy - r, cx + r, cy + r);
    lg.addColorStop(0, liquidTop);
    lg.addColorStop(1, liquidBot);
    ctx.fillStyle = lg;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = large ? '#fde047' : 'rgba(255,255,255,0.65)';
    ctx.lineWidth = large ? 2.2 : 1.5;
    ctx.stroke();

    // Specular glint
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    ctx.beginPath();
    ctx.arc(cx - r * 0.35, cy - r * 0.35, 3, 0, Math.PI * 2);
    ctx.fill();

    refresh();
  };

  drawPotion('potion_heal', 38, 44, '#fb7185', '#be123c', 'rgba(244,63,94,0.45)', false);
  drawPotion('potion_maxhp', 46, 52, '#fef08a', '#d97706', 'rgba(251,191,36,0.65)', true);
  drawPotion('potion_poison', 38, 44, '#4ade80', '#15803d', 'rgba(34,197,94,0.45)', false);

  // 6. Sword Pedestal (Level 2 story pickup)
  {
    const { ctx, refresh } = makeCanvas(scene, 'sword_pedestal', 56, 66);
    // Stone base
    ctx.fillStyle = '#334155';
    ctx.fillRect(10, 48, 36, 16);
    ctx.fillStyle = '#64748b';
    ctx.fillRect(6, 44, 44, 6);

    // Aura glow
    const g = ctx.createRadialGradient(28, 24, 3, 28, 24, 26);
    g.addColorStop(0, 'rgba(125, 211, 252, 0.55)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(28, 24, 26, 0, Math.PI * 2);
    ctx.fill();

    // Gleaming Royal Sword stuck upright
    ctx.fillStyle = '#e2e8f0';
    ctx.beginPath();
    ctx.moveTo(28, 4);
    ctx.lineTo(32, 34);
    ctx.lineTo(24, 34);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#fbbf24';
    ctx.fillRect(18, 33, 20, 4);
    ctx.fillStyle = '#78350f';
    ctx.fillRect(26, 37, 4, 8);
    refresh();
  }

  // 7. Cute White Mouse Helper (2 frames)
  for (let f = 0; f < 2; f++) {
    const { ctx, refresh } = makeCanvas(scene, `white_mouse_${f}`, 38, 24);
    // Tail
    ctx.strokeStyle = '#fda4af';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(10, 16);
    ctx.quadraticCurveTo(3, f === 0 ? 8 : 18, 1, f === 0 ? 12 : 10);
    ctx.stroke();
    // Body
    ctx.fillStyle = '#f8fafc';
    ctx.beginPath();
    ctx.ellipse(20, 15, 10, 6.5, 0, 0, Math.PI * 2);
    ctx.fill();
    // Ear
    ctx.fillStyle = '#fecdd3';
    ctx.beginPath();
    ctx.arc(23, 8, 4, 0, Math.PI * 2);
    ctx.fill();
    // Eye & pink nose
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(27, 13, 1.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fb7185';
    ctx.beginPath();
    ctx.arc(31, 15, 1.8, 0, Math.PI * 2);
    ctx.fill();
    // Tiny paws
    ctx.fillStyle = '#e2e8f0';
    ctx.fillRect(14 + (f === 0 ? 0 : 2), 19, 4, 3);
    ctx.fillRect(23 - (f === 0 ? 0 : 2), 19, 4, 3);
    refresh();
  }

  // 8. Exit Gate Portal (closed & open)
  ([false, true] as const).forEach((open) => {
    const key = open ? 'exit_gate_open' : 'exit_gate_closed';
    const { ctx, refresh } = makeCanvas(scene, key, 88, 132);
    // Ornate stone archway
    ctx.fillStyle = '#334155';
    ctx.beginPath();
    ctx.arc(44, 46, 42, Math.PI, 0);
    ctx.lineTo(86, 132);
    ctx.lineTo(2, 132);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 3;
    ctx.stroke();

    // Inner portal
    if (open) {
      const pg = ctx.createRadialGradient(44, 80, 6, 44, 80, 56);
      pg.addColorStop(0, '#fef08a');
      pg.addColorStop(0.5, '#38bdf8');
      pg.addColorStop(1, '#1e1b4b');
      ctx.fillStyle = pg;
    } else {
      ctx.fillStyle = '#090514';
    }
    ctx.beginPath();
    ctx.arc(44, 48, 30, Math.PI, 0);
    ctx.lineTo(74, 132);
    ctx.lineTo(14, 132);
    ctx.closePath();
    ctx.fill();

    if (!open) {
      // Heavy wooden/iron doors + keyhole
      ctx.strokeStyle = '#b45309';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(44, 20);
      ctx.lineTo(44, 132);
      ctx.stroke();
      ctx.fillStyle = '#fbbf24';
      ctx.beginPath();
      ctx.arc(44, 82, 5, 0, Math.PI * 2);
      ctx.fill();
    }
    refresh();
  });

  // 9. Retracted Spikes slot
  {
    const { ctx, refresh } = makeCanvas(scene, 'spikes_retracted', 48, 24);
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(0, 20, 48, 4);
    ctx.fillStyle = '#64748b';
    for (let x = 6; x < 48; x += 12) {
      ctx.fillRect(x, 18, 4, 4);
    }
    refresh();
  }

  // 10. 12 Distinct Chapter Biome Backdrops (bg_chapter_1..12)
  const chapterPalettes: {
    id: number;
    top: string;
    mid: string;
    bot: string;
    arch: string;
    flame: string;
    openSky?: boolean;
    water?: boolean;
    mirror?: boolean;
    gears?: boolean;
    eclipse?: boolean;
  }[] = [
    { id: 1, top: '#090616', mid: '#17112b', bot: '#0d091c', arch: 'rgba(251,191,36,0.16)', flame: '#f97316' },
    { id: 2, top: '#061522', mid: '#0b2538', bot: '#071b29', arch: 'rgba(56,189,248,0.22)', flame: '#38bdf8', water: true },
    { id: 3, top: '#13081c', mid: '#211030', bot: '#12081b', arch: 'rgba(226,232,240,0.2)', flame: '#a855f7' },
    { id: 4, top: '#0c102e', mid: '#1b1b4a', bot: '#261428', arch: 'rgba(251,146,60,0.24)', flame: '#fb923c', openSky: true },
    { id: 5, top: '#0a0b2a', mid: '#171a52', bot: '#100c36', arch: 'rgba(168,85,247,0.32)', flame: '#c084fc', mirror: true },
    { id: 6, top: '#1e0814', mid: '#350f22', bot: '#1d0812', arch: 'rgba(251,113,133,0.26)', flame: '#f43f5e' },
    { id: 7, top: '#081b21', mid: '#112f38', bot: '#17222b', arch: 'rgba(45,212,191,0.26)', flame: '#2dd4bf', gears: true },
    { id: 8, top: '#041b17', mid: '#093129', bot: '#052019', arch: 'rgba(52,211,153,0.28)', flame: '#34d399', openSky: true },
    { id: 9, top: '#060726', mid: '#11164a', bot: '#090b29', arch: 'rgba(129,140,248,0.3)', flame: '#818cf8', openSky: true, mirror: true },
    { id: 10, top: '#140c26', mid: '#271947', bot: '#160d2b', arch: 'rgba(251,191,36,0.3)', flame: '#fbbf24', openSky: true, gears: true },
    { id: 11, top: '#0b0518', mid: '#1c0b33', bot: '#120722', arch: 'rgba(192,132,252,0.28)', flame: '#c084fc' },
    { id: 12, top: '#1c0510', mid: '#38091a', bot: '#1a060e', arch: 'rgba(248,113,113,0.34)', flame: '#ef4444', openSky: true, eclipse: true },
  ];

  chapterPalettes.forEach((cp) => {
    const w = 760;
    const h = 480;
    const { ctx, refresh } = makeCanvas(scene, `bg_chapter_${cp.id}`, w, h);

    const bg = ctx.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, cp.top);
    bg.addColorStop(0.55, cp.mid);
    bg.addColorStop(1, cp.bot);
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    if (cp.openSky) {
      for (let i = 0; i < 42; i++) {
        ctx.fillStyle = i % 3 === 0 ? '#fde68a' : '#e0f2fe';
        ctx.globalAlpha = 0.25 + (i % 5) * 0.12;
        ctx.fillRect((i * 73) % w, (i * 41) % 210, 2, 2);
      }
      ctx.globalAlpha = 1;
    } else {
      ctx.strokeStyle = 'rgba(255,255,255,0.06)';
      ctx.lineWidth = 1.5;
      for (let row = 0; row < 12; row++) {
        const y = row * 40;
        const offset = (row % 2) * 48;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
        for (let x = offset; x < w; x += 96) {
          ctx.beginPath();
          ctx.moveTo(x, y);
          ctx.lineTo(x, y + 40);
          ctx.stroke();
        }
      }
    }

    if (cp.eclipse) {
      ctx.fillStyle = 'rgba(239, 68, 68, 0.22)';
      ctx.beginPath();
      ctx.arc(380, 115, 64, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#09030a';
      ctx.beginPath();
      ctx.arc(386, 112, 46, 0, Math.PI * 2);
      ctx.fill();
    }

    [130, 380, 630].forEach((ax) => {
      ctx.fillStyle = cp.openSky ? 'rgba(9, 6, 22, 0.55)' : '#070412';
      ctx.beginPath();
      ctx.arc(ax, 235, 58, Math.PI, 0);
      ctx.lineTo(ax + 58, 430);
      ctx.lineTo(ax - 58, 430);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = cp.arch;
      ctx.lineWidth = 3;
      ctx.stroke();

      if (cp.mirror) {
        const mg = ctx.createLinearGradient(ax - 40, 200, ax + 40, 400);
        mg.addColorStop(0, 'rgba(125,211,252,0.22)');
        mg.addColorStop(0.5, 'rgba(192,132,252,0.12)');
        mg.addColorStop(1, 'rgba(15,23,42,0.35)');
        ctx.fillStyle = mg;
        ctx.fillRect(ax - 38, 220, 76, 190);
      }

      if (cp.gears) {
        ctx.strokeStyle = 'rgba(251, 191, 36, 0.2)';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(ax, 290, 34, 0, Math.PI * 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(ax, 290, 14, 0, Math.PI * 2);
        ctx.stroke();
      }

      const tx = ax + 92;
      const ty = 225;
      const tg = ctx.createRadialGradient(tx, ty - 14, 4, tx, ty - 14, 82);
      tg.addColorStop(0, cp.arch);
      tg.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = tg;
      ctx.beginPath();
      ctx.arc(tx, ty - 14, 82, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#475569';
      ctx.fillRect(tx - 3, ty, 6, 24);
      ctx.fillStyle = cp.flame;
      ctx.beginPath();
      ctx.ellipse(tx, ty - 10, 7, 13, 0, 0, Math.PI * 2);
      ctx.fill();
    });

    if (cp.water) {
      const wg = ctx.createLinearGradient(0, 420, 0, 480);
      wg.addColorStop(0, 'rgba(56,189,248,0.26)');
      wg.addColorStop(1, 'rgba(14,116,144,0.45)');
      ctx.fillStyle = wg;
      ctx.fillRect(0, 420, w, 60);
    }

    refresh();
  });

  // 11. Resurrecting Skeleton (4 walk frames + bone pile)
  for (let f = 0; f < 4; f++) {
    const { ctx, refresh } = makeCanvas(scene, `skeleton_${f}`, 84, 96);
    const cx = 42;
    const cy = 54;
    const ls = Math.sin((f / 4) * Math.PI * 2) * 7;

    // Legs
    ctx.strokeStyle = '#f1f5f9';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(cx - 5, cy + 12);
    ctx.lineTo(cx - 7, cy + 34 + ls);
    ctx.moveTo(cx + 5, cy + 12);
    ctx.lineTo(cx + 7, cy + 34 - ls);
    ctx.stroke();

    // Ribcage
    ctx.fillStyle = '#e2e8f0';
    ctx.fillRect(cx - 9, cy - 12, 18, 22);
    ctx.fillStyle = '#0f172a';
    for (let r = -6; r <= 4; r += 5) {
      ctx.fillRect(cx - 6, cy + r, 12, 2);
    }

    // Skull
    ctx.fillStyle = '#f8fafc';
    ctx.beginPath();
    ctx.arc(cx, cy - 22, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f43f5e';
    ctx.fillRect(cx + 2, cy - 24, 4, 3);
    ctx.fillRect(cx - 4, cy - 24, 4, 3);

    // Bone scimitar
    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(cx + 10, cy - 2);
    ctx.lineTo(cx + 28, cy - 18);
    ctx.stroke();
    refresh();
  }
  {
    const { ctx, refresh } = makeCanvas(scene, 'skeleton_pile', 84, 40);
    ctx.fillStyle = '#e2e8f0';
    ctx.beginPath();
    ctx.ellipse(42, 30, 22, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(32, 22, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#334155';
    ctx.fillRect(29, 20, 3, 3);
    ctx.fillRect(34, 20, 3, 3);
    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(42, 28);
    ctx.lineTo(62, 18);
    ctx.stroke();
    refresh();
  }

  // 12. Dark Shadow Twin (2 frames)
  for (let f = 0; f < 2; f++) {
    const { ctx, refresh } = makeCanvas(scene, `shadow_twin_${f}`, 92, 104);
    const cx = 46;
    const cy = 56;
    const bob = f === 0 ? 0 : -2;
    ctx.fillStyle = 'rgba(168, 85, 247, 0.25)';
    ctx.beginPath();
    ctx.ellipse(cx, cy, 24, 42, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#090314';
    ctx.fillRect(cx - 12, cy - 16 + bob, 24, 34);
    ctx.fillRect(cx - 9, cy + 16, 7, 22);
    ctx.fillRect(cx + 2, cy + 16, 7, 22);
    ctx.fillRect(cx - 10, cy - 38 + bob, 20, 20);
    ctx.strokeStyle = '#a855f7';
    ctx.lineWidth = 2;
    ctx.strokeRect(cx - 12, cy - 16 + bob, 24, 34);
    // Glowing magenta eyes
    ctx.fillStyle = '#e879f9';
    ctx.fillRect(cx + 1, cy - 30 + bob, 5, 3);
    ctx.fillRect(cx - 6, cy - 30 + bob, 4, 3);
    // Dark blade
    ctx.fillStyle = '#c084fc';
    ctx.fillRect(cx + 13, cy - 28 + bob, 4, 32);
    refresh();
  }

  // 13. Fat Master Guard Boss (2 frames)
  for (let f = 0; f < 2; f++) {
    const { ctx, refresh } = makeCanvas(scene, `fat_guard_${f}`, 110, 114);
    const cx = 55;
    const cy = 62;
    ctx.fillStyle = '#581c87';
    ctx.beginPath();
    ctx.ellipse(cx, cy, 26, 28, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fbbf24';
    ctx.fillRect(cx - 24, cy + 4, 48, 6);
    // Boots
    ctx.fillStyle = '#78350f';
    ctx.fillRect(cx - 16, cy + 26, 12, 18);
    ctx.fillRect(cx + 4, cy + 26, 12, 18);
    // Head + Turban
    ctx.fillStyle = '#fed7aa';
    ctx.beginPath();
    ctx.arc(cx, cy - 30, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#be123c';
    ctx.beginPath();
    ctx.ellipse(cx, cy - 40, 16, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fde047';
    ctx.beginPath();
    ctx.arc(cx, cy - 42, 4, 0, Math.PI * 2);
    ctx.fill();
    // Heavy Tower Shield in front + Scimitar
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(cx - 32, cy - 20 + f * 2, 10, 42);
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 2;
    ctx.strokeRect(cx - 32, cy - 20 + f * 2, 10, 42);
    ctx.fillStyle = '#e2e8f0';
    ctx.fillRect(cx + 20, cy - 30 - f * 4, 5, 36);
    refresh();
  }

  // 14. Grand Vizier Jaffar Boss (2 frames)
  for (let f = 0; f < 2; f++) {
    const { ctx, refresh } = makeCanvas(scene, `jaffar_${f}`, 104, 116);
    const cx = 52;
    const cy = 64;
    const bob = f === 0 ? 0 : -2;
    // Flowing crimson-black robe
    ctx.fillStyle = '#1e081c';
    ctx.beginPath();
    ctx.moveTo(cx - 20, cy + 42);
    ctx.lineTo(cx - 12, cy - 16 + bob);
    ctx.lineTo(cx + 12, cy - 16 + bob);
    ctx.lineTo(cx + 22, cy + 42);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#e11d48';
    ctx.lineWidth = 2.5;
    ctx.stroke();

    // Face & beard
    ctx.fillStyle = '#fed7aa';
    ctx.beginPath();
    ctx.arc(cx, cy - 26 + bob, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.moveTo(cx - 4, cy - 20 + bob);
    ctx.lineTo(cx, cy - 8 + bob);
    ctx.lineTo(cx + 4, cy - 20 + bob);
    ctx.fill();
    // Tall Vizier Turban with ruby gem
    ctx.fillStyle = '#090414';
    ctx.beginPath();
    ctx.ellipse(cx, cy - 38 + bob, 14, 11, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f43f5e';
    ctx.beginPath();
    ctx.arc(cx, cy - 39 + bob, 3.5, 0, Math.PI * 2);
    ctx.fill();
    // Glowing Serpent Staff
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(cx + 18, cy + 38);
    ctx.lineTo(cx + 20, cy - 36 + bob);
    ctx.stroke();
    ctx.fillStyle = '#f43f5e';
    ctx.beginPath();
    ctx.arc(cx + 20, cy - 40 + bob, 6, 0, Math.PI * 2);
    ctx.fill();
    refresh();
  }

  // 15. Guillotine Blades (open & closed)
  ([false, true] as const).forEach((closed) => {
    const { ctx, refresh } = makeCanvas(scene, closed ? 'guillotine_closed' : 'guillotine_open', 46, 130);
    ctx.fillStyle = '#334155';
    ctx.fillRect(19, 0, 8, 130);
    ctx.fillStyle = '#94a3b8';
    if (closed) {
      // Blades snapped together in middle
      ctx.beginPath();
      ctx.moveTo(2, 22);
      ctx.lineTo(23, 66);
      ctx.lineTo(2, 112);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(44, 22);
      ctx.lineTo(23, 66);
      ctx.lineTo(44, 112);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(21, 56, 4, 20);
    } else {
      // Blades open along sides
      ctx.fillRect(2, 20, 8, 92);
      ctx.fillRect(36, 20, 8, 92);
    }
    refresh();
  });

  // 16. Arrow Wall Target (normal & hit)
  ([false, true] as const).forEach((hit) => {
    const { ctx, refresh } = makeCanvas(scene, hit ? 'arrow_target_hit' : 'arrow_target', 34, 48);
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(4, 4, 26, 40);
    ctx.strokeStyle = hit ? '#34d399' : '#fbbf24';
    ctx.lineWidth = 2.5;
    ctx.strokeRect(4, 4, 26, 40);
    ctx.fillStyle = hit ? '#34d399' : '#f43f5e';
    ctx.beginPath();
    ctx.arc(17, 24, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(17, 24, 3.5, 0, Math.PI * 2);
    ctx.fill();
    refresh();
  });

  // 17. Magic Mirror, Invisible Bridge Slab, Relic Scroll, Torch Hint
  {
    const { ctx, refresh } = makeCanvas(scene, 'magic_mirror', 64, 116);
    ctx.fillStyle = '#fbbf24';
    ctx.beginPath();
    ctx.ellipse(32, 58, 28, 52, 0, 0, Math.PI * 2);
    ctx.fill();
    const mg = ctx.createLinearGradient(10, 12, 54, 104);
    mg.addColorStop(0, '#bae6fd');
    mg.addColorStop(0.5, '#818cf8');
    mg.addColorStop(1, '#312e81');
    ctx.fillStyle = mg;
    ctx.beginPath();
    ctx.ellipse(32, 58, 22, 46, 0, 0, Math.PI * 2);
    ctx.fill();
    refresh();
  }
  {
    const { ctx, refresh } = makeCanvas(scene, 'invisible_bridge', 110, 24);
    const bg = ctx.createLinearGradient(0, 0, 110, 0);
    bg.addColorStop(0, 'rgba(125,211,252,0.12)');
    bg.addColorStop(0.5, 'rgba(224,242,254,0.55)');
    bg.addColorStop(1, 'rgba(125,211,252,0.12)');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 2, 110, 16);
    ctx.fillStyle = '#e0f2fe';
    ctx.fillRect(0, 2, 110, 2);
    refresh();
  }
  {
    const { ctx, refresh } = makeCanvas(scene, 'relic_scroll', 44, 48);
    const rg = ctx.createRadialGradient(22, 24, 3, 22, 24, 22);
    rg.addColorStop(0, 'rgba(251, 191, 36, 0.7)');
    rg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = rg;
    ctx.beginPath();
    ctx.arc(22, 24, 22, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fef3c7';
    ctx.fillRect(10, 10, 24, 28);
    ctx.fillStyle = '#d97706';
    ctx.fillRect(8, 8, 28, 5);
    ctx.fillRect(8, 35, 28, 5);
    ctx.fillStyle = '#38bdf8';
    ctx.beginPath();
    ctx.arc(22, 24, 4.5, 0, Math.PI * 2);
    ctx.fill();
    refresh();
  }
  {
    const { ctx, refresh } = makeCanvas(scene, 'torch_hint', 28, 44);
    ctx.fillStyle = '#475569';
    ctx.fillRect(12, 18, 4, 22);
    ctx.fillStyle = '#facc15';
    ctx.beginPath();
    ctx.ellipse(14, 12, 7, 11, 0, 0, Math.PI * 2);
    ctx.fill();
    refresh();
  }

  // 18. Gate Key Badges (Bronze / Silver / Gold)
  ([
    { type: 'bronze', fill: '#ea580c', rim: '#fed7aa' },
    { type: 'silver', fill: '#cbd5e1', rim: '#ffffff' },
    { type: 'gold', fill: '#facc15', rim: '#fef08a' },
  ] as const).forEach(({ type, fill, rim }) => {
    const { ctx, refresh } = makeCanvas(scene, `gate_key_${type}`, 36, 36);
    ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
    ctx.beginPath();
    ctx.arc(18, 18, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = rim;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.arc(14, 18, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(18, 16, 10, 4);
    ctx.fillRect(24, 19, 3, 4);
    refresh();
  });

  // 19. Secret Cracked Wall, Wall Dart Shooter, Poison Dart & Crushing Stone Press
  {
    const { ctx, refresh } = makeCanvas(scene, 'secret_wall', 38, 128);
    ctx.fillStyle = '#31234a';
    ctx.fillRect(0, 0, 38, 128);
    for (let row = 0; row < 6; row++) {
      const y = row * 21;
      ctx.fillStyle = row % 2 === 0 ? '#423163' : '#3a2a58';
      ctx.fillRect(2, y + 2, 34, 18);
      ctx.fillStyle = 'rgba(255,255,255,0.08)';
      ctx.fillRect(2, y + 2, 34, 2);
    }
    // Tell-tale golden crack hairline hinting at secret chamber behind
    ctx.strokeStyle = 'rgba(251, 191, 36, 0.72)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(19, 10);
    ctx.lineTo(14, 38);
    ctx.lineTo(24, 66);
    ctx.lineTo(15, 96);
    ctx.lineTo(21, 118);
    ctx.stroke();
    refresh();
  }
  {
    const { ctx, refresh } = makeCanvas(scene, 'dart_shooter', 34, 30);
    ctx.fillStyle = '#475569';
    ctx.fillRect(2, 2, 30, 26);
    ctx.strokeStyle = '#d97706';
    ctx.lineWidth = 2;
    ctx.strokeRect(2, 2, 30, 26);
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(17, 15, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#10b981';
    ctx.beginPath();
    ctx.arc(17, 15, 2.5, 0, Math.PI * 2);
    ctx.fill();
    refresh();
  }
  {
    const { ctx, refresh } = makeCanvas(scene, 'poison_dart', 28, 8);
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(2, 3, 18, 2);
    ctx.fillStyle = '#10b981';
    ctx.beginPath();
    ctx.moveTo(20, 1);
    ctx.lineTo(28, 4);
    ctx.lineTo(20, 7);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#f43f5e';
    ctx.fillRect(0, 1, 4, 6);
    refresh();
  }
  {
    const { ctx, refresh } = makeCanvas(scene, 'stone_press', 78, 110);
    const pg = ctx.createLinearGradient(0, 0, 78, 110);
    pg.addColorStop(0, '#475569');
    pg.addColorStop(0.5, '#334155');
    pg.addColorStop(1, '#1e293b');
    ctx.fillStyle = pg;
    ctx.fillRect(4, 0, 70, 96);
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 2;
    ctx.strokeRect(4, 2, 70, 94);
    // Gold rune band
    ctx.fillStyle = '#d97706';
    ctx.fillRect(10, 44, 58, 6);
    // Heavy iron crushing teeth at bottom
    ctx.fillStyle = '#cbd5e1';
    for (let i = 0; i < 4; i++) {
      const tx = 10 + i * 16;
      ctx.beginPath();
      ctx.moveTo(tx, 96);
      ctx.lineTo(tx + 6, 110);
      ctx.lineTo(tx + 12, 96);
      ctx.closePath();
      ctx.fill();
    }
    refresh();
  }

  // 20. Enterable Secret Chamber Archways & Warm Interior Sanctuary Backdrop
  (['secret_arch_open', 'secret_arch_exit'] as const).forEach((archKey) => {
    const isExit = archKey === 'secret_arch_exit';
    const { ctx, refresh } = makeCanvas(scene, archKey, 88, 122);
    // Stone arch frame
    const sg = ctx.createLinearGradient(0, 0, 88, 122);
    sg.addColorStop(0, '#64748b');
    sg.addColorStop(0.5, '#334155');
    sg.addColorStop(1, '#1e293b');
    ctx.fillStyle = sg;
    ctx.beginPath();
    ctx.moveTo(4, 122);
    ctx.lineTo(4, 48);
    ctx.arc(44, 48, 40, Math.PI, 0, false);
    ctx.lineTo(84, 122);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = isExit ? '#38bdf8' : '#fbbf24';
    ctx.lineWidth = 2.5;
    ctx.stroke();

    // Inner dark sanctuary depth + warm lantern invitation glow
    const dg = ctx.createRadialGradient(44, 82, 4, 44, 72, 46);
    dg.addColorStop(0, isExit ? 'rgba(56, 189, 248, 0.55)' : 'rgba(251, 191, 36, 0.42)');
    dg.addColorStop(0.65, '#120826');
    dg.addColorStop(1, '#05020d');
    ctx.fillStyle = dg;
    ctx.beginPath();
    ctx.moveTo(16, 122);
    ctx.lineTo(16, 52);
    ctx.arc(44, 52, 28, Math.PI, 0, false);
    ctx.lineTo(72, 122);
    ctx.closePath();
    ctx.fill();

    // Carved Persian keystone at apex
    drawFacetedGem(
      ctx,
      44,
      16,
      5.5,
      isExit ? '#e0f2fe' : '#fef08a',
      isExit ? '#38bdf8' : '#f59e0b',
      isExit ? '#0369a1' : '#92400e',
      isExit ? 'rgba(56,189,248,0.6)' : 'rgba(251,191,36,0.6)'
    );
    refresh();
  });

  {
    const { ctx, refresh } = makeCanvas(scene, 'secret_room_wall', 480, 480);
    const bg = ctx.createLinearGradient(0, 0, 0, 480);
    bg.addColorStop(0, '#170c2e');
    bg.addColorStop(0.55, '#2b1647');
    bg.addColorStop(1, '#120722');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 480, 480);

    // Seamless sandstone block masonry
    for (let row = 0; row < 12; row++) {
      const y = row * 40;
      const off = (row % 2) * 32;
      for (let x = -32; x < 480; x += 64) {
        ctx.fillStyle = 'rgba(251, 191, 36, 0.055)';
        ctx.fillRect(x + off + 2, y + 2, 60, 36);
        ctx.strokeStyle = 'rgba(12, 5, 24, 0.6)';
        ctx.lineWidth = 2;
        ctx.strokeRect(x + off + 1, y + 1, 62, 38);
      }
    }

    // Upper carved golden frieze border
    ctx.fillStyle = '#24123f';
    ctx.fillRect(0, 0, 480, 38);
    ctx.fillStyle = 'rgba(251, 191, 36, 0.35)';
    ctx.fillRect(0, 34, 480, 4);
    for (let x = 12; x < 480; x += 32) {
      ctx.fillStyle = 'rgba(251, 191, 36, 0.25)';
      ctx.fillRect(x, 10, 12, 14);
    }

    // Recessed pointed Persian arched niches
    [110, 370].forEach((ax) => {
      ctx.fillStyle = 'rgba(10, 4, 22, 0.55)';
      ctx.beginPath();
      ctx.moveTo(ax - 36, 460);
      ctx.lineTo(ax - 36, 175);
      ctx.quadraticCurveTo(ax - 36, 125, ax, 105);
      ctx.quadraticCurveTo(ax + 36, 125, ax + 36, 175);
      ctx.lineTo(ax + 36, 460);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = 'rgba(251, 191, 36, 0.32)';
      ctx.lineWidth = 2;
      ctx.stroke();
    });

    // Ornate Persian tapestry alcove panel in center
    ctx.fillStyle = 'rgba(190, 18, 60, 0.36)';
    ctx.fillRect(195, 92, 90, 240);
    ctx.strokeStyle = 'rgba(251, 191, 36, 0.58)';
    ctx.lineWidth = 3;
    ctx.strokeRect(195, 92, 90, 240);
    ctx.fillStyle = 'rgba(251, 191, 36, 0.25)';
    ctx.fillRect(236, 112, 8, 200);
    refresh();
  }

  {
    const { ctx, refresh } = makeCanvas(scene, 'secret_crystal', 36, 36);
    drawFacetedGem(ctx, 18, 18, 12, '#e0f2fe', '#38bdf8', '#0369a1', 'rgba(56,189,248,0.75)');
    refresh();
  }

  // 21. Secret Chamber Architectural Columns, Decorations & Breakable Amphoras
  {
    const { ctx, refresh } = makeCanvas(scene, 'secret_pillar', 52, 460);
    const pg = ctx.createLinearGradient(0, 0, 52, 0);
    pg.addColorStop(0, '#1e293b');
    pg.addColorStop(0.5, '#475569');
    pg.addColorStop(1, '#0f172a');
    ctx.fillStyle = pg;
    ctx.fillRect(8, 22, 36, 418);
    // Fluted grooves
    ctx.strokeStyle = 'rgba(15, 23, 42, 0.55)';
    ctx.lineWidth = 2;
    [18, 26, 34].forEach((gx) => {
      ctx.beginPath();
      ctx.moveTo(gx, 32);
      ctx.lineTo(gx, 430);
      ctx.stroke();
    });
    // Capital & plinth
    ctx.fillStyle = '#b45309';
    ctx.fillRect(2, 0, 48, 24);
    ctx.fillRect(2, 436, 48, 24);
    ctx.fillStyle = '#fbbf24';
    ctx.fillRect(4, 22, 44, 4);
    ctx.fillRect(4, 432, 44, 4);
    refresh();
  }

  {
    const { ctx, refresh } = makeCanvas(scene, 'prop_brazier', 56, 74);
    // Tripod legs
    ctx.strokeStyle = '#78350f';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(14, 70);
    ctx.lineTo(22, 42);
    ctx.moveTo(42, 70);
    ctx.lineTo(34, 42);
    ctx.moveTo(28, 70);
    ctx.lineTo(28, 42);
    ctx.stroke();
    // Bronze bowl
    const bg = ctx.createLinearGradient(8, 28, 48, 44);
    bg.addColorStop(0, '#fbbf24');
    bg.addColorStop(1, '#92400e');
    ctx.fillStyle = bg;
    ctx.beginPath();
    ctx.moveTo(8, 30);
    ctx.lineTo(48, 30);
    ctx.quadraticCurveTo(42, 46, 28, 46);
    ctx.quadraticCurveTo(14, 46, 8, 30);
    ctx.fill();
    // Glowing flame
    const fg = ctx.createRadialGradient(28, 22, 2, 28, 22, 18);
    fg.addColorStop(0, '#fef9c3');
    fg.addColorStop(0.5, '#f97316');
    fg.addColorStop(1, 'rgba(239, 68, 68, 0)');
    ctx.fillStyle = fg;
    ctx.beginPath();
    ctx.arc(28, 22, 18, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fde047';
    ctx.beginPath();
    ctx.moveTo(20, 30);
    ctx.quadraticCurveTo(28, 6, 36, 30);
    ctx.fill();
    refresh();
  }

  {
    const { ctx, refresh } = makeCanvas(scene, 'prop_carpet', 260, 14);
    ctx.fillStyle = '#9f1239';
    ctx.fillRect(10, 2, 240, 10);
    ctx.fillStyle = '#fbbf24';
    ctx.fillRect(10, 2, 240, 2.5);
    ctx.fillRect(10, 9.5, 240, 2.5);
    for (let x = 22; x < 245; x += 26) {
      ctx.fillStyle = '#fde047';
      ctx.fillRect(x, 5, 10, 4);
    }
    // Tassels
    ctx.fillStyle = '#fef08a';
    for (let y = 2; y <= 10; y += 3) {
      ctx.fillRect(2, y, 8, 2);
      ctx.fillRect(250, y, 8, 2);
    }
    refresh();
  }

  {
    const { ctx, refresh } = makeCanvas(scene, 'prop_statue', 58, 114);
    // Stone pedestal
    ctx.fillStyle = '#334155';
    ctx.fillRect(12, 68, 34, 44);
    ctx.fillStyle = '#64748b';
    ctx.fillRect(8, 64, 42, 8);
    ctx.fillRect(8, 106, 42, 8);
    // Golden Persian falcon statue
    const sg = ctx.createLinearGradient(16, 12, 42, 64);
    sg.addColorStop(0, '#fef08a');
    sg.addColorStop(0.5, '#f59e0b');
    sg.addColorStop(1, '#92400e');
    ctx.fillStyle = sg;
    ctx.beginPath();
    ctx.ellipse(29, 44, 11, 18, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(29, 22, 8.5, 0, Math.PI * 2);
    ctx.fill();
    // Wings & beak
    ctx.beginPath();
    ctx.moveTo(19, 36);
    ctx.lineTo(10, 56);
    ctx.lineTo(22, 54);
    ctx.moveTo(39, 36);
    ctx.lineTo(48, 56);
    ctx.lineTo(36, 54);
    ctx.fill();
    ctx.fillStyle = '#38bdf8';
    ctx.beginPath();
    ctx.arc(29, 40, 3, 0, Math.PI * 2);
    ctx.fill();
    refresh();
  }

  {
    const { ctx, refresh } = makeCanvas(scene, 'prop_weapon_rack', 76, 88);
    // Wooden frame
    ctx.fillStyle = '#78350f';
    ctx.fillRect(10, 14, 6, 74);
    ctx.fillRect(60, 14, 6, 74);
    ctx.fillRect(6, 30, 64, 6);
    ctx.fillRect(6, 62, 64, 6);
    // Spears & scimitars
    [22, 38, 54].forEach((wx, i) => {
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(wx - 1.5, 16, 3, 56);
      ctx.fillStyle = i === 1 ? '#fbbf24' : '#94a3b8';
      ctx.beginPath();
      ctx.moveTo(wx - 5, 18);
      ctx.lineTo(wx, 4);
      ctx.lineTo(wx + 5, 18);
      ctx.closePath();
      ctx.fill();
    });
    refresh();
  }

  (['secret_vase', 'secret_vase_gold'] as const).forEach((vKey) => {
    const isGold = vKey === 'secret_vase_gold';
    const { ctx, refresh } = makeCanvas(scene, vKey, 38, 50);
    const vg = ctx.createLinearGradient(8, 8, 30, 48);
    vg.addColorStop(0, isGold ? '#fef08a' : '#2dd4bf');
    vg.addColorStop(0.5, isGold ? '#d97706' : '#0f766e');
    vg.addColorStop(1, isGold ? '#78350f' : '#134e4a');
    ctx.fillStyle = vg;
    ctx.beginPath();
    ctx.ellipse(19, 32, 12, 15, 0, 0, Math.PI * 2);
    ctx.fill();
    // Neck & rim
    ctx.fillRect(14, 10, 10, 10);
    ctx.fillStyle = '#fbbf24';
    ctx.fillRect(11, 7, 16, 4);
    ctx.fillRect(8, 29, 22, 3.5);
    // Handles
    ctx.strokeStyle = isGold ? '#fbbf24' : '#5eead4';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(10, 21, 4, Math.PI * 0.5, Math.PI * 1.5);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(28, 21, 4, -Math.PI * 0.5, Math.PI * 0.5);
    ctx.stroke();
    refresh();
  });

  // 22. Critter Enemies (Desert Cobra, Scorpion, Web Spider, Dungeon Rat)
  for (let f = 0; f < 2; f++) {
    // Snake / Cobra
    {
      const { ctx, refresh } = makeCanvas(scene, `critter_snake_${f}`, 52, 42);
      const lift = f === 0 ? 0 : 3;
      ctx.fillStyle = 'rgba(0,0,0,0.35)';
      ctx.beginPath();
      ctx.ellipse(26, 38, 16, 3.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#10b981';
      ctx.lineWidth = 6;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(8, 34);
      ctx.quadraticCurveTo(18, 28 + lift, 26, 34);
      ctx.quadraticCurveTo(35, 36, 38, 18 - lift);
      ctx.stroke();
      // Flared cobra hood
      ctx.fillStyle = '#047857';
      ctx.beginPath();
      ctx.ellipse(39, 15 - lift, 7.5, 9, 0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fbbf24';
      ctx.beginPath();
      ctx.arc(42, 13 - lift, 2, 0, Math.PI * 2);
      ctx.fill();
      // Forked red tongue
      ctx.strokeStyle = '#f43f5e';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(45, 16 - lift);
      ctx.lineTo(50, 15 - lift);
      ctx.stroke();
      refresh();
    }

    // Scorpion
    {
      const { ctx, refresh } = makeCanvas(scene, `critter_scorpion_${f}`, 54, 42);
      const legShift = f === 0 ? -2 : 2;
      ctx.fillStyle = 'rgba(0,0,0,0.35)';
      ctx.beginPath();
      ctx.ellipse(27, 38, 17, 3.5, 0, 0, Math.PI * 2);
      ctx.fill();
      // Legs
      ctx.strokeStyle = '#92400e';
      ctx.lineWidth = 2.2;
      [18, 25, 32].forEach((lx) => {
        ctx.beginPath();
        ctx.moveTo(lx, 29);
        ctx.lineTo(lx - 4 + legShift, 37);
        ctx.stroke();
      });
      // Segmented chitin body
      ctx.fillStyle = '#d97706';
      ctx.beginPath();
      ctx.ellipse(26, 27, 13, 6.5, 0, 0, Math.PI * 2);
      ctx.fill();
      // Curved stinger tail
      ctx.strokeStyle = '#b45309';
      ctx.lineWidth = 4.2;
      ctx.beginPath();
      ctx.moveTo(14, 26);
      ctx.quadraticCurveTo(6, 12, 22, 8 + (f === 0 ? 0 : 2));
      ctx.stroke();
      ctx.fillStyle = '#ef4444';
      ctx.beginPath();
      ctx.arc(23, 8 + (f === 0 ? 0 : 2), 2.8, 0, Math.PI * 2);
      ctx.fill();
      // Claws
      ctx.strokeStyle = '#f59e0b';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(37, 25);
      ctx.lineTo(47, 20 - legShift * 0.5);
      ctx.moveTo(37, 28);
      ctx.lineTo(46, 31 + legShift * 0.5);
      ctx.stroke();
      refresh();
    }

    // Web Spider
    {
      const { ctx, refresh } = makeCanvas(scene, `critter_spider_${f}`, 48, 38);
      const legY = f === 0 ? 0 : 3;
      ctx.strokeStyle = '#1e1b4b';
      ctx.lineWidth = 2.4;
      [-14, -9, 9, 14].forEach((dx, idx) => {
        const s = idx < 2 ? -1 : 1;
        ctx.beginPath();
        ctx.moveTo(24 + s * 5, 19);
        ctx.lineTo(24 + dx, 11 + legY * (idx % 2 === 0 ? 1 : -1));
        ctx.lineTo(24 + dx + s * 5, 29);
        ctx.stroke();
      });
      ctx.fillStyle = '#312e81';
      ctx.beginPath();
      ctx.ellipse(24, 18, 9, 8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#1e1b4b';
      ctx.beginPath();
      ctx.arc(24, 24, 5.5, 0, Math.PI * 2);
      ctx.fill();
      // Glowing crimson eyes
      ctx.fillStyle = '#f43f5e';
      ctx.beginPath();
      ctx.arc(21.5, 25, 1.7, 0, Math.PI * 2);
      ctx.arc(26.5, 25, 1.7, 0, Math.PI * 2);
      ctx.fill();
      refresh();
    }

    // Palace Rat
    {
      const { ctx, refresh } = makeCanvas(scene, `critter_rat_${f}`, 48, 34);
      const step = f === 0 ? -2 : 2;
      ctx.fillStyle = 'rgba(0,0,0,0.32)';
      ctx.beginPath();
      ctx.ellipse(24, 30, 14, 3, 0, 0, Math.PI * 2);
      ctx.fill();
      // Long tail
      ctx.strokeStyle = '#fda4af';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(14, 22);
      ctx.quadraticCurveTo(5, 18 + step, 3, 25);
      ctx.stroke();
      // Body & head
      ctx.fillStyle = '#64748b';
      ctx.beginPath();
      ctx.ellipse(23, 22, 11, 7, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(35, 23, 6.5, 4.5, 0.15, 0, Math.PI * 2);
      ctx.fill();
      // Pink ear & ruby eye
      ctx.fillStyle = '#f9a8d4';
      ctx.beginPath();
      ctx.arc(31, 17, 3.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ef4444';
      ctx.beginPath();
      ctx.arc(37, 21.5, 1.4, 0, Math.PI * 2);
      ctx.fill();
      // Feet
      ctx.fillStyle = '#fda4af';
      ctx.fillRect(17 + step, 27, 4, 2.5);
      ctx.fillRect(27 - step, 27, 4, 2.5);
      refresh();
    }
  }

  // 23. Grounded Ambush Props: Old Cement/Grain Sacks, Wall Brick Holes, Sparse Moonlit Barred Window
  {
    const { ctx, refresh } = makeCanvas(scene, 'prop_sacks', 72, 52);
    ctx.fillStyle = 'rgba(0,0,0,0.42)';
    ctx.beginPath();
    ctx.ellipse(36, 48, 28, 4.5, 0, 0, Math.PI * 2);
    ctx.fill();
    // Back sack (dusty cement / grey flour)
    const sg1 = ctx.createLinearGradient(12, 12, 42, 46);
    sg1.addColorStop(0, '#94a3b8');
    sg1.addColorStop(1, '#475569');
    ctx.fillStyle = sg1;
    ctx.beginPath();
    ctx.ellipse(27, 31, 16, 15, -0.15, 0, Math.PI * 2);
    ctx.fill();
    // Tied neck
    ctx.fillStyle = '#cbd5e1';
    ctx.beginPath();
    ctx.moveTo(19, 17);
    ctx.lineTo(29, 10);
    ctx.lineTo(31, 18);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#78350f';
    ctx.fillRect(20, 16, 11, 3);
    // Front grain sack (warm burlap)
    const sg2 = ctx.createLinearGradient(30, 16, 62, 48);
    sg2.addColorStop(0, '#d6b888');
    sg2.addColorStop(0.55, '#a18054');
    sg2.addColorStop(1, '#57432a');
    ctx.fillStyle = sg2;
    ctx.beginPath();
    ctx.ellipse(46, 33, 17, 14, 0.14, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e7d4b3';
    ctx.beginPath();
    ctx.moveTo(39, 19);
    ctx.lineTo(50, 12);
    ctx.lineTo(52, 20);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#78350f';
    ctx.fillRect(40, 18, 12, 3);
    // Cobweb & dust speckles
    ctx.strokeStyle = 'rgba(226, 232, 240, 0.4)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(14, 24);
    ctx.lineTo(30, 32);
    ctx.moveTo(16, 29);
    ctx.lineTo(26, 22);
    ctx.stroke();
    refresh();
  }

  {
    const { ctx, refresh } = makeCanvas(scene, 'prop_sacks_open', 74, 52);
    ctx.fillStyle = 'rgba(0,0,0,0.42)';
    ctx.beginPath();
    ctx.ellipse(37, 48, 30, 4.5, 0, 0, Math.PI * 2);
    ctx.fill();
    // Slumped torn sacks
    ctx.fillStyle = '#64748b';
    ctx.beginPath();
    ctx.ellipse(24, 34, 15, 12, -0.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#8b6e46';
    ctx.beginPath();
    ctx.ellipse(48, 35, 16, 11, 0.2, 0, Math.PI * 2);
    ctx.fill();
    // Dark torn burrow tear + spilled grain/cement pile
    ctx.fillStyle = '#1e1b2e';
    ctx.beginPath();
    ctx.ellipse(42, 36, 7, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e2e8f0';
    ctx.beginPath();
    ctx.ellipse(54, 45, 11, 3.5, 0, 0, Math.PI * 2);
    ctx.fill();
    refresh();
  }

  {
    const { ctx, refresh } = makeCanvas(scene, 'wall_crack_hole', 60, 56);
    // Chipped masonry recess where a brick fell out
    ctx.fillStyle = '#475569';
    ctx.beginPath();
    ctx.moveTo(10, 12);
    ctx.lineTo(50, 10);
    ctx.lineTo(54, 46);
    ctx.lineTo(6, 46);
    ctx.closePath();
    ctx.fill();
    // Dark inner cavity
    ctx.fillStyle = '#070312';
    ctx.beginPath();
    ctx.moveTo(14, 16);
    ctx.lineTo(46, 15);
    ctx.lineTo(49, 44);
    ctx.lineTo(11, 44);
    ctx.closePath();
    ctx.fill();
    // Radiating wall fracture cracks
    ctx.strokeStyle = 'rgba(15, 23, 42, 0.85)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(14, 16);
    ctx.lineTo(4, 6);
    ctx.moveTo(46, 15);
    ctx.lineTo(56, 7);
    ctx.moveTo(48, 34);
    ctx.lineTo(58, 40);
    ctx.stroke();
    // Fallen broken brick chunks below
    ctx.fillStyle = '#334155';
    ctx.fillRect(10, 46, 11, 6);
    ctx.fillRect(36, 47, 13, 5);
    refresh();
  }

  {
    const { ctx, refresh } = makeCanvas(scene, 'secret_moon_window', 66, 86);
    // Stone arched window frame
    ctx.fillStyle = '#334155';
    ctx.beginPath();
    ctx.moveTo(8, 82);
    ctx.lineTo(8, 34);
    ctx.quadraticCurveTo(8, 8, 33, 4);
    ctx.quadraticCurveTo(58, 8, 58, 34);
    ctx.lineTo(58, 82);
    ctx.closePath();
    ctx.fill();
    // Deep indigo night sky + soft moonlight glow
    const sky = ctx.createLinearGradient(0, 10, 0, 76);
    sky.addColorStop(0, '#0f172a');
    sky.addColorStop(1, '#1e1b4b');
    ctx.fillStyle = sky;
    ctx.beginPath();
    ctx.moveTo(14, 76);
    ctx.lineTo(14, 34);
    ctx.quadraticCurveTo(14, 14, 33, 11);
    ctx.quadraticCurveTo(52, 14, 52, 34);
    ctx.lineTo(52, 76);
    ctx.closePath();
    ctx.fill();
    // Crescent moon & 2 tiny stars
    ctx.fillStyle = '#fef9c3';
    ctx.beginPath();
    ctx.arc(38, 31, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#151936';
    ctx.beginPath();
    ctx.arc(42, 29, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#bae6fd';
    ctx.fillRect(21, 22, 2, 2);
    ctx.fillRect(24, 52, 2, 2);
    // Wrought-iron dungeon bars
    ctx.fillStyle = '#0f172a';
    [23, 33, 43].forEach((bx) => ctx.fillRect(bx - 1.5, 12, 3, 64));
    ctx.fillRect(14, 46, 38, 3.5);
    ctx.fillStyle = '#475569';
    ctx.fillRect(6, 76, 54, 7);
    refresh();
  }

  // 24. Dynamic Shield Sprites (Oak, Sapphire, Mirror Silver, Sultan Aegis)
  (['oak', 'sapphire', 'silver', 'aegis'] as const).forEach((sStyle) => {
    const { ctx, refresh } = makeCanvas(scene, `shield_${sStyle}`, 32, 36);
    if (sStyle === 'silver') {
      const g = ctx.createRadialGradient(14, 15, 2, 16, 18, 13);
      g.addColorStop(0, '#ffffff');
      g.addColorStop(0.55, '#cbd5e1');
      g.addColorStop(1, '#475569');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(16, 18, 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = '#e0f2fe';
      ctx.beginPath();
      ctx.arc(16, 18, 4, 0, Math.PI * 2);
      ctx.fill();
    } else {
      const pal =
        sStyle === 'oak'
          ? { c0: '#fde047', c1: '#b45309', c2: '#78350f', rim: '#fef08a', gem: '#fbbf24' }
          : sStyle === 'sapphire'
            ? { c0: '#bae6fd', c1: '#0284c7', c2: '#1e3a8a', rim: '#e0f2fe', gem: '#38bdf8' }
            : { c0: '#fef08a', c1: '#d97706', c2: '#581c87', rim: '#fde047', gem: '#c084fc' };
      const g = ctx.createLinearGradient(5, 4, 27, 32);
      g.addColorStop(0, pal.c0);
      g.addColorStop(0.5, pal.c1);
      g.addColorStop(1, pal.c2);
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(6, 5);
      ctx.lineTo(26, 5);
      ctx.lineTo(26, 20);
      ctx.lineTo(16, 32);
      ctx.lineTo(6, 20);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = pal.rim;
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = pal.gem;
      ctx.beginPath();
      ctx.arc(16, 16, 4.2, 0, Math.PI * 2);
      ctx.fill();
    }
    refresh();
  });

  // 25. Magic Card Pickup Icons
  (['fire_wave', 'frost_nova', 'sand_slow', 'lightning'] as const).forEach((mKind) => {
    const { ctx, refresh } = makeCanvas(scene, `card_${mKind}`, 32, 40);
    const pal = {
      fire_wave: { bg0: '#7f1d1d', bg1: '#f97316', border: '#fde047', sym: '#fef08a' },
      frost_nova: { bg0: '#0c4a6e', bg1: '#0284c7', border: '#bae6fd', sym: '#e0f2fe' },
      sand_slow: { bg0: '#451a03', bg1: '#d97706', border: '#fde68a', sym: '#fef3c7' },
      lightning: { bg0: '#3b0764', bg1: '#7e22ce', border: '#f0abfc', sym: '#fde047' },
    }[mKind];
    const g = ctx.createLinearGradient(4, 4, 28, 36);
    g.addColorStop(0, pal.bg1);
    g.addColorStop(1, pal.bg0);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.roundRect(4, 3, 24, 34, 4);
    ctx.fill();
    ctx.strokeStyle = pal.border;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = pal.sym;
    if (mKind === 'fire_wave') {
      ctx.beginPath();
      ctx.moveTo(16, 9);
      ctx.quadraticCurveTo(23, 20, 16, 30);
      ctx.quadraticCurveTo(9, 20, 16, 9);
      ctx.fill();
    } else if (mKind === 'frost_nova') {
      ctx.strokeStyle = pal.sym;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(16, 10);
      ctx.lineTo(16, 30);
      ctx.moveTo(8, 20);
      ctx.lineTo(24, 20);
      ctx.moveTo(10, 14);
      ctx.lineTo(22, 26);
      ctx.moveTo(22, 14);
      ctx.lineTo(10, 26);
      ctx.stroke();
    } else if (mKind === 'sand_slow') {
      ctx.beginPath();
      ctx.moveTo(10, 10);
      ctx.lineTo(22, 10);
      ctx.lineTo(16, 20);
      ctx.lineTo(22, 30);
      ctx.lineTo(10, 30);
      ctx.lineTo(16, 20);
      ctx.closePath();
      ctx.fill();
    } else {
      ctx.beginPath();
      ctx.moveTo(18, 9);
      ctx.lineTo(10, 21);
      ctx.lineTo(16, 21);
      ctx.lineTo(13, 31);
      ctx.lineTo(23, 18);
      ctx.lineTo(17, 18);
      ctx.closePath();
      ctx.fill();
    }
    refresh();
  });
}


