import { DEMO_CHAPTERS } from '../data/demoScript';

export interface RenderedSlide {
  id: string;
  imageDataUrl: string;
  narration: string;
  durationSec: number;
}

const W = 1280;
const H = 720;

const C = {
  bg: '#F7F9FC',
  white: '#FFFFFF',
  low: '#F0F3F9',
  container: '#E8ECF5',
  primary: '#0037B0',
  primaryBright: '#1D4ED8',
  secBg: '#DCE1FF',
  secText: '#1D2C63',
  text: '#1A1B23',
  muted: '#434655',
  outline: '#C4C5D7',
  success: '#15803D',
  successBg: '#DCFCE7',
  successText: '#14532D',
  warnBg: '#FEF3C7',
  warnText: '#78350F',
  errBg: '#FFDAD6',
  errText: '#93000A',
  darkBg: '#11131B',
  darkCard: '#1A1B23',
  darkBorder: '#434655',
  darkText: '#E2E1ED',
  darkMuted: '#C4C5D7',
};

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number,
  maxLines = 2
) {
  const words = text.split(' ');
  let line = '';
  let lineCount = 0;
  for (let n = 0; n < words.length; n++) {
    const testLine = line ? `${line} ${words[n]}` : words[n];
    if (ctx.measureText(testLine).width > maxWidth && line) {
      ctx.fillText(line, x, y + lineCount * lineHeight);
      line = words[n];
      lineCount++;
      if (lineCount >= maxLines - 1) {
        const rest = [line, ...words.slice(n + 1)].join(' ');
        let clipped = rest;
        while (ctx.measureText(clipped + '…').width > maxWidth && clipped.length > 0) {
          clipped = clipped.slice(0, -1);
        }
        ctx.fillText(clipped === rest ? rest : clipped + '…', x, y + lineCount * lineHeight);
        return;
      }
    } else {
      line = testLine;
    }
  }
  if (line) {
    ctx.fillText(line, x, y + lineCount * lineHeight);
  }
}

function drawPill(
  ctx: CanvasRenderingContext2D,
  text: string,
  rightX: number,
  centerY: number,
  bg: string,
  fg: string
) {
  ctx.font = '600 12px "Instrument Sans", sans-serif';
  const tw = ctx.measureText(text).width;
  const pw = tw + 20;
  const ph = 24;
  ctx.fillStyle = bg;
  roundRect(ctx, rightX - pw, centerY - ph / 2, pw, ph, 12);
  ctx.fill();
  ctx.fillStyle = fg;
  ctx.textBaseline = 'middle';
  ctx.fillText(text, rightX - pw + 10, centerY + 0.5);
  ctx.textBaseline = 'alphabetic';
}

function drawAppShell(
  ctx: CanvasRenderingContext2D,
  activeNav: string,
  clinicText = 'Brussels Central (BRU-01)',
  shiftText = '22 Dec 2026 • Morning Shift',
  dark = false
) {
  const bg = dark ? C.darkBg : C.bg;
  const card = dark ? C.darkCard : C.white;
  const sub = dark ? '#1E1F27' : C.low;
  const border = dark ? C.darkBorder : C.outline;
  const text = dark ? C.darkText : C.text;
  const muted = dark ? C.darkMuted : C.muted;

  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // Header row 1
  ctx.fillStyle = card;
  ctx.fillRect(0, 0, W, 58);
  ctx.strokeStyle = border;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(0, 58);
  ctx.lineTo(W, 58);
  ctx.stroke();

  // Brand mark
  ctx.fillStyle = dark ? C.primaryBright : C.primary;
  roundRect(ctx, 48, 13, 32, 32, 6);
  ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '700 16px "Space Grotesk", sans-serif';
  ctx.fillText('D', 58, 35);

  ctx.fillStyle = text;
  ctx.font = '700 18px "Space Grotesk", sans-serif';
  ctx.fillText('Dentaflow', 92, 35);

  // Nav links
  const navs = ['Dashboard', 'Checklists', 'Incidents', 'Actions', 'Reports'];
  let nx = 228;
  ctx.font = '600 13px "Instrument Sans", sans-serif';
  for (const nav of navs) {
    const nw = ctx.measureText(nav).width + 26;
    if (nav === activeNav) {
      ctx.fillStyle = dark ? '#35437B' : C.secBg;
      roundRect(ctx, nx, 14, nw, 30, 6);
      ctx.fill();
      ctx.fillStyle = dark ? '#DCE1FF' : C.secText;
    } else {
      ctx.fillStyle = muted;
    }
    ctx.fillText(nav, nx + 13, 34);
    nx += nw + 6;
  }

  // User badge
  drawPill(ctx, 'Quality Lead', W - 178, 29, sub, muted);
  ctx.fillStyle = text;
  ctx.font = '600 13px "Instrument Sans", sans-serif';
  ctx.fillText('Dr. S. Vermeulen', W - 160, 34);

  // Context sub-bar
  ctx.fillStyle = sub;
  ctx.fillRect(0, 58, W, 38);
  ctx.beginPath();
  ctx.moveTo(0, 96);
  ctx.lineTo(W, 96);
  ctx.stroke();

  ctx.fillStyle = text;
  ctx.font = '600 13px "Instrument Sans", sans-serif';
  ctx.fillText(`●  ${clinicText}`, 48, 82);

  ctx.fillStyle = muted;
  ctx.font = '400 12px "Space Mono", monospace';
  const sw = ctx.measureText(shiftText).width;
  ctx.fillText(shiftText, W - 48 - sw, 82);
}

