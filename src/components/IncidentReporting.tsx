import React, { useState } from 'react';
import {
  ActionPriority,
  Clinic,
  Incident,
  IncidentSeverity,
  IncidentStatus,
  StaffMember,
} from '../types/dentaflow';

interface IncidentReportingProps {
  incidents: Incident[];
  clinics: Clinic[];
  staff: StaffMember[];
  activeClinic: Clinic;
  onCreateIncident: (input: {
    title: string;
    category: string;
    severity: IncidentSeverity;
    description: string;
    equipmentRef?: string;
    clinicId?: string;
  }) => void;
  onUpdateStatus: (incidentId: string, status: IncidentStatus) => void;
  onCreateActionFromIncident: (input: {
    title: string;
    description: string;
    owner: string;
    dueDate: string;
    priority: ActionPriority;
    sourceRef: string;
    clinicId: string;
  }) => void;
}

const SEVERITY_PILL: Record<IncidentSeverity, string> = {
  Low: 'bg-light-surface-container text-light-on-surface-variant dark:bg-dark-surface-container-high dark:text-dark-on-surface-variant',
  Medium: 'bg-warning-container text-on-warning-container',
  High: 'bg-light-error-container text-light-on-error-container dark:bg-dark-error-container dark:text-dark-on-error-container',
  Critical: 'bg-light-error text-light-on-error',
};

const STATUS_PILL: Record<IncidentStatus, string> = {
  Open: 'bg-warning-container text-on-warning-container',
  Investigating: 'bg-light-secondary-container text-light-on-secondary-container dark:bg-dark-secondary-container dark:text-dark-on-secondary-container',
  Resolved: 'bg-success-container text-on-success-container',
};

