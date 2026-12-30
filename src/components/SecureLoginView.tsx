import React, { useState } from 'react';
import { Clinic, StaffMember } from '../types/dentaflow';

interface SecureLoginViewProps {
  staff: StaffMember[];
  clinics: Clinic[];
  activeUserId: string;
  activeClinicId: string;
  onSignIn: (userId: string, clinicId: string) => void;
  onResetDemoData: () => void;
}

export const SecureLoginView: React.FC<SecureLoginViewProps> = ({
  staff,
  clinics,
  activeUserId,
  activeClinicId,
  onSignIn,
  onResetDemoData,
}) => {
  const [selectedUserId, setSelectedUserId] = useState(activeUserId);
  const [selectedClinicId, setSelectedClinicId] = useState(activeClinicId);

  const selectedUser = staff.find((s) => s.id === selectedUserId) ?? staff[0];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSignIn(selectedUserId, selectedClinicId);
  };

  return (
    <div className="min-h-screen bg-light-surface dark:bg-dark-surface flex flex-col items-center justify-center px-page-margin py-gutter-xl">
      <div className="w-full max-w-md flex flex-col gap-gutter-lg">
        <div className="flex items-center justify-center gap-gutter-sm">
          <div className="w-10 h-10 rounded bg-light-primary text-light-on-primary flex items-center justify-center">
            <span className="material-symbols-outlined text-headline-md" aria-hidden="true">
              clinical_notes
            </span>
          </div>
          <span className="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface">
            Dentaflow
          </span>
        </div>

        <form
          onSubmit={handleSubmit}
          className="p-gutter-lg rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-gutter-md"
        >
          <div className="flex flex-col gap-gutter-xs">
            <h1 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
              Clinic Role Sign-In
            </h1>
            <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Select your clinician profile and assigned clinic to continue quality auditing.
            </p>
          </div>

          <div className="flex flex-col gap-gutter-xs">
            <label className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">
              Staff Role
            </label>
            <div className="flex flex-col gap-gutter-xs">
              {staff.map((member) => {
                const selected = member.id === selectedUserId;
                return (
                  <button
                    key={member.id}
                    type="button"
                    onClick={() => {
                      setSelectedUserId(member.id);
                      setSelectedClinicId(member.defaultClinicId);
                    }}
                    className={`w-full text-left px-gutter-md py-gutter-sm rounded border flex items-center justify-between gap-gutter-sm transition-colors cursor-pointer ${
                      selected
                        ? 'border-light-primary bg-light-secondary-container/60 text-light-on-secondary-container dark:border-dark-primary dark:bg-dark-secondary-container/60 dark:text-dark-on-secondary-container'
                        : 'border-light-outline-variant dark:border-dark-outline-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface'
                    }`}
                  >
                    <div className="flex items-center gap-gutter-sm">
                      <span className="w-8 h-8 rounded-full bg-light-surface-container dark:bg-dark-surface-container-high font-mono text-mono-sm flex items-center justify-center text-light-on-surface dark:text-dark-on-surface">
                        {member.initials}
                      </span>
                      <div className="flex flex-col">
                        <span className="font-label text-label-md">{member.name}</span>
                        <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                          {member.role}
                        </span>
                      </div>
                    </div>
                    {selected && (
                      <span className="material-symbols-outlined text-title-md text-light-primary dark:text-dark-primary">
                        check_circle
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex flex-col gap-gutter-xs">
            <label
              htmlFor="clinic-select"
              className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface"
            >
              Clinic Site
            </label>
            <select
              id="clinic-select"
              value={selectedClinicId}
              onChange={(e) => setSelectedClinicId(e.target.value)}
              className="px-gutter-md py-gutter-sm rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface font-body text-body-md focus:outline-none focus:ring-2 focus:ring-light-primary"
            >
              {clinics.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} ({c.code}) — {c.city}
                </option>
              ))}
            </select>
          </div>

          <button
            type="submit"
            className="w-full inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-2.5 rounded bg-light-primary hover:bg-light-primary-container text-light-on-primary font-label text-label-lg transition-colors cursor-pointer"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              login
            </span>
            <span>Continue as {selectedUser.name}</span>
          </button>

          <div className="pt-gutter-sm border-t border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-between">
            <span className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Local workspace session
            </span>
            <button
              type="button"
              onClick={onResetDemoData}
              className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-error dark:hover:text-dark-error transition-colors cursor-pointer"
            >
              Reset sample data
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