function drawSpotlight(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number
) {
  ctx.save();
  ctx.strokeStyle = C.primaryBright;
  ctx.lineWidth = 3;
  roundRect(ctx, x, y, w, h, 8);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(29, 78, 216, 0.22)';
  ctx.lineWidth = 8;
  roundRect(ctx, x - 3, y - 3, w + 6, h + 6, 10);
  ctx.stroke();
  ctx.restore();
}

function drawCaptionFooter(
  ctx: CanvasRenderingContext2D,
  chapterIdx: number,
  total: number,
  kicker: string,
  title: string,
  narration: string
) {
  const boxY = H - 118;
  ctx.fillStyle = 'rgba(17, 19, 27, 0.94)';
  roundRect(ctx, 48, boxY, W - 96, 94, 10);
  ctx.fill();

  // Progress bar along top of caption card
  const barW = W - 128;
  const barX = 64;
  ctx.fillStyle = 'rgba(255,255,255,0.18)';
  roundRect(ctx, barX, boxY + 12, barW, 4, 2);
  ctx.fill();
  ctx.fillStyle = '#B7C4FF';
  roundRect(ctx, barX, boxY + 12, (barW * (chapterIdx + 1)) / total, 4, 2);
  ctx.fill();

  ctx.fillStyle = '#B7C4FF';
  ctx.font = '700 12px "Space Mono", monospace';
  ctx.fillText(`${kicker.toUpperCase()}  •  ${title}`, 64, boxY + 37);

  ctx.fillStyle = 'rgba(255,255,255,0.95)';
  ctx.font = '400 15px "Instrument Sans", sans-serif';
  wrapText(ctx, narration, 64, boxY + 61, W - 128, 22, 2);
}

