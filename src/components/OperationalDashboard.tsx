import React from 'react';
import {
  AuditSignoff,
  ChecklistCategoryId,
  ChecklistTemplate,
  Clinic,
  CorrectiveAction,
  Incident,
  NavRoute,
  ShiftType,
} from '../types/dentaflow';
import { buildClinicShiftKey, DATE_LABEL } from '../data/seedData';

interface OperationalDashboardProps {
  clinics: Clinic[];
  activeClinic: Clinic;
  activeShift: ShiftType;
  templates: ChecklistTemplate[];
  checklistsByClinicShift: Record<string, ChecklistTemplate[]>;
  signoffs: AuditSignoff[];
  incidents: Incident[];
  actions: CorrectiveAction[];
  onOpenChecklist: (categoryId: ChecklistCategoryId) => void;
  onNavigate: (route: NavRoute) => void;
  onSelectClinic: (clinicId: string) => void;
}

export const OperationalDashboard: React.FC<OperationalDashboardProps> = ({
  clinics,
  activeClinic,
  activeShift,
  templates,
  checklistsByClinicShift,
  signoffs,
  incidents,
  actions,
  onOpenChecklist,
  onNavigate,
  onSelectClinic,
}) => {
  const totalItems = templates.reduce((sum, t) => sum + t.items.length, 0);
  const passedItems = templates.reduce(
    (sum, t) => sum + t.items.filter((i) => i.status === 'passed').length,
    0
  );
  const completionPct =
    totalItems > 0 ? Math.round((passedItems / totalItems) * 100) : 0;

  const clinicIncidents = incidents.filter(
    (i) => i.clinicId === activeClinic.id && i.status !== 'Resolved'
  );
  const clinicActions = actions.filter(
    (a) => a.clinicId === activeClinic.id && a.status !== 'Completed'
  );
  const todaySignoffs = signoffs.filter(
    (s) => s.clinicId === activeClinic.id && s.dateLabel === DATE_LABEL
  );

  const urgentActions = actions
    .filter((a) => a.status !== 'Completed')
    .slice(0, 4);

  return (
    <div className="flex flex-col gap-gutter-lg">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-gutter-md">
        <div className="flex flex-col gap-gutter-xs">
          <h1 className="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface">
            Operational Dashboard
          </h1>
          <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Live clinical safety readiness for {activeClinic.name} ({activeClinic.code}) — {activeShift}.
          </p>
        </div>

        <button
          type="button"
          onClick={() => onOpenChecklist('sterilisation')}
          className="inline-flex items-center gap-gutter-sm px-gutter-md py-gutter-sm rounded bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container transition-colors cursor-pointer whitespace-nowrap"
        >
          <span className="material-symbols-outlined text-title-md" aria-hidden="true">
            fact_check
          </span>
          <span>Open Checklists</span>
        </button>
      </div>

      {/* KPI Strip */}
      <section
        data-demo="kpi-strip"
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-md"
      >
        <div className="p-gutter-lg rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-gutter-xs">
          <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Shift Checklist Progress
          </span>
          <span className="font-headline text-display-md text-light-on-surface dark:text-dark-on-surface tabular-nums">
            {completionPct}%
          </span>
          <span className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
            {passedItems} / {totalItems} verified
          </span>
        </div>

        <div className="p-gutter-lg rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-gutter-xs">
          <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Audits Signed Off Today
          </span>
          <span className="font-headline text-display-md text-light-on-surface dark:text-dark-on-surface tabular-nums">
            {todaySignoffs.length}
          </span>
          <span className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
            of {templates.length} active protocols
          </span>
        </div>

        <div className="p-gutter-lg rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-gutter-xs">
          <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Open Incidents (Site)
          </span>
          <span className="font-headline text-display-md text-light-on-surface dark:text-dark-on-surface tabular-nums">
            {clinicIncidents.length}
          </span>
          <span className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
            {incidents.filter((i) => i.status !== 'Resolved').length} across network
          </span>
        </div>

        <div className="p-gutter-lg rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-gutter-xs">
          <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Active Corrective Actions
          </span>
          <span className="font-headline text-display-md text-light-on-surface dark:text-dark-on-surface tabular-nums">
            {clinicActions.length}
          </span>
          <span className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
            {actions.filter((a) => a.priority === 'Urgent' && a.status !== 'Completed').length} urgent priority
          </span>
        </div>
      </section>

      {/* Main 2-column grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-gutter-lg items-start">
        {/* Protocol Readiness */}
        <section
          data-demo="protocol-readiness"
          className="lg:col-span-2 p-gutter-lg rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-gutter-md"
        >
          <div className="flex items-center justify-between gap-gutter-md">
            <h2 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
              Protocol Readiness
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('checklists')}
              className="font-label text-label-md text-light-primary dark:text-dark-primary hover:underline cursor-pointer"
            >
              View all templates
            </button>
          </div>

          <div className="flex flex-col divide-y divide-light-outline-variant/60 dark:divide-dark-outline-variant/60">
            {templates.map((tpl) => {
              const done = tpl.items.filter((i) => i.status === 'passed').length;
              const flagged = tpl.items.filter((i) => i.status === 'flagged').length;
              const total = tpl.items.length;
              const pct = total > 0 ? Math.round((done / total) * 100) : 0;
              const signed = signoffs.some(
                (s) =>
                  s.clinicId === activeClinic.id &&
                  s.shift === activeShift &&
                  s.dateLabel === DATE_LABEL &&
                  s.categoryId === tpl.id
              );

              return (
                <button
                  key={tpl.id}
                  type="button"
                  onClick={() => onOpenChecklist(tpl.id)}
                  className="py-gutter-md first:pt-0 last:pb-0 text-left flex flex-col gap-gutter-sm hover:opacity-85 transition-opacity cursor-pointer"
                >
                  <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
                    <div className="flex flex-col">
                      <span className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                        {tpl.label}
                      </span>
                      <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                        {tpl.description}
                      </span>
                    </div>
                    <div className="flex items-center gap-gutter-sm shrink-0">
                      <span className="font-mono text-mono-sm text-light-on-surface dark:text-dark-on-surface tabular-nums">
                        {done}/{total} ({pct}%)
                      </span>
                      <span
                        className={`inline-flex items-center px-gutter-sm py-gutter-xs rounded-full font-label text-label-sm ${
                          signed
                            ? 'bg-success-container text-on-success-container'
                            : flagged > 0
                            ? 'bg-light-error-container text-light-on-error-container dark:bg-dark-error-container dark:text-dark-on-error-container'
                            : 'bg-warning-container text-on-warning-container'
                        }`}
                      >
                        {signed ? 'Signed Off' : flagged > 0 ? `${flagged} Flagged` : 'In Progress'}
                      </span>
                    </div>
                  </div>
                  <div className="w-full h-2 rounded-full bg-light-surface-container dark:bg-dark-surface-container-high overflow-hidden">
                    <div
                      className={`h-full rounded-full ${
                        pct === 100 && flagged === 0
                          ? 'bg-success'
                          : 'bg-light-primary dark:bg-dark-primary'
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* Network Site Status */}
        <section
          data-demo="clinic-network"
          className="p-gutter-lg rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-gutter-md"
        >
          <h2 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
            Clinic Network
          </h2>
          <div className="flex flex-col divide-y divide-light-outline-variant/60 dark:divide-dark-outline-variant/60">
            {clinics.map((clinic) => {
              const key = buildClinicShiftKey(clinic.id, activeShift);
              const tpls = checklistsByClinicShift[key] ?? [];
              const tot = tpls.reduce((s, t) => s + t.items.length, 0);
              const ver = tpls.reduce(
                (s, t) => s + t.items.filter((i) => i.status === 'passed').length,
                0
              );
              const clinicPct = tot > 0 ? Math.round((ver / tot) * 100) : 0;
              const isSelected = clinic.id === activeClinic.id;

              return (
                <button
                  key={clinic.id}
                  type="button"
                  onClick={() => onSelectClinic(clinic.id)}
                  className="py-gutter-sm first:pt-0 last:pb-0 text-left flex items-center justify-between gap-gutter-sm cursor-pointer group"
                >
                  <div className="flex flex-col">
                    <span
                      className={`font-title text-title-md group-hover:text-light-primary dark:group-hover:text-dark-primary ${
                        isSelected
                          ? 'text-light-primary dark:text-dark-primary'
                          : 'text-light-on-surface dark:text-dark-on-surface'
                      }`}
                    >
                      {clinic.name}
                    </span>
                    <span className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      {clinic.code} • {clinic.chairs} chairs
                    </span>
                  </div>
                  <span className="font-mono text-mono-md text-light-on-surface dark:text-dark-on-surface tabular-nums">
                    {clinicPct}%
                  </span>
                </button>
              );
            })}
          </div>
        </section>
      </div>

      {/* Bottom 2-column strip: Urgent Actions + Recent Sign-offs */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-gutter-lg">
        <section className="p-gutter-lg rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-gutter-md">
          <div className="flex items-center justify-between">
            <h2 className="font-headline text-title-lg text-light-on-surface dark:text-dark-on-surface">
              Open Corrective Actions
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('actions')}
              className="font-label text-label-md text-light-primary dark:text-dark-primary hover:underline cursor-pointer"
            >
              Manage actions
            </button>
          </div>
          <div className="flex flex-col divide-y divide-light-outline-variant/60 dark:divide-dark-outline-variant/60">
            {urgentActions.length === 0 ? (
              <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant py-2">
                All corrective actions are completed.
              </p>
            ) : (
              urgentActions.map((act) => (
                <div
                  key={act.id}
                  className="py-gutter-sm first:pt-0 last:pb-0 flex items-center justify-between gap-gutter-md"
                >
                  <div className="flex flex-col min-w-0">
                    <span className="font-title text-body-lg font-semibold text-light-on-surface dark:text-dark-on-surface truncate">
                      {act.title}
                    </span>
                    <span className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      {act.code} • {act.owner} • Due {act.dueDate}
                    </span>
                  </div>
                  <span
                    className={`inline-flex items-center px-gutter-sm py-gutter-xs rounded-full font-label text-label-sm whitespace-nowrap shrink-0 ${
                      act.priority === 'Urgent'
                        ? 'bg-light-error-container text-light-on-error-container dark:bg-dark-error-container dark:text-dark-on-error-container'
                        : 'bg-warning-container text-on-warning-container'
                    }`}
                  >
                    {act.priority}
                  </span>
                </div>
              ))
            )}
          </div>
        </section>

        <section className="p-gutter-lg rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-gutter-md">
          <div className="flex items-center justify-between">
            <h2 className="font-headline text-title-lg text-light-on-surface dark:text-dark-on-surface">
              Recent Audit Sign-Offs
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('reports')}
              className="font-label text-label-md text-light-primary dark:text-dark-primary hover:underline cursor-pointer"
            >
              Audit reports
            </button>
          </div>
          <div className="flex flex-col divide-y divide-light-outline-variant/60 dark:divide-dark-outline-variant/60">
            {signoffs.slice(0, 4).map((sof) => {
              const clinic = clinics.find((c) => c.id === sof.clinicId);
              return (
                <div
                  key={sof.id}
                  className="py-gutter-sm first:pt-0 last:pb-0 flex items-center justify-between gap-gutter-md"
                >
                  <div className="flex flex-col min-w-0">
                    <span className="font-title text-body-lg font-semibold text-light-on-surface dark:text-dark-on-surface truncate">
                      {sof.categoryLabel}
                    </span>
                    <span className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      {clinic?.code ?? sof.clinicId} • {sof.signedBy} • {sof.dateLabel} {sof.signedAt}
                    </span>
                  </div>
                  <span className="font-mono text-mono-sm text-success dark:text-green-400 tabular-nums shrink-0">
                    {sof.passedCount}/{sof.totalCount}
                  </span>
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
};
