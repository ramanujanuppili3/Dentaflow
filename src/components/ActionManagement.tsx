import React, { useState } from 'react';
import {
  ActionPriority,
  ActionStatus,
  Clinic,
  CorrectiveAction,
  StaffMember,
} from '../types/dentaflow';

interface ActionManagementProps {
  actions: CorrectiveAction[];
  clinics: Clinic[];
  staff: StaffMember[];
  activeClinic: Clinic;
  onCreateAction: (input: {
    title: string;
    description: string;
    owner: string;
    dueDate: string;
    priority: ActionPriority;
    sourceRef?: string;
    clinicId?: string;
  }) => void;
  onUpdateStatus: (actionId: string, status: ActionStatus) => void;
}

const PRIORITY_PILL: Record<ActionPriority, string> = {
  Low: 'bg-light-surface-container text-light-on-surface-variant dark:bg-dark-surface-container-high dark:text-dark-on-surface-variant',
  Medium: 'bg-light-secondary-container text-light-on-secondary-container dark:bg-dark-secondary-container dark:text-dark-on-secondary-container',
  High: 'bg-warning-container text-on-warning-container',
  Urgent: 'bg-light-error-container text-light-on-error-container dark:bg-dark-error-container dark:text-dark-on-error-container',
};

const STATUS_PILL: Record<ActionStatus, string> = {
  Open: 'bg-warning-container text-on-warning-container',
  'In Progress': 'bg-light-secondary-container text-light-on-secondary-container dark:bg-dark-secondary-container dark:text-dark-on-secondary-container',
  Completed: 'bg-success-container text-on-success-container',
};