function drawChecklistRows(
  ctx: CanvasRenderingContext2D,
  activeTab: 'sterilisation' | 'radiation' | 'emergency',
  items: { code: string; title: string; detail: string; status: 'Passed' | 'Pending' }[],
  showSignoff: boolean,
  pct: number,
  doneCount: number
) {
  // Title
  ctx.fillStyle = C.text;
  ctx.font = '700 28px "Space Grotesk", sans-serif';
  ctx.fillText('Quality Checklist Module', 48, 138);
  ctx.fillStyle = C.muted;
  ctx.font = '400 14px "Instrument Sans", sans-serif';
  ctx.fillText(
    'Complete daily clinical safety protocols and sign off equipment verification.',
    48,
    162
  );

  // Sign Off Audit CTA
  ctx.fillStyle = C.primary;
  roundRect(ctx, W - 216, 118, 168, 40, 6);
  ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '600 14px "Instrument Sans", sans-serif';
  ctx.fillText('✓  Sign Off Audit', W - 196, 143);

  // Tabs & Progress Card
  ctx.fillStyle = C.white;
  ctx.strokeStyle = C.outline;
  ctx.lineWidth = 1;
  roundRect(ctx, 48, 184, W - 96, 86, 8);
  ctx.fill();
  ctx.stroke();

  const tabs: { id: 'sterilisation' | 'radiation' | 'emergency'; label: string }[] = [
    { id: 'sterilisation', label: 'Sterilisation & Hygiene' },
    { id: 'radiation', label: 'Radiation & CBCT' },
    { id: 'emergency', label: 'Emergency Readiness' },
  ];
  let tx = 70;
  ctx.font = '600 13px "Instrument Sans", sans-serif';
  for (const t of tabs) {
    const tw = ctx.measureText(t.label).width + 26;
    if (t.id === activeTab) {
      ctx.fillStyle = C.secBg;
      roundRect(ctx, tx, 200, tw, 32, 6);
      ctx.fill();
      ctx.fillStyle = C.secText;
    } else {
      ctx.fillStyle = C.muted;
    }
    ctx.fillText(t.label, tx + 13, 221);
    tx += tw + 8;
  }

  ctx.fillStyle = C.text;
  ctx.font = '400 13px "Space Mono", monospace';
  const pt = `${doneCount} / ${items.length} verified (${pct}%)`;
  const ptw = ctx.measureText(pt).width;
  ctx.fillText(pt, W - 70 - ptw, 221);

  ctx.fillStyle = C.container;
  roundRect(ctx, 70, 244, W - 140, 8, 4);
  ctx.fill();
  ctx.fillStyle = pct === 100 ? C.success : C.primary;
  roundRect(ctx, 70, 244, ((W - 140) * pct) / 100, 8, 4);
  ctx.fill();

  // Checklist rows
  const maxShow = showSignoff ? 4 : 5;
  let ry = 286;
  for (const item of items.slice(0, maxShow)) {
    ctx.fillStyle = C.white;
    ctx.strokeStyle = C.outline;
    roundRect(ctx, 48, ry, W - 96, 54, 8);
    ctx.fill();
    ctx.stroke();

    // Checkbox
    ctx.strokeStyle = item.status === 'Passed' ? C.primary : C.outline;
    ctx.fillStyle = item.status === 'Passed' ? C.primary : C.white;
    roundRect(ctx, 68, ry + 17, 19, 19, 4);
    ctx.fill();
    ctx.stroke();
    if (item.status === 'Passed') {
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '700 13px "Instrument Sans", sans-serif';
      ctx.fillText('✓', 72, ry + 32);
    }

    ctx.fillStyle = C.muted;
    ctx.font = '400 12px "Space Mono", monospace';
    ctx.fillText(item.code, 102, ry + 24);

    ctx.fillStyle = C.text;
    ctx.font = '600 15px "Instrument Sans", sans-serif';
    ctx.fillText(item.title, 168, ry + 24);

    ctx.fillStyle = C.muted;
    ctx.font = '400 12px "Instrument Sans", sans-serif';
    ctx.fillText(item.detail, 102, ry + 43);

    drawPill(
      ctx,
      item.status,
      W - 68,
      ry + 27,
      item.status === 'Passed' ? C.successBg : C.warnBg,
      item.status === 'Passed' ? C.successText : C.warnText
    );

    ry += 61;
  }

  if (showSignoff) {
    ctx.fillStyle = C.successBg;
    roundRect(ctx, 48, ry + 2, W - 96, 46, 8);
    ctx.fill();
    ctx.fillStyle = C.successText;
    ctx.font = '600 14px "Instrument Sans", sans-serif';
    ctx.fillText(
      '✓   Audit signed off by Dr. S. Vermeulen at 09:45 CET (5/5 verified).',
      68,
      ry + 30
    );
  }
}

const STERILISATION_ITEMS_INITIAL = [
  {
    code: 'CHK-01',
    title: 'Bowie-Dick vacuum penetration test passed on AUTOCLAVE-BRU-02',
    detail: 'Cycle #4182 • 134°C for 3.5 min • Verified 07:45',
    status: 'Passed' as const,
  },
  {
    code: 'CHK-02',
    title: 'Dental unit water-line flush completed across Chairs 1–6',
    detail: '2-minute morning purge • Verified 07:55',
    status: 'Passed' as const,
  },
  {
    code: 'CHK-03',
    title: 'Ultrasonic washer detergent concentration and seal check',
    detail: '2% enzymatic dilution • Verified 08:05',
    status: 'Passed' as const,
  },
  {
    code: 'CHK-04',
    title: 'Spore biological indicator batch log recorded for sterilisation room',
    detail: 'Weekly incubation verification • Pending sign-off',
    status: 'Pending' as const,
  },
  {
    code: 'CHK-05',
    title: 'Clinical waste sharps containers below 75% fill line',
    detail: 'Rooms 1–6 & Steri-Bay • Pending check',
    status: 'Pending' as const,
  },
];

