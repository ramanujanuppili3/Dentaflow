import React, { useState } from 'react';
import {
  AuditSignoff,
  ChecklistCategoryId,
  ChecklistItem,
  ChecklistTemplate,
  Clinic,
  IncidentSeverity,
  ItemStatus,
  ShiftType,
  StaffMember,
} from '../types/dentaflow';
import { DATE_LABEL } from '../data/seedData';

interface QualityChecklistModuleProps {
  templates: ChecklistTemplate[];
  activeCategoryId: ChecklistCategoryId;
  onSelectCategory: (id: ChecklistCategoryId) => void;
  activeClinic: Clinic;
  activeShift: ShiftType;
  activeUser: StaffMember;
  signoffs: AuditSignoff[];
  onSetItemStatus: (
    categoryId: ChecklistCategoryId,
    itemId: string,
    status: ItemStatus
  ) => void;
  onUpdateNote: (
    categoryId: ChecklistCategoryId,
    itemId: string,
    notes: string
  ) => void;
  onAddItem: (
    categoryId: ChecklistCategoryId,
    title: string,
    detail: string
  ) => void;
  onDeleteItem: (categoryId: ChecklistCategoryId, itemId: string) => void;
  onSignOff: (categoryId: ChecklistCategoryId, notes?: string) => AuditSignoff;
  onFlagAndLogIncident: (input: {
    title: string;
    category: string;
    severity: IncidentSeverity;
    description: string;
    equipmentRef?: string;
    sourceChecklistCode?: string;
    linkToItem: { categoryId: ChecklistCategoryId; itemId: string };
  }) => void;
  onGoToReports: () => void;
  onGoToIncidents: () => void;
}

