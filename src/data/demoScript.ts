import { ChecklistCategoryId, NavRoute, ShiftType } from '../types/dentaflow';

export interface DemoActionContext {
  navigate: (route: NavRoute) => void;
  selectCategory: (categoryId: ChecklistCategoryId) => void;
  selectClinic: (clinicId: string) => void;
  selectShift: (shift: ShiftType) => void;
  setDarkMode: (dark: boolean) => void;
  setSignedOut: (signedOut: boolean) => void;
  verifyItem: (categoryId: ChecklistCategoryId, itemId: string, passed: boolean) => void;
  addItemNote: (categoryId: ChecklistCategoryId, itemId: string, note: string) => void;
  triggerSignOff: (categoryId: ChecklistCategoryId) => void;
  setSpotlightSelector: (selector: string | null) => void;
  setPointerSelector: (selector: string | null) => void;
  scrollToTop: () => void;
}

export interface DemoStepEvent {
  atFraction: number; // 0..1 progress through chapter narration
  run: (ctx: DemoActionContext) => void;
}

export interface DemoChapter {
  id: string;
  title: string;
  shortTitle: string;
  kicker: string;
  narration: string;
  durationMs: number;
  events: DemoStepEvent[];
}

export const DEMO_CHAPTERS: DemoChapter[] = [
  {
    id: 'welcome',
    title: 'Welcome to Dentaflow',
    shortTitle: 'Overview',
    kicker: 'Chapter 1 of 9',
    narration:
      'Welcome to Dentaflow — a unified clinical quality and compliance platform built for multi-site dental networks. From this single workspace, quality leads and dental nurses manage daily safety checklists, log equipment incidents, track corrective actions, and produce audit-ready compliance reports.',
    durationMs: 13500,
    events: [
      {
        atFraction: 0.0,
        run: (ctx) => {
          ctx.setSignedOut(false);
          ctx.setDarkMode(false);
          ctx.selectClinic('bru-01');
          ctx.selectShift('Morning Shift');
          ctx.selectCategory('sterilisation');
          ctx.navigate('checklists');
          ctx.scrollToTop();
          ctx.setSpotlightSelector('[data-demo="header"]');
          ctx.setPointerSelector('[data-demo="nav-checklists"]');
        },
      },
      {
        atFraction: 0.5,
        run: (ctx) => {
          ctx.setSpotlightSelector('[data-demo="context-bar"]');
          ctx.setPointerSelector('[data-demo="clinic-switcher"]');
        },
      },
    ],
  },
  {
    id: 'verification',
    title: 'Live Checklist Verification',
    shortTitle: 'Verification',
    kicker: 'Chapter 2 of 9',
    narration:
      'We begin on the Quality Checklist Module for Brussels Central, morning shift. Today, three of five sterilisation checks are already verified at sixty percent. Watch as we confirm the spore biological indicator log and the clinical waste sharps containers — progress updates instantly to one hundred percent and status badges shift from Pending to Passed.',
    durationMs: 15500,
    events: [
      {
        atFraction: 0.0,
        run: (ctx) => {
          ctx.navigate('checklists');
          ctx.selectCategory('sterilisation');
          ctx.setSpotlightSelector('[data-demo="progress-card"]');
          ctx.setPointerSelector('[data-demo="progress-card"]');
        },
      },
      {
        atFraction: 0.35,
        run: (ctx) => {
          ctx.setSpotlightSelector('[data-demo="check-row-CHK-04"]');
          ctx.setPointerSelector('[data-demo="check-input-CHK-04"]');
        },
      },
      {
        atFraction: 0.45,
        run: (ctx) => {
          ctx.verifyItem('sterilisation', 'bru-st-04', true);
          ctx.addItemNote(
            'sterilisation',
            'bru-st-04',
            'Negative spore strip verified — batch #BI-2212.'
          );
        },
      },
      {
        atFraction: 0.65,
        run: (ctx) => {
          ctx.setSpotlightSelector('[data-demo="check-row-CHK-05"]');
          ctx.setPointerSelector('[data-demo="check-input-CHK-05"]');
        },
      },
      {
        atFraction: 0.75,
        run: (ctx) => {
          ctx.verifyItem('sterilisation', 'bru-st-05', true);
        },
      },
      {
        atFraction: 0.88,
        run: (ctx) => {
          ctx.setSpotlightSelector('[data-demo="progress-card"]');
          ctx.setPointerSelector('[data-demo="progress-card"]');
        },
      },
    ],
  },
  {
    id: 'templates',
    title: 'Multi-Protocol Safety Templates',
    shortTitle: 'Protocols',
    kicker: 'Chapter 3 of 9',
    narration:
      'Every clinic shift spans multiple regulatory protocols. With one click, teams move from Sterilisation and Hygiene to Radiation and CBCT calibration logs, and onward to Emergency Readiness — covering AED integrity, anaphylaxis kits, and medical oxygen pressure checks.',
    durationMs: 13500,
    events: [
      {
        atFraction: 0.0,
        run: (ctx) => {
          ctx.navigate('checklists');
          ctx.setSpotlightSelector('[data-demo="template-tabs"]');
          ctx.setPointerSelector('[data-demo="tab-radiation"]');
        },
      },
      {
        atFraction: 0.25,
        run: (ctx) => {
          ctx.selectCategory('radiation');
          ctx.setSpotlightSelector('[data-demo="checklist-section"]');
        },
      },
      {
        atFraction: 0.6,
        run: (ctx) => {
          ctx.setSpotlightSelector('[data-demo="template-tabs"]');
          ctx.setPointerSelector('[data-demo="tab-emergency"]');
        },
      },
      {
        atFraction: 0.72,
        run: (ctx) => {
          ctx.selectCategory('emergency');
          ctx.setSpotlightSelector('[data-demo="checklist-section"]');
        },
      },
    ],
  },
  {
    id: 'signoff',
    title: 'Digital Audit Sign-Off',
    shortTitle: 'Sign-Off',
    kicker: 'Chapter 4 of 9',
    narration:
      'Once daily checks are reviewed, clicking Sign Off Audit stamps the record with the clinician’s name, role, and timestamp. That confirmation banner appears immediately and commits the entry directly to your permanent compliance register.',
    durationMs: 12000,
    events: [
      {
        atFraction: 0.0,
        run: (ctx) => {
          ctx.navigate('checklists');
          ctx.selectCategory('sterilisation');
          ctx.setSpotlightSelector('[data-demo="signoff-btn"]');
          ctx.setPointerSelector('[data-demo="signoff-btn"]');
        },
      },
      {
        atFraction: 0.4,
        run: (ctx) => {
          ctx.triggerSignOff('sterilisation');
        },
      },
      {
        atFraction: 0.55,
        run: (ctx) => {
          ctx.setSpotlightSelector('[data-demo="signoff-banner"]');
          ctx.setPointerSelector('[data-demo="signoff-banner"]');
        },
      },
    ],
  },
  {
    id: 'dashboard',
    title: 'Operational Dashboard',
    shortTitle: 'Dashboard',
    kicker: 'Chapter 5 of 9',
    narration:
      'Switching to the Operational Dashboard gives clinical directors an instant health snapshot: shift completion rate, audits signed off today, open safety incidents, and active corrective actions — paired with live protocol readiness bars across the clinic.',
    durationMs: 13000,
    events: [
      {
        atFraction: 0.0,
        run: (ctx) => {
          ctx.setPointerSelector('[data-demo="nav-dashboard"]');
          ctx.navigate('dashboard');
          ctx.scrollToTop();
          ctx.setSpotlightSelector('[data-demo="kpi-strip"]');
        },
      },
      {
        atFraction: 0.5,
        run: (ctx) => {
          ctx.setSpotlightSelector('[data-demo="protocol-readiness"]');
          ctx.setPointerSelector('[data-demo="protocol-readiness"]');
        },
      },
    ],
  },
  {
    id: 'multisite',
    title: 'Multi-Site & Shift Switching',
    shortTitle: 'Multi-Site',
    kicker: 'Chapter 6 of 9',
    narration:
      'Dentaflow scales effortlessly across every location. Let’s switch live from Brussels Central to Antwerp North and toggle to the Afternoon Shift. Every checklist, KPI card, and readiness bar recalculates immediately for the selected site and shift.',
    durationMs: 13000,
    events: [
      {
        atFraction: 0.0,
        run: (ctx) => {
          ctx.navigate('dashboard');
          ctx.setSpotlightSelector('[data-demo="clinic-network"]');
          ctx.setPointerSelector('[data-demo="clinic-switcher"]');
        },
      },
      {
        atFraction: 0.35,
        run: (ctx) => {
          ctx.selectClinic('ant-02');
          ctx.setSpotlightSelector('[data-demo="kpi-strip"]');
        },
      },
      {
        atFraction: 0.65,
        run: (ctx) => {
          ctx.setPointerSelector('[data-demo="shift-switcher"]');
          ctx.selectShift('Afternoon Shift');
          ctx.setSpotlightSelector('[data-demo="context-bar"]');
        },
      },
      {
        atFraction: 0.88,
        run: (ctx) => {
          ctx.selectClinic('bru-01');
          ctx.selectShift('Morning Shift');
        },
      },
    ],
  },
  {
    id: 'incidents',
    title: 'Incident Reporting & Escalation',
    shortTitle: 'Incidents',
    kicker: 'Chapter 7 of 9',
    narration:
      'Whenever an equipment fault or non-conformance occurs, teams log it right inside Incident Reporting. Each record captures severity, equipment ID, and checklist traceability — and with a single click on Create Action, issues escalate straight into a tracked corrective workflow.',
    durationMs: 13500,
    events: [
      {
        atFraction: 0.0,
        run: (ctx) => {
          ctx.setPointerSelector('[data-demo="nav-incidents"]');
          ctx.navigate('incidents');
          ctx.scrollToTop();
          ctx.setSpotlightSelector('[data-demo="incidents-toolbar"]');
        },
      },
      {
        atFraction: 0.4,
        run: (ctx) => {
          ctx.setSpotlightSelector('[data-demo="incidents-list"]');
          ctx.setPointerSelector('[data-demo="incidents-list"]');
        },
      },
    ],
  },
  {
    id: 'actions',
    title: 'Corrective Action Management',
    shortTitle: 'Actions',
    kicker: 'Chapter 8 of 9',
    narration:
      'The Action Management board closes the compliance loop. Managers assign owners, priorities, and target due dates for every CAPA item — such as replacing an autoclave door gasket or inspecting sharps containers — and track each item cleanly from Open to Completed.',
    durationMs: 13000,
    events: [
      {
        atFraction: 0.0,
        run: (ctx) => {
          ctx.setPointerSelector('[data-demo="nav-actions"]');
          ctx.navigate('actions');
          ctx.scrollToTop();
          ctx.setSpotlightSelector('[data-demo="actions-filters"]');
        },
      },
      {
        atFraction: 0.42,
        run: (ctx) => {
          ctx.setSpotlightSelector('[data-demo="actions-table"]');
          ctx.setPointerSelector('[data-demo="actions-table"]');
        },
      },
    ],
  },
  {
    id: 'reports',
    title: 'Compliance Reports, Theme & Roles',
    shortTitle: 'Reports',
    kicker: 'Chapter 9 of 9',
    narration:
      'Finally, Compliance Reports brings together seven-day performance trends, incident category analytics, and the complete signed audit register — including the audit we just signed off moments ago. Teams can print inspection summaries, export CSV files for regulators, toggle dark mode for low-light operatories, and switch clinician roles securely. Thank you for watching the Dentaflow client demo.',
    durationMs: 17500,
    events: [
      {
        atFraction: 0.0,
        run: (ctx) => {
          ctx.setPointerSelector('[data-demo="nav-reports"]');
          ctx.navigate('reports');
          ctx.scrollToTop();
          ctx.setSpotlightSelector('[data-demo="reports-charts"]');
        },
      },
      {
        atFraction: 0.42,
        run: (ctx) => {
          ctx.setSpotlightSelector('[data-demo="reports-table"]');
          ctx.setPointerSelector('[data-demo="reports-export"]');
        },
      },
      {
        atFraction: 0.72,
        run: (ctx) => {
          ctx.setDarkMode(true);
          ctx.setSpotlightSelector('[data-demo="theme-toggle"]');
          ctx.setPointerSelector('[data-demo="theme-toggle"]');
        },
      },
      {
        atFraction: 0.88,
        run: (ctx) => {
          ctx.setDarkMode(false);
          ctx.setSpotlightSelector(null);
          ctx.setPointerSelector(null);
        },
      },
    ],
  },
];