const STERILISATION_ITEMS_DONE = STERILISATION_ITEMS_INITIAL.map((i) => ({
  ...i,
  status: 'Passed' as const,
  detail: i.code === 'CHK-04'
    ? 'Negative spore strip verified — batch #BI-2212 • Verified 09:42'
    : i.code === 'CHK-05'
    ? 'Rooms 1–6 & Steri-Bay below 75% • Verified 09:44'
    : i.detail,
}));

const RADIATION_ITEMS = [
  {
    code: 'RAD-01',
    title: 'CBCT Room B door interlock and warning beacon verified',
    detail: 'Visual and acoustic signal check • Verified 08:10',
    status: 'Passed' as const,
  },
  {
    code: 'RAD-02',
    title: 'Daily air calibration scan completed on Planmeca Viso G5',
    detail: 'Voxel variance within ±0.8% • Verified 08:14',
    status: 'Passed' as const,
  },
  {
    code: 'RAD-03',
    title: 'Lead aprons and thyroid collars inspected for creasing or tears',
    detail: '4 adult, 2 paediatric shields • Pending check',
    status: 'Pending' as const,
  },
  {
    code: 'RAD-04',
    title: 'Staff personal dosimetry badges worn and storage rack empty',
    detail: 'FANC compliance requirement • Pending check',
    status: 'Pending' as const,
  },
  {
    code: 'RAD-05',
    title: 'Intraoral exposure parameter chart posted at Chair 2 & Chair 5',
    detail: 'ALARA paediatric reference sheet • Verified 08:20',
    status: 'Passed' as const,
  },
];