export const QualityChecklistModule: React.FC<QualityChecklistModuleProps> = ({
  templates,
  activeCategoryId,
  onSelectCategory,
  activeClinic,
  activeShift,
  activeUser,
  signoffs,
  onSetItemStatus,
  onUpdateNote,
  onAddItem,
  onDeleteItem,
  onSignOff,
  onFlagAndLogIncident,
  onGoToReports,
  onGoToIncidents,
}) => {
  const [expandedItemId, setExpandedItemId] = useState<string | null>(null);
  const [addingItem, setAddingItem] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newDetail, setNewDetail] = useState('');
  const [latestBannerSignoff, setLatestBannerSignoff] = useState<AuditSignoff | null>(
    null
  );
  const [flagModalItem, setFlagModalItem] = useState<ChecklistItem | null>(null);
  const [flagSeverity, setFlagSeverity] = useState<IncidentSeverity>('High');
  const [flagDescription, setFlagDescription] = useState('');

  const activeTemplate =
    templates.find((t) => t.id === activeCategoryId) ?? templates[0];

  if (!activeTemplate) {
    return null;
  }

  const items = activeTemplate.items;
  const totalCount = items.length;
  const passedCount = items.filter((i) => i.status === 'passed').length;
  const flaggedCount = items.filter((i) => i.status === 'flagged').length;
  const pct = totalCount > 0 ? Math.round((passedCount / totalCount) * 100) : 0;

  const currentShiftSignoff =
    latestBannerSignoff &&
    latestBannerSignoff.clinicId === activeClinic.id &&
    latestBannerSignoff.shift === activeShift &&
    latestBannerSignoff.categoryId === activeTemplate.id
      ? latestBannerSignoff
      : signoffs.find(
          (s) =>
            s.clinicId === activeClinic.id &&
            s.shift === activeShift &&
            s.dateLabel === DATE_LABEL &&
            s.categoryId === activeTemplate.id
        ) ?? null;

  const handleSignOff = () => {
    const created = onSignOff(
      activeTemplate.id,
      flaggedCount > 0
        ? `${flaggedCount} flagged item(s) escalated for review.`
        : passedCount === totalCount
        ? 'All protocol checks passed verification.'
        : `${passedCount} of ${totalCount} items verified at sign-off.`
    );
    setLatestBannerSignoff(created);
  };

  const handleAddItemSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    onAddItem(activeTemplate.id, newTitle, newDetail);
    setNewTitle('');
    setNewDetail('');
    setAddingItem(false);
  };

  const handleFlagSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!flagModalItem || !flagDescription.trim()) return;
    onFlagAndLogIncident({
      title: `Non-conformance: ${flagModalItem.title}`,
      category: activeTemplate.label,
      severity: flagSeverity,
      description: flagDescription.trim(),
      equipmentRef: activeClinic.autoclaves[0],
      sourceChecklistCode: flagModalItem.code,
      linkToItem: { categoryId: activeTemplate.id, itemId: flagModalItem.id },
    });
    setFlagModalItem(null);
    setFlagDescription('');
    setFlagSeverity('High');
  };

  const renderStatusPill = (status: ItemStatus) => {
    if (status === 'passed') {
      return (
        <span className="inline-flex items-center px-gutter-sm py-gutter-xs rounded-full bg-success-container text-on-success-container font-label text-label-sm whitespace-nowrap">
          Passed
        </span>
      );
    }
    if (status === 'flagged') {
      return (
        <span className="inline-flex items-center px-gutter-sm py-gutter-xs rounded-full bg-light-error-container text-light-on-error-container dark:bg-dark-error-container dark:text-dark-on-error-container font-label text-label-sm whitespace-nowrap">
          Flagged
        </span>
      );
    }
    return (
      <span className="inline-flex items-center px-gutter-sm py-gutter-xs rounded-full bg-warning-container text-on-warning-container font-label text-label-sm whitespace-nowrap">
        Pending
      </span>
    );
  };

  return (
    <div className="flex flex-col gap-gutter-lg">
      {/* Page Header + Primary Sign Off Action */}
      <div className="flex flex-wrap items-end justify-between gap-gutter-md">
        <div className="flex flex-col gap-gutter-xs">
          <h1 className="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface">
            Quality Checklist Module
          </h1>
          <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Complete daily clinical safety protocols and sign off equipment verification.
          </p>
        </div>

        <button
          type="button"
          data-demo="signoff-btn"
          onClick={handleSignOff}
          className="inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-gutter-sm rounded bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container transition-colors cursor-pointer whitespace-nowrap"
        >
          <span className="material-symbols-outlined text-title-md" aria-hidden="true">
            verified
          </span>
          <span>Sign Off Audit</span>
        </button>
      </div>

      {/* Category Tabs + Progress Bar Card */}
      <div
        data-demo="progress-card"
        className="p-gutter-lg rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-gutter-md"
      >
        <div className="flex flex-wrap items-center justify-between gap-gutter-md">
          <div
            data-demo="template-tabs"
            className="flex flex-wrap items-center gap-gutter-xs"
            role="tablist"
            aria-label="Checklist templates"
          >
            {templates.map((tpl) => {
              const selected = tpl.id === activeTemplate.id;
              return (
                <button
                  key={tpl.id}
                  data-demo={`tab-${tpl.id}`}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => {
                    onSelectCategory(tpl.id);
                    setExpandedItemId(null);
                  }}
                  className={`px-gutter-md py-gutter-sm rounded font-label text-label-md transition-colors cursor-pointer whitespace-nowrap ${
                    selected
                      ? 'bg-light-secondary-container text-light-on-secondary-container dark:bg-dark-secondary-container dark:text-dark-on-secondary-container'
                      : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container'
                  }`}
                >
                  {tpl.label}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-gutter-md">
            {flaggedCount > 0 && (
              <span className="font-mono text-mono-sm text-light-error dark:text-dark-error tabular-nums">
                {flaggedCount} flagged
              </span>
            )}
            <span className="font-mono text-mono-md text-light-on-surface dark:text-dark-on-surface tabular-nums">
              {passedCount} / {totalCount} verified ({pct}%)
            </span>
          </div>
        </div>

        <div className="w-full h-2 rounded-full bg-light-surface-container dark:bg-dark-surface-container-high overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-200 ${
              pct === 100 && flaggedCount === 0
                ? 'bg-success'
                : 'bg-light-primary dark:bg-dark-primary'
            }`}
            style={{ width: `${pct}%` }}
          />
        </div>
      </div>

      {/* Checklist Items */}
      <section
        data-demo="checklist-section"
        aria-label="Checklist verification items"
        className="flex flex-col gap-gutter-sm"
      >
        {items.map((item) => {
          const isChecked = item.status === 'passed';
          const isExpanded = expandedItemId === item.id;
          const displayDetail =
            item.status === 'passed' && item.verifiedAt && !item.detail.includes('Verified')
              ? `${item.detail.replace(/•?\s*Pending (sign-off|check)/i, '').trim()} • Verified ${item.verifiedAt}`
              : item.status === 'flagged' && item.linkedIncidentId
              ? `${item.detail.replace(/•?\s*Pending (sign-off|check)/i, '').trim()} • Escalated (${item.linkedIncidentId})`
              : item.detail;

          return (
            <article
              key={item.id}
              data-demo={`check-row-${item.code}`}
              data-checked={isChecked}
              className={`rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-low border transition-colors ${
                item.status === 'flagged'
                  ? 'border-light-error/50 dark:border-dark-error/50'
                  : 'border-light-outline-variant dark:border-dark-outline-variant'
              }`}
            >
              <div className="p-gutter-md flex flex-wrap items-center justify-between gap-gutter-md">
                <div className="flex items-start gap-gutter-md min-w-0 flex-1">
                  <input
                    type="checkbox"
                    data-demo={`check-input-${item.code}`}
                    checked={isChecked}
                    aria-label={`Verify ${item.code}: ${item.title}`}
                    onChange={(e) =>
                      onSetItemStatus(
                        activeTemplate.id,
                        item.id,
                        e.target.checked ? 'passed' : 'pending'
                      )
                    }
                    className="mt-1 w-5 h-5 rounded border-light-outline-variant dark:border-dark-outline-variant text-light-primary accent-light-primary focus:ring-light-primary cursor-pointer shrink-0"
                  />
                  <div className="flex flex-col gap-gutter-xs min-w-0">
                    <div className="flex flex-wrap items-center gap-gutter-sm">
                      <span className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant shrink-0">
                        {item.code}
                      </span>
                      <h2 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                        {item.title}
                      </h2>
                    </div>
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      <span>{displayDetail}</span>
                      {item.notes && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="text-light-primary dark:text-dark-primary">
                            Note attached
                          </span>
                        </>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-gutter-sm shrink-0">
                  <button
                    type="button"
                    onClick={() =>
                      setExpandedItemId(isExpanded ? null : item.id)
                    }
                    aria-expanded={isExpanded}
                    aria-label={`Details and notes for ${item.code}`}
                    title="Notes & actions"
                    className="inline-flex items-center justify-center w-8 h-8 rounded text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container transition-colors cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                      {isExpanded ? 'expand_less' : 'edit_note'}
                    </span>
                  </button>
                  {renderStatusPill(item.status)}
                </div>
              </div>

              {isExpanded && (
                <div className="px-gutter-md pb-gutter-md pt-gutter-sm border-t border-light-outline-variant/60 dark:border-dark-outline-variant/60 bg-light-surface-container-low/50 dark:bg-dark-surface-container/40 flex flex-col gap-gutter-sm">
                  <div className="flex flex-col gap-gutter-xs">
                    <label
                      htmlFor={`note-${item.id}`}
                      className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant"
                    >
                      Verification reading / clinician note
                    </label>
                    <textarea
                      id={`note-${item.id}`}
                      rows={2}
                      value={item.notes ?? ''}
                      onChange={(e) =>
                        onUpdateNote(activeTemplate.id, item.id, e.target.value)
                      }
                      placeholder="Enter autoclave cycle reading, batch number, or observation..."
                      className="w-full px-3 py-2 rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface font-body text-body-sm focus:outline-none focus:ring-2 focus:ring-light-primary"
                    />
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
                    <div className="flex flex-wrap items-center gap-gutter-sm">
                      <button
                        type="button"
                        onClick={() => {
                          setFlagModalItem(item);
                          setFlagDescription(item.notes ?? '');
                        }}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-light-error/40 text-light-error dark:text-dark-error hover:bg-light-error-container/50 dark:hover:bg-dark-error-container/40 font-label text-label-sm transition-colors cursor-pointer"
                      >
                        <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                          report_problem
                        </span>
                        <span>Flag & Log Incident</span>
                      </button>
                      {item.linkedIncidentId && (
                        <button
                          type="button"
                          onClick={onGoToIncidents}
                          className="font-mono text-mono-sm text-light-primary dark:text-dark-primary hover:underline cursor-pointer"
                        >
                          View {item.linkedIncidentId}
                        </button>
                      )}
                    </div>
                    <div className="flex items-center gap-gutter-sm">
                      {item.verifiedBy && (
                        <span className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                          Last updated by {item.verifiedBy}
                        </span>
                      )}
                      {items.length > 1 && (
                        <button
                          type="button"
                          onClick={() => onDeleteItem(activeTemplate.id, item.id)}
                          className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-error dark:hover:text-dark-error cursor-pointer"
                        >
                          Remove
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </article>
          );
        })}

        {/* Add Custom Protocol Check */}
        {!addingItem ? (
          <div className="pt-1 flex justify-start">
            <button
              type="button"
              onClick={() => setAddingItem(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-primary dark:hover:text-dark-primary hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container font-label text-label-md transition-colors cursor-pointer"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                add
              </span>
              <span>Add protocol check</span>
            </button>
          </div>
        ) : (
          <form
            onSubmit={handleAddItemSubmit}
            className="p-gutter-md rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-gutter-sm"
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-sm">
              <input
                type="text"
                required
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="Protocol check title (e.g. Check suction trap filters)"
                className="px-3 py-2 rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface font-body text-body-md focus:outline-none focus:ring-2 focus:ring-light-primary"
              />
              <input
                type="text"
                value={newDetail}
                onChange={(e) => setNewDetail(e.target.value)}
                placeholder="Reference / tolerance (e.g. Chairs 1–6 • Daily opening)"
                className="px-3 py-2 rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface font-body text-body-md focus:outline-none focus:ring-2 focus:ring-light-primary"
              />
            </div>
            <div className="flex items-center justify-end gap-gutter-sm">
              <button
                type="button"
                onClick={() => {
                  setAddingItem(false);
                  setNewTitle('');
                  setNewDetail('');
                }}
                className="px-3 py-1.5 rounded font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-low cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-1.5 rounded bg-light-primary text-light-on-primary font-label text-label-md hover:bg-light-primary-container cursor-pointer"
              >
                Add check
              </button>
            </div>
          </form>
        )}
      </section>

      {/* Sign-off Banner (faithful to Stitch HTML) */}
      {currentShiftSignoff && (
        <div
          role="status"
          data-demo="signoff-banner"
          className="flex flex-wrap items-center justify-between gap-gutter-md p-gutter-md rounded-md bg-success-container text-on-success-container"
        >
          <div className="flex items-center gap-gutter-sm">
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              check_circle
            </span>
            <span className="font-label text-label-md">
              Audit signed off by {currentShiftSignoff.signedBy} at{' '}
              {currentShiftSignoff.signedAt} ({currentShiftSignoff.passedCount}/
              {currentShiftSignoff.totalCount} verified).
            </span>
          </div>
          <button
            type="button"
            onClick={onGoToReports}
            className="font-label text-label-sm underline underline-offset-2 hover:opacity-80 cursor-pointer whitespace-nowrap"
          >
            View audit log
          </button>
        </div>
      )}

      {/* Flag & Log Incident Modal */}
      {flagModalItem && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40"
          role="dialog"
          aria-modal="true"
          aria-labelledby="flag-modal-title"
        >
          <form
            onSubmit={handleFlagSubmit}
            className="w-full max-w-lg p-gutter-lg rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-gutter-md"
          >
            <div className="flex items-start justify-between gap-gutter-md">
              <div>
                <h2
                  id="flag-modal-title"
                  className="font-headline text-title-lg text-light-on-surface dark:text-dark-on-surface"
                >
                  Flag Check & Log Incident
                </h2>
                <p className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mt-0.5">
                  {flagModalItem.code} • {activeUser.name}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setFlagModalItem(null)}
                aria-label="Close modal"
                className="text-light-on-surface-variant hover:text-light-on-surface cursor-pointer"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            <p className="font-body text-body-md text-light-on-surface dark:text-dark-on-surface">
              {flagModalItem.title}
            </p>

            <div className="flex flex-col gap-gutter-xs">
              <label
                htmlFor="flag-severity"
                className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface"
              >
                Severity
              </label>
              <select
                id="flag-severity"
                value={flagSeverity}
                onChange={(e) => setFlagSeverity(e.target.value as IncidentSeverity)}
                className="px-3 py-2 rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface font-body text-body-md focus:outline-none focus:ring-2 focus:ring-light-primary"
              >
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
                <option value="Critical">Critical</option>
              </select>
            </div>

            <div className="flex flex-col gap-gutter-xs">
              <label
                htmlFor="flag-desc"
                className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface"
              >
                Failure details & immediate containment
              </label>
              <textarea
                id="flag-desc"
                required
                rows={3}
                value={flagDescription}
                onChange={(e) => setFlagDescription(e.target.value)}
                placeholder="Describe what failed verification and whether equipment was quarantined..."
                className="px-3 py-2 rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface font-body text-body-md focus:outline-none focus:ring-2 focus:ring-light-primary"
              />
            </div>

            <div className="flex items-center justify-end gap-gutter-sm pt-gutter-xs">
              <button
                type="button"
                onClick={() => setFlagModalItem(null)}
                className="px-4 py-2 rounded font-label text-label-md text-light-on-surface-variant hover:bg-light-surface-container-low cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded bg-light-error text-light-on-error font-label text-label-md hover:opacity-90 cursor-pointer"
              >
                Flag & Escalate
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