export const ActionManagement: React.FC<ActionManagementProps> = ({
  actions,
  clinics,
  staff,
  activeClinic,
  onCreateAction,
  onUpdateStatus,
}) => {
  const [filter, setFilter] = useState<'All' | ActionStatus>('All');
  const [showNewModal, setShowNewModal] = useState(false);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [owner, setOwner] = useState(staff[0]?.name ?? 'Dr. S. Vermeulen');
  const [dueDate, setDueDate] = useState('2026-12-28');
  const [priority, setPriority] = useState<ActionPriority>('Medium');
  const [sourceRef, setSourceRef] = useState('');

  const filtered = actions.filter(
    (act) => filter === 'All' || act.status === filter
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    onCreateAction({
      title,
      description: description.trim() || 'Scheduled clinical quality follow-up.',
      owner,
      dueDate,
      priority,
      sourceRef,
      clinicId: activeClinic.id,
    });
    setTitle('');
    setDescription('');
    setSourceRef('');
    setPriority('Medium');
    setShowNewModal(false);
  };

  return (
    <div className="flex flex-col gap-gutter-lg">
      <div className="flex flex-wrap items-end justify-between gap-gutter-md">
        <div className="flex flex-col gap-gutter-xs">
          <h1 className="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface">
            Action Management
          </h1>
          <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Track corrective and preventive actions (CAPA) from audit findings and incidents to closure.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowNewModal(true)}
          className="inline-flex items-center gap-gutter-sm px-gutter-md py-gutter-sm rounded bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container transition-colors cursor-pointer whitespace-nowrap"
        >
          <span className="material-symbols-outlined text-title-md" aria-hidden="true">
            add_task
          </span>
          <span>New Action</span>
        </button>
      </div>

      {/* Filter Tabs */}
      <div
        data-demo="actions-filters"
        className="p-gutter-md rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant flex flex-wrap items-center justify-between gap-gutter-md"
      >
        <div className="flex flex-wrap items-center gap-gutter-xs">
          {(['All', 'Open', 'In Progress', 'Completed'] as const).map((status) => {
            const active = filter === status;
            const count =
              status === 'All'
                ? actions.length
                : actions.filter((a) => a.status === status).length;
            return (
              <button
                key={status}
                type="button"
                onClick={() => setFilter(status)}
                className={`px-gutter-md py-gutter-sm rounded font-label text-label-md transition-colors cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
                  active
                    ? 'bg-light-secondary-container text-light-on-secondary-container dark:bg-dark-secondary-container dark:text-dark-on-secondary-container'
                    : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container'
                }`}
              >
                <span>{status}</span>
                <span className="font-mono text-[11px] tabular-nums opacity-75">
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Actions Table / Cards */}
      <div
        data-demo="actions-table"
        className="rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant overflow-x-auto"
      >
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-light-surface-container-low dark:bg-dark-surface-container border-b border-light-outline-variant dark:border-dark-outline-variant">
              <th className="py-3 px-4 font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant whitespace-nowrap">
                ID
              </th>
              <th className="py-3 px-4 font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Corrective Action
              </th>
              <th className="py-3 px-4 font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant whitespace-nowrap">
                Site
              </th>
              <th className="py-3 px-4 font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant whitespace-nowrap">
                Owner
              </th>
              <th className="py-3 px-4 font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant whitespace-nowrap">
                Due Date
              </th>
              <th className="py-3 px-4 font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant whitespace-nowrap">
                Priority
              </th>
              <th className="py-3 px-4 font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant whitespace-nowrap">
                Status
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-light-outline-variant/60 dark:divide-dark-outline-variant/60">
            {filtered.map((act) => {
              const clinic = clinics.find((c) => c.id === act.clinicId);
              return (
                <tr
                  key={act.id}
                  className="hover:bg-light-surface-container-low/50 dark:hover:bg-dark-surface-container/40 transition-colors"
                >
                  <td className="py-3.5 px-4 font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant whitespace-nowrap align-top">
                    <div>{act.code}</div>
                    {act.sourceRef && (
                      <div className="text-[11px] text-light-primary dark:text-dark-primary">
                        {act.sourceRef}
                      </div>
                    )}
                  </td>
                  <td className="py-3.5 px-4 align-top max-w-md">
                    <div className="font-title text-body-lg font-semibold text-light-on-surface dark:text-dark-on-surface">
                      {act.title}
                    </div>
                    <div className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mt-0.5">
                      {act.description}
                    </div>
                  </td>
                  <td className="py-3.5 px-4 font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant whitespace-nowrap align-top">
                    {clinic?.code ?? act.clinicId}
                  </td>
                  <td className="py-3.5 px-4 font-body text-body-md text-light-on-surface dark:text-dark-on-surface whitespace-nowrap align-top">
                    {act.owner}
                  </td>
                  <td className="py-3.5 px-4 font-mono text-mono-sm text-light-on-surface dark:text-dark-on-surface tabular-nums whitespace-nowrap align-top">
                    {act.dueDate}
                  </td>
                  <td className="py-3.5 px-4 whitespace-nowrap align-top">
                    <span
                      className={`inline-flex items-center px-gutter-sm py-gutter-xs rounded-full font-label text-label-sm ${PRIORITY_PILL[act.priority]}`}
                    >
                      {act.priority}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 whitespace-nowrap align-top">
                    <div className="flex items-center gap-2">
                      <span
                        className={`inline-flex items-center px-gutter-sm py-gutter-xs rounded-full font-label text-label-sm ${STATUS_PILL[act.status]}`}
                      >
                        {act.status}
                      </span>
                      <select
                        aria-label={`Update status for ${act.code}`}
                        value={act.status}
                        onChange={(e) =>
                          onUpdateStatus(act.id, e.target.value as ActionStatus)
                        }
                        className="px-1.5 py-1 rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface font-body text-body-sm cursor-pointer"
                      >
                        <option value="Open">Open</option>
                        <option value="In Progress">In Progress</option>
                        <option value="Completed">Completed</option>
                      </select>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* New Action Modal */}
      {showNewModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40"
          role="dialog"
          aria-modal="true"
          aria-labelledby="new-action-title"
        >
          <form
            onSubmit={handleSubmit}
            className="w-full max-w-lg p-gutter-lg rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-gutter-md"
          >
            <div className="flex items-start justify-between">
              <div>
                <h2
                  id="new-action-title"
                  className="font-headline text-title-lg text-light-on-surface dark:text-dark-on-surface"
                >
                  Create Corrective Action
                </h2>
                <p className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mt-0.5">
                  Assigned site: {activeClinic.name} ({activeClinic.code})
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
              <label htmlFor="act-title" className="font-label text-label-md">
                Action title
              </label>
              <input
                id="act-title"
                required
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Calibrate ultrasonic tank timer"
                className="px-3 py-2 rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container font-body text-body-md"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm">
              <div className="flex flex-col gap-gutter-xs">
                <label htmlFor="act-owner" className="font-label text-label-md">
                  Owner
                </label>
                <select
                  id="act-owner"
                  value={owner}
                  onChange={(e) => setOwner(e.target.value)}
                  className="px-3 py-2 rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container font-body text-body-md"
                >
                  {staff.map((m) => (
                    <option key={m.id} value={m.name}>
                      {m.name} ({m.role})
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex flex-col gap-gutter-xs">
                <label htmlFor="act-prio" className="font-label text-label-md">
                  Priority
                </label>
                <select
                  id="act-prio"
                  value={priority}
                  onChange={(e) => setPriority(e.target.value as ActionPriority)}
                  className="px-3 py-2 rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container font-body text-body-md"
                >
                  <option value="Low">Low</option>
                  <option value="Medium">Medium</option>
                  <option value="High">High</option>
                  <option value="Urgent">Urgent</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm">
              <div className="flex flex-col gap-gutter-xs">
                <label htmlFor="act-due" className="font-label text-label-md">
                  Due date
                </label>
                <input
                  id="act-due"
                  type="date"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  className="px-3 py-2 rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container font-mono text-mono-sm"
                />
              </div>

              <div className="flex flex-col gap-gutter-xs">
                <label htmlFor="act-ref" className="font-label text-label-md">
                  Reference code (optional)
                </label>
                <input
                  id="act-ref"
                  type="text"
                  value={sourceRef}
                  onChange={(e) => setSourceRef(e.target.value)}
                  placeholder="e.g. INC-2026-041"
                  className="px-3 py-2 rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container font-mono text-mono-sm"
                />
              </div>
            </div>

            <div className="flex flex-col gap-gutter-xs">
              <label htmlFor="act-desc" className="font-label text-label-md">
                Details
              </label>
              <textarea
                id="act-desc"
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Outline required steps and verification criteria..."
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
                Save Action
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