function drawDashboard(
  ctx: CanvasRenderingContext2D,
  clinicText: string,
  shiftText: string,
  completion: string,
  verifiedSub: string,
  incidents: string
) {
  drawAppShell(ctx, 'Dashboard', clinicText, shiftText);

  ctx.fillStyle = C.text;
  ctx.font = '700 28px "Space Grotesk", sans-serif';
  ctx.fillText('Operational Dashboard', 48, 138);
  ctx.fillStyle = C.muted;
  ctx.font = '400 14px "Instrument Sans", sans-serif';
  ctx.fillText(`Live clinical safety readiness for ${clinicText} — ${shiftText}.`, 48, 162);

  // KPI strip
  const kpis = [
    { label: 'Shift Checklist Progress', val: completion, sub: verifiedSub },
    { label: 'Audits Signed Off Today', val: '1', sub: 'of 3 active protocols' },
    { label: 'Open Incidents (Site)', val: incidents, sub: '3 across network' },
    { label: 'Active Corrective Actions', val: '2', sub: '1 urgent priority' },
  ];
  const kw = (W - 96 - 48) / 4;
  kpis.forEach((k, idx) => {
    const x = 48 + idx * (kw + 16);
    ctx.fillStyle = C.white;
    ctx.strokeStyle = C.outline;
    roundRect(ctx, x, 184, kw, 114, 8);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = C.muted;
    ctx.font = '600 12px "Instrument Sans", sans-serif';
    ctx.fillText(k.label, x + 20, 212);

    ctx.fillStyle = C.text;
    ctx.font = '700 36px "Space Grotesk", sans-serif';
    ctx.fillText(k.val, x + 20, 258);

    ctx.fillStyle = C.muted;
    ctx.font = '400 12px "Space Mono", monospace';
    ctx.fillText(k.sub, x + 20, 282);
  });

  // Protocol Readiness Card
  ctx.fillStyle = C.white;
  ctx.strokeStyle = C.outline;
  roundRect(ctx, 48, 320, 770, 260, 8);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = C.text;
  ctx.font = '600 20px "Space Grotesk", sans-serif';
  ctx.fillText('Protocol Readiness', 72, 356);

  const prots = [
    { name: 'Sterilisation & Hygiene', desc: 'Autoclaves, water-lines, ultrasonic seals', pct: 100, status: 'Signed Off', ok: true },
    { name: 'Radiation & CBCT', desc: 'Interlocks, phantom calibration, dosimetry', pct: 60, status: 'In Progress', ok: false },
    { name: 'Emergency Readiness', desc: 'AED pads, adrenaline kit, medical oxygen', pct: 60, status: 'In Progress', ok: false },
  ];
  let py = 382;
  for (const p of prots) {
    ctx.fillStyle = C.text;
    ctx.font = '600 15px "Instrument Sans", sans-serif';
    ctx.fillText(p.name, 72, py + 12);
    ctx.fillStyle = C.muted;
    ctx.font = '400 12px "Instrument Sans", sans-serif';
    ctx.fillText(p.desc, 72, py + 30);

    drawPill(
      ctx,
      p.status,
      794,
      py + 16,
      p.ok ? C.successBg : C.warnBg,
      p.ok ? C.successText : C.warnText
    );
    ctx.fillStyle = C.container;
    roundRect(ctx, 72, py + 42, 722, 8, 4);
    ctx.fill();
    ctx.fillStyle = p.ok ? C.success : C.primary;
    roundRect(ctx, 72, py + 42, (722 * p.pct) / 100, 8, 4);
    ctx.fill();
    py += 65;
  }

  // Clinic Network Card
  ctx.fillStyle = C.white;
  ctx.strokeStyle = C.outline;
  roundRect(ctx, 840, 320, 392, 260, 8);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = C.text;
  ctx.font = '600 20px "Space Grotesk", sans-serif';
  ctx.fillText('Clinic Network', 864, 356);

  const sites = [
    { name: 'Brussels Central', meta: 'BRU-01 • 6 chairs', pct: '73%' },
    { name: 'Antwerp North', meta: 'ANT-02 • 5 chairs', pct: '54%' },
    { name: 'Ghent Station', meta: 'GNT-03 • 4 chairs', pct: '62%' },
  ];
  let sy = 398;
  for (const s of sites) {
    const active = clinicText.startsWith(s.name);
    ctx.fillStyle = active ? C.primary : C.text;
    ctx.font = '600 15px "Instrument Sans", sans-serif';
    ctx.fillText(s.name, 864, sy);
    ctx.fillStyle = C.muted;
    ctx.font = '400 12px "Space Mono", monospace';
    ctx.fillText(s.meta, 864, sy + 18);
    ctx.fillStyle = C.text;
    ctx.font = '700 15px "Space Mono", monospace';
    ctx.fillText(s.pct, 1168, sy + 8);
    sy += 60;
  }
}