export const IncidentReporting: React.FC<IncidentReportingProps> = ({
  incidents,
  clinics,
  staff,
  activeClinic,
  onCreateIncident,
  onUpdateStatus,
  onCreateActionFromIncident,
}) => {
  const [statusFilter, setStatusFilter] = useState<'All' | IncidentStatus>('All');
  const [search, setSearch] = useState('');
  const [showNewModal, setShowNewModal] = useState(false);

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Sterilisation & Hygiene');
  const [severity, setSeverity] = useState<IncidentSeverity>('Medium');
  const [equipmentRef, setEquipmentRef] = useState('');
  const [description, setDescription] = useState('');
  const [createdActionToast, setCreatedActionToast] = useState<string | null>(null);

  const filtered = incidents.filter((inc) => {
    const matchesStatus = statusFilter === 'All' || inc.status === statusFilter;
    const q = search.trim().toLowerCase();
    const matchesSearch =
      !q ||
      inc.title.toLowerCase().includes(q) ||
      inc.code.toLowerCase().includes(q) ||
      inc.category.toLowerCase().includes(q) ||
      (inc.equipmentRef ?? '').toLowerCase().includes(q);
    return matchesStatus && matchesSearch;
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !description.trim()) return;
    onCreateIncident({
      title,
      category,
      severity,
      description,
      equipmentRef,
      clinicId: activeClinic.id,
    });
    setTitle('');
    setEquipmentRef('');
    setDescription('');
    setSeverity('Medium');
    setShowNewModal(false);
  };

  const handleEscalateToAction = (inc: Incident) => {
    const priority: ActionPriority =
      inc.severity === 'Critical' || inc.severity === 'High'
        ? 'High'
        : inc.severity === 'Medium'
        ? 'Medium'
        : 'Low';
    onCreateActionFromIncident({
      title: `Resolve: ${inc.title}`,
      description: inc.description,
      owner: staff[0]?.name ?? 'Dr. S. Vermeulen',
      dueDate: '2026-12-26',
      priority,
      sourceRef: inc.code,
      clinicId: inc.clinicId,
    });
    setCreatedActionToast(`Corrective action created from ${inc.code}.`);
    setTimeout(() => setCreatedActionToast(null), 4000);
  };

  return (
    <div className="flex flex-col gap-gutter-lg">
      <div className="flex flex-wrap items-end justify-between gap-gutter-md">
        <div className="flex flex-col gap-gutter-xs">
          <h1 className="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface">
            Incident Reporting
          </h1>
          <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Log equipment faults, sterilisation deviations, and patient safety events across all clinics.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowNewModal(true)}
          className="inline-flex items-center gap-gutter-sm px-gutter-md py-gutter-sm rounded bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container transition-colors cursor-pointer whitespace-nowrap"
        >
          <span className="material-symbols-outlined text-title-md" aria-hidden="true">
            add
          </span>
          <span>Log Incident</span>
        </button>
      </div>

      {createdActionToast && (
        <div
          role="status"
          className="flex items-center gap-gutter-sm p-gutter-md rounded-md bg-success-container text-on-success-container"
        >
          <span className="material-symbols-outlined text-title-md" aria-hidden="true">
            check_circle
          </span>
          <span className="font-label text-label-md">{createdActionToast}</span>
        </div>
      )}

      {/* Filter Toolbar */}
      <div
        data-demo="incidents-toolbar"
        className="p-gutter-md rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant flex flex-wrap items-center justify-between gap-gutter-md"
      >
        <div className="flex flex-wrap items-center gap-gutter-xs">
          {(['All', 'Open', 'Investigating', 'Resolved'] as const).map((status) => {
            const active = statusFilter === status;
            return (
              <button
                key={status}
                type="button"
                onClick={() => setStatusFilter(status)}
                className={`px-gutter-md py-gutter-sm rounded font-label text-label-md transition-colors cursor-pointer whitespace-nowrap ${
                  active
                    ? 'bg-light-secondary-container text-light-on-secondary-container dark:bg-dark-secondary-container dark:text-dark-on-secondary-container'
                    : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container'
                }`}
              >
                {status}
              </button>
            );
          })}
        </div>

        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search incidents or equipment..."
          className="w-full sm:w-64 px-3 py-1.5 rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface font-body text-body-md focus:outline-none focus:ring-2 focus:ring-light-primary"
        />
      </div>

      {/* Incident List */}
      <section data-demo="incidents-list" className="flex flex-col gap-gutter-sm">
        {filtered.length === 0 ? (
          <div className="p-gutter-xl rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-center flex flex-col items-center gap-gutter-sm">
            <span className="material-symbols-outlined text-headline-lg text-light-outline">
              verified_user
            </span>
            <p className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
              No matching incidents found
            </p>
            <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Adjust your filter criteria or log a new safety event.
            </p>
          </div>
        ) : (
          filtered.map((inc) => {
            const clinic = clinics.find((c) => c.id === inc.clinicId);
            return (
              <article
                key={inc.id}
                className="p-gutter-lg rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-gutter-md"
              >
                <div className="flex flex-wrap items-start justify-between gap-gutter-md">
                  <div className="flex flex-col gap-gutter-xs min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-gutter-sm">
                      <span className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                        {inc.code}
                      </span>
                      <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                        {clinic?.name ?? inc.clinicId} ({clinic?.code}) • {inc.category}
                      </span>
                      {inc.sourceChecklistCode && (
                        <span className="font-mono text-mono-sm text-light-primary dark:text-dark-primary">
                          Ref {inc.sourceChecklistCode}
                        </span>
                      )}
                    </div>
                    <h2 className="font-title text-title-lg text-light-on-surface dark:text-dark-on-surface">
                      {inc.title}
                    </h2>
                    <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      {inc.description}
                    </p>
                  </div>

                  <div className="flex items-center gap-gutter-xs shrink-0">
                    <span
                      className={`inline-flex items-center px-gutter-sm py-gutter-xs rounded-full font-label text-label-sm ${SEVERITY_PILL[inc.severity]}`}
                    >
                      {inc.severity}
                    </span>
                    <span
                      className={`inline-flex items-center px-gutter-sm py-gutter-xs rounded-full font-label text-label-sm ${STATUS_PILL[inc.status]}`}
                    >
                      {inc.status}
                    </span>
                  </div>
                </div>

                <div className="pt-gutter-sm border-t border-light-outline-variant/60 dark:border-dark-outline-variant/60 flex flex-wrap items-center justify-between gap-gutter-md">
                  <span className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Reported by {inc.reportedBy} • {inc.reportedAt}
                    {inc.equipmentRef ? ` • ${inc.equipmentRef}` : ''}
                  </span>

                  <div className="flex flex-wrap items-center gap-gutter-sm">
                    <select
                      aria-label={`Change status for ${inc.code}`}
                      value={inc.status}
                      onChange={(e) =>
                        onUpdateStatus(inc.id, e.target.value as IncidentStatus)
                      }
                      className="px-2.5 py-1 rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface font-label text-label-sm cursor-pointer"
                    >
                      <option value="Open">Open</option>
                      <option value="Investigating">Investigating</option>
                      <option value="Resolved">Resolved</option>
                    </select>

                    <button
                      type="button"
                      onClick={() => handleEscalateToAction(inc)}
                      className="inline-flex items-center gap-1 px-3 py-1 rounded border border-light-outline-variant dark:border-dark-outline-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface font-label text-label-sm transition-colors cursor-pointer"
                    >
                      <span className="material-symbols-outlined text-[15px]" aria-hidden="true">
                        add_task
                      </span>
                      <span>Create Action</span>
                    </button>
                  </div>
                </div>
              </article>
            );
          })
        )}
      </section>

      {/* New Incident Modal */}
      {showNewModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40"
          role="dialog"
          aria-modal="true"
          aria-labelledby="new-incident-title"
        >
          <form
            onSubmit={handleSubmit}
            className="w-full max-w-lg p-gutter-lg rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-gutter-md"
          >
            <div className="flex items-start justify-between">
              <div>
                <h2
                  id="new-incident-title"
                  className="font-headline text-title-lg text-light-on-surface dark:text-dark-on-surface"
                >
                  Log Clinical Safety Incident
                </h2>
                <p className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mt-0.5">
                  {activeClinic.name} ({activeClinic.code})
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowNewModal(false)}
                aria-label="Close modal"
                className="text-light-on-surface-variant hover:text-light-on-surface cursor-pointer"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            <div className="flex flex-col gap-gutter-xs">
              <label htmlFor="inc-title" className="font-label text-label-md">
                Summary
              </label>
              <input
                id="inc-title"
                required
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Autoclave drying cycle fault code E14"
                className="px-3 py-2 rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container font-body text-body-md focus:outline-none focus:ring-2 focus:ring-light-primary"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm">
              <div className="flex flex-col gap-gutter-xs">
                <label htmlFor="inc-cat" className="font-label text-label-md">
                  Category
                </label>
                <select
                  id="inc-cat"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="px-3 py-2 rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container font-body text-body-md"
                >
                  <option>Sterilisation & Hygiene</option>
                  <option>Radiation & CBCT</option>
                  <option>Emergency Readiness</option>
                  <option>Clinical Waste</option>
                  <option>Equipment Fault</option>
                </select>
              </div>

              <div className="flex flex-col gap-gutter-xs">
                <label htmlFor="inc-sev" className="font-label text-label-md">
                  Severity
                </label>
                <select
                  id="inc-sev"
                  value={severity}
                  onChange={(e) => setSeverity(e.target.value as IncidentSeverity)}
                  className="px-3 py-2 rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container font-body text-body-md"
                >
                  <option value="Low">Low</option>
                  <option value="Medium">Medium</option>
                  <option value="High">High</option>
                  <option value="Critical">Critical</option>
                </select>
              </div>
            </div>

            <div className="flex flex-col gap-gutter-xs">
              <label htmlFor="inc-eq" className="font-label text-label-md">
                Equipment / room reference (optional)
              </label>
              <input
                id="inc-eq"
                type="text"
                value={equipmentRef}
                onChange={(e) => setEquipmentRef(e.target.value)}
                placeholder="e.g. AUTOCLAVE-BRU-02 or Chair 4"
                className="px-3 py-2 rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container font-body text-body-md"
              />
            </div>

            <div className="flex flex-col gap-gutter-xs">
              <label htmlFor="inc-desc" className="font-label text-label-md">
                Description & immediate containment
              </label>
              <textarea
                id="inc-desc"
                required
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Detail what happened and steps taken to protect patients and staff..."
                className="px-3 py-2 rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container font-body text-body-md"
              />
            </div>

            <div className="flex items-center justify-end gap-gutter-sm pt-gutter-xs">
              <button
                type="button"
                onClick={() => setShowNewModal(false)}
                className="px-4 py-2 rounded font-label text-label-md text-light-on-surface-variant hover:bg-light-surface-container-low cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded bg-light-primary text-light-on-primary font-label text-label-md hover:bg-light-primary-container cursor-pointer"
              >
                Submit Incident
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