function drawIncidents(ctx: CanvasRenderingContext2D) {
  drawAppShell(ctx, 'Incidents');
  ctx.fillStyle = C.text;
  ctx.font = '700 28px "Space Grotesk", sans-serif';
  ctx.fillText('Incident Reporting', 48, 138);
  ctx.fillStyle = C.muted;
  ctx.font = '400 14px "Instrument Sans", sans-serif';
  ctx.fillText(
    'Log equipment faults, sterilisation deviations, and patient safety events across all clinics.',
    48,
    162
  );

  ctx.fillStyle = C.primary;
  roundRect(ctx, W - 200, 118, 152, 40, 6);
  ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '600 14px "Instrument Sans", sans-serif';
  ctx.fillText('+  Log Incident', W - 180, 143);

  const cards = [
    {
      code: 'INC-2026-041',
      meta: 'Brussels Central (BRU-01) • Sterilisation & Hygiene • Ref CHK-01',
      title: 'Autoclave door gasket slow pressure decay on cycle #4176',
      desc: 'Chamber pressure dropped 0.12 bar below threshold during drying phase. Load quarantined and reprocessed on BRU-02.',
      sev: 'High',
      status: 'Investigating',
    },
    {
      code: 'INC-2026-040',
      meta: 'Brussels Central (BRU-01) • Clinical Waste • Ref CHK-05',
      title: 'Sharps container reached 90% fill line in Chair 4',
      desc: 'Morning visual inspection identified container exceeding 75% safe fill line before replacement pickup.',
      sev: 'Medium',
      status: 'Open',
    },
    {
      code: 'INC-2026-039',
      meta: 'Antwerp North (ANT-02) • Radiation & CBCT • Ref RAD-01',
      title: 'CBCT room warning beacon flickered during exposure warm-up',
      desc: 'External corridor amber LED intermittently pulsed during standby initialization. Exposures suspended for 20 min.',
      sev: 'Medium',
      status: 'Investigating',
    },
  ];
  let cy = 192;
  for (const c of cards) {
    ctx.fillStyle = C.white;
    ctx.strokeStyle = C.outline;
    roundRect(ctx, 48, cy, W - 96, 118, 8);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = C.muted;
    ctx.font = '400 12px "Space Mono", monospace';
    ctx.fillText(`${c.code}   ${c.meta}`, 70, cy + 28);

    ctx.fillStyle = C.text;
    ctx.font = '600 17px "Instrument Sans", sans-serif';
    ctx.fillText(c.title, 70, cy + 56);

    ctx.fillStyle = C.muted;
    ctx.font = '400 13px "Instrument Sans", sans-serif';
    ctx.fillText(c.desc, 70, cy + 82);

    drawPill(
      ctx,
      c.sev,
      W - 180,
      cy + 34,
      c.sev === 'High' ? C.errBg : C.warnBg,
      c.sev === 'High' ? C.errText : C.warnText
    );
    drawPill(
      ctx,
      c.status,
      W - 68,
      cy + 34,
      c.status === 'Investigating' ? C.secBg : C.warnBg,
      c.status === 'Investigating' ? C.secText : C.warnText
    );

    ctx.fillStyle = C.primary;
    ctx.font = '600 12px "Instrument Sans", sans-serif';
    ctx.fillText('Create Corrective Action →', W - 230, cy + 98);
    cy += 132;
  }
}

function drawActions(ctx: CanvasRenderingContext2D) {
  drawAppShell(ctx, 'Actions');
  ctx.fillStyle = C.text;
  ctx.font = '700 28px "Space Grotesk", sans-serif';
  ctx.fillText('Action Management', 48, 138);
  ctx.fillStyle = C.muted;
  ctx.font = '400 14px "Instrument Sans", sans-serif';
  ctx.fillText(
    'Track corrective and preventive actions (CAPA) from audit findings and incidents to closure.',
    48,
    162
  );

  // Table card
  ctx.fillStyle = C.white;
  ctx.strokeStyle = C.outline;
  roundRect(ctx, 48, 192, W - 96, 376, 8);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = C.low;
  ctx.fillRect(49, 193, W - 98, 42);
  ctx.fillStyle = C.muted;
  ctx.font = '600 12px "Instrument Sans", sans-serif';
  ctx.fillText('ID', 70, 219);
  ctx.fillText('Corrective Action', 178, 219);
  ctx.fillText('Owner', 700, 219);
  ctx.fillText('Due Date', 868, 219);
  ctx.fillText('Priority', 1002, 219);
  ctx.fillText('Status', 1120, 219);

  const rows = [
    ['CAPA-114', 'Replace silicone door gasket on AUTOCLAVE-BRU-01', 'Dr. S. Vermeulen', '2026-12-24', 'Urgent', 'In Progress'],
    ['CAPA-113', 'Swap Chair 4 sharps bin and add mid-day fill check', 'M. De Vries', '2026-12-22', 'High', 'Open'],
    ['CAPA-112', 'Replace external exposure beacon relay in CBCT Room A', 'Dr. L. Peeters', '2026-12-27', 'Medium', 'In Progress'],
    ['CAPA-111', 'Update morning opening checklist sequence for airlock check', 'K. Janssens', '2026-12-20', 'Low', 'Completed'],
  ];

  let ry = 268;
  for (const r of rows) {
    ctx.strokeStyle = C.container;
    ctx.beginPath();
    ctx.moveTo(49, ry - 26);
    ctx.lineTo(W - 49, ry - 26);
    ctx.stroke();

    ctx.fillStyle = C.muted;
    ctx.font = '400 12px "Space Mono", monospace';
    ctx.fillText(r[0], 70, ry + 8);

    ctx.fillStyle = C.text;
    ctx.font = '600 14px "Instrument Sans", sans-serif';
    ctx.fillText(r[1], 178, ry + 8);

    ctx.fillStyle = C.muted;
    ctx.font = '400 13px "Instrument Sans", sans-serif';
    ctx.fillText(r[2], 700, ry + 8);

    ctx.fillStyle = C.text;
    ctx.font = '400 12px "Space Mono", monospace';
    ctx.fillText(r[3], 868, ry + 8);

    drawPill(
      ctx,
      r[4],
      1074,
      ry + 4,
      r[4] === 'Urgent' ? C.errBg : r[4] === 'High' ? C.warnBg : C.secBg,
      r[4] === 'Urgent' ? C.errText : r[4] === 'High' ? C.warnText : C.secText
    );
    drawPill(
      ctx,
      r[5],
      1210,
      ry + 4,
      r[5] === 'Completed' ? C.successBg : r[5] === 'In Progress' ? C.secBg : C.warnBg,
      r[5] === 'Completed' ? C.successText : r[5] === 'In Progress' ? C.secText : C.warnText
    );

    ry += 78;
  }
}

function drawReports(ctx: CanvasRenderingContext2D) {
  drawAppShell(ctx, 'Reports');
  ctx.fillStyle = C.text;
  ctx.font = '700 28px "Space Grotesk", sans-serif';
  ctx.fillText('Compliance Reports', 48, 138);
  ctx.fillStyle = C.muted;
  ctx.font = '400 14px "Instrument Sans", sans-serif';
  ctx.fillText(
    'Signed audit history, 7-day compliance trends, and exportable inspection logs.',
    48,
    162
  );

  // Export CSV button
  ctx.fillStyle = C.primary;
  roundRect(ctx, W - 196, 118, 148, 40, 6);
  ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '600 14px "Instrument Sans", sans-serif';
  ctx.fillText('↓  Export CSV', W - 172, 143);

  // Left Chart Card
  ctx.fillStyle = C.white;
  ctx.strokeStyle = C.outline;
  roundRect(ctx, 48, 186, 580, 232, 8);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = C.text;
  ctx.font = '600 17px "Space Grotesk", sans-serif';
  ctx.fillText('7-Day Checklist Compliance (%)', 70, 218);

  const vals = [94, 97, 92, 96, 98, 95, 91];
  const days = ['16 Dec', '17 Dec', '18 Dec', '19 Dec', '20 Dec', '21 Dec', '22 Dec'];
  vals.forEach((v, i) => {
    const bx = 86 + i * 74;
    const bh = (v - 78) * 6.2;
    const by = 376 - bh;
    ctx.fillStyle = C.primary;
    roundRect(ctx, bx, by, 44, bh, 4);
    ctx.fill();
    ctx.fillStyle = C.muted;
    ctx.font = '400 11px "Space Mono", monospace';
    ctx.fillText(days[i], bx - 1, 398);
    ctx.fillStyle = C.text;
    ctx.fillText(`${v}%`, bx + 8, by - 6);
  });

  // Right Chart Card
  ctx.fillStyle = C.white;
  ctx.strokeStyle = C.outline;
  roundRect(ctx, 652, 186, 580, 232, 8);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = C.text;
  ctx.font = '600 17px "Space Grotesk", sans-serif';
  ctx.fillText('Incidents by Protocol Category', 674, 218);

  const cats = [
    { label: 'Sterilisation', count: 2 },
    { label: 'Clinical Waste', count: 1 },
    { label: 'Radiation', count: 1 },
  ];
  let cy = 266;
  for (const c of cats) {
    ctx.fillStyle = C.muted;
    ctx.font = '600 13px "Instrument Sans", sans-serif';
    ctx.fillText(c.label, 674, cy + 16);
    ctx.fillStyle = '#4D5B94';
    roundRect(ctx, 800, cy, c.count * 170, 24, 4);
    ctx.fill();
    ctx.fillStyle = C.text;
    ctx.font = '700 13px "Space Mono", monospace';
    ctx.fillText(String(c.count), 812 + c.count * 170, cy + 17);
    cy += 44;
  }

  // Register Table
  ctx.fillStyle = C.white;
  ctx.strokeStyle = C.outline;
  roundRect(ctx, 48, 438, W - 96, 140, 8);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = C.text;
  ctx.font = '600 16px "Space Grotesk", sans-serif';
  ctx.fillText('Audit Sign-Off Register', 70, 468);

  const reg = [
    ['22 Dec 2026 • 09:45 CET', 'BRU-01', 'Sterilisation & Hygiene', 'Dr. S. Vermeulen', '5/5 Passed'],
    ['22 Dec 2026 • 08:38 CET', 'ANT-02', 'Radiation & CBCT', 'Dr. L. Peeters', '4/4 Passed'],
  ];
  let ry = 506;
  for (const row of reg) {
    ctx.fillStyle = C.muted;
    ctx.font = '400 12px "Space Mono", monospace';
    ctx.fillText(row[0], 70, ry);
    ctx.fillText(row[1], 320, ry);
    ctx.fillStyle = C.text;
    ctx.font = '600 14px "Instrument Sans", sans-serif';
    ctx.fillText(row[2], 420, ry);
    ctx.fillStyle = C.muted;
    ctx.font = '400 13px "Instrument Sans", sans-serif';
    ctx.fillText(row[3], 680, ry);
    drawPill(ctx, row[4], W - 70, ry - 4, C.successBg, C.successText);
    ry += 40;
  }
}

export async function renderDemoSlides(
  onProgress?: (current: number, total: number) => void
): Promise<RenderedSlide[]> {
  if (document.fonts?.ready) {
    await document.fonts.ready;
  }

  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Could not initialize canvas renderer.');
  }

  const slides: RenderedSlide[] = [];

  for (let i = 0; i < DEMO_CHAPTERS.length; i++) {
    const chap = DEMO_CHAPTERS[i];
    ctx.clearRect(0, 0, W, H);

    switch (chap.id) {
      case 'welcome':
        drawAppShell(ctx, 'Checklists');
        drawChecklistRows(ctx, 'sterilisation', STERILISATION_ITEMS_INITIAL, false, 60, 3);
        drawSpotlight(ctx, 44, 60, W - 88, 34);
        break;
      case 'verification':
        drawAppShell(ctx, 'Checklists');
        drawChecklistRows(ctx, 'sterilisation', STERILISATION_ITEMS_DONE, false, 100, 5);
        drawSpotlight(ctx, 46, 182, W - 92, 90);
        break;
      case 'templates':
        drawAppShell(ctx, 'Checklists');
        drawChecklistRows(ctx, 'radiation', RADIATION_ITEMS, false, 60, 3);
        drawSpotlight(ctx, 64, 194, 588, 44);
        break;
      case 'signoff':
        drawAppShell(ctx, 'Checklists');
        drawChecklistRows(ctx, 'sterilisation', STERILISATION_ITEMS_DONE, true, 100, 5);
        drawSpotlight(ctx, 44, 526, W - 88, 54);
        break;
      case 'dashboard':
        drawDashboard(
          ctx,
          'Brussels Central (BRU-01)',
          '22 Dec 2026 • Morning Shift',
          '73%',
          '11 / 15 verified',
          '2'
        );
        drawSpotlight(ctx, 44, 180, W - 88, 122);
        break;
      case 'multisite':
        drawDashboard(
          ctx,
          'Antwerp North (ANT-02)',
          '22 Dec 2026 • Afternoon Shift',
          '54%',
          '7 / 13 verified',
          '1'
        );
        drawSpotlight(ctx, 836, 316, 400, 268);
        break;
      case 'incidents':
        drawIncidents(ctx);
        drawSpotlight(ctx, 44, 188, W - 88, 256);
        break;
      case 'actions':
        drawActions(ctx);
        drawSpotlight(ctx, 44, 188, W - 88, 384);
        break;
      case 'reports':
        drawReports(ctx);
        drawSpotlight(ctx, 44, 182, W - 88, 240);
        break;
    }

    drawCaptionFooter(
      ctx,
      i,
      DEMO_CHAPTERS.length,
      chap.kicker,
      chap.title,
      chap.narration
    );

    const imageDataUrl = canvas.toDataURL('image/jpeg', 0.9);
    slides.push({
      id: chap.id,
      imageDataUrl,
      narration: chap.narration,
      durationSec: Math.round(chap.durationMs / 1000),
    });

    onProgress?.(i + 1, DEMO_CHAPTERS.length);
    // Yield to browser paint loop so progress indicator updates smoothly
    await new Promise((r) => setTimeout(r, 20));
  }

  return slides;
}
