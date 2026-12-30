import React, { useState } from 'react';
import { Clinic, NavRoute, ShiftType, StaffMember } from '../types/dentaflow';
import { DATE_LABEL } from '../data/seedData';

interface AppShellProps {
  activeRoute: NavRoute;
  onNavigate: (route: NavRoute) => void;
  clinics: Clinic[];
  activeClinic: Clinic;
  onSelectClinic: (clinicId: string) => void;
  activeShift: ShiftType;
  onSelectShift: (shift: ShiftType) => void;
  activeUser: StaffMember;
  onSignOut: () => void;
  openIncidentsCount: number;
  openActionsCount: number;
  darkMode: boolean;
  onToggleDarkMode: () => void;
  onStartDemo: () => void;
  children: React.ReactNode;
}

const NAV_ITEMS: { id: NavRoute; label: string }[] = [
  { id: 'dashboard', label: 'Dashboard' },
  { id: 'checklists', label: 'Checklists' },
  { id: 'incidents', label: 'Incidents' },
  { id: 'actions', label: 'Actions' },
  { id: 'reports', label: 'Reports' },
];

export const AppShell: React.FC<AppShellProps> = ({
  activeRoute,
  onNavigate,
  clinics,
  activeClinic,
  onSelectClinic,
  activeShift,
  onSelectShift,
  activeUser,
  onSignOut,
  openIncidentsCount,
  openActionsCount,
  darkMode,
  onToggleDarkMode,
  onStartDemo,
  children,
}) => {
  const [clinicMenuOpen, setClinicMenuOpen] = useState(false);

  return (
    <div className="min-h-screen flex flex-col bg-light-surface text-light-on-surface dark:bg-dark-surface dark:text-dark-on-surface">
      {/* Persistent Top App Shell */}
      <header
        data-demo="header"
        className="bg-light-surface-container-lowest dark:bg-dark-surface-container-low border-b border-light-outline-variant dark:border-dark-outline-variant sticky top-0 z-30"
      >
        <div className="max-w-7xl mx-auto px-page-margin h-16 flex items-center justify-between gap-gutter-md">
          <div className="flex items-center gap-gutter-lg min-w-0">
            <button
              type="button"
              onClick={() => onNavigate('checklists')}
              className="flex items-center gap-gutter-sm shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-light-primary rounded"
            >
              <div className="w-8 h-8 rounded bg-light-primary text-light-on-primary dark:bg-dark-primary-container dark:text-dark-on-primary-container flex items-center justify-center">
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  clinical_notes
                </span>
              </div>
              <span className="font-headline text-title-lg text-light-on-surface dark:text-dark-on-surface whitespace-nowrap">
                Dentaflow
              </span>
            </button>

            <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-gutter-xs">
              {NAV_ITEMS.map((item) => {
                const isActive = activeRoute === item.id;
                const badgeCount =
                  item.id === 'incidents'
                    ? openIncidentsCount
                    : item.id === 'actions'
                    ? openActionsCount
                    : 0;
                return (
                  <button
                    key={item.id}
                    data-demo={`nav-${item.id}`}
                    type="button"
                    aria-current={isActive ? 'page' : undefined}
                    onClick={() => onNavigate(item.id)}
                    className={`px-gutter-md py-gutter-sm rounded font-label text-label-md transition-colors whitespace-nowrap shrink-0 flex items-center gap-1.5 cursor-pointer ${
                      isActive
                        ? 'bg-light-secondary-container text-light-on-secondary-container dark:bg-dark-secondary-container dark:text-dark-on-secondary-container'
                        : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container hover:text-light-on-surface dark:hover:text-dark-on-surface'
                    }`}
                  >
                    <span>{item.label}</span>
                    {badgeCount > 0 && (
                      <span
                        className={`font-mono text-[11px] tabular-nums ${
                          isActive
                            ? 'text-light-on-secondary-container dark:text-dark-on-secondary-container'
                            : 'text-light-outline dark:text-dark-outline'
                        }`}
                      >
                        {badgeCount}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>
          </div>

          <div className="flex items-center gap-gutter-md shrink-0">
            <div className="flex items-center gap-gutter-sm">
              <span className="hidden sm:inline-flex items-center px-gutter-sm py-gutter-xs rounded-full bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant whitespace-nowrap">
                {activeUser.role}
              </span>
              <span className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface hidden sm:inline whitespace-nowrap">
                {activeUser.name}
              </span>
            </div>

            <div className="flex items-center gap-gutter-xs">
              <button
                type="button"
                onClick={onStartDemo}
                title="Play narrated client presentation demo"
                className="inline-flex items-center gap-1.5 h-9 px-3 rounded border border-light-primary/35 dark:border-dark-primary/40 bg-light-secondary-container/60 dark:bg-dark-secondary-container/60 text-light-on-secondary-container dark:text-dark-on-secondary-container hover:bg-light-secondary-container dark:hover:bg-dark-secondary-container font-label text-label-sm transition-colors cursor-pointer whitespace-nowrap"
              >
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  play_circle
                </span>
                <span className="hidden lg:inline">Client Demo</span>
              </button>
              <button
                type="button"
                data-demo="theme-toggle"
                onClick={onToggleDarkMode}
                aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
                title={darkMode ? 'Light theme' : 'Dark theme'}
                className="inline-flex items-center justify-center w-9 h-9 rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high hover:text-light-on-surface dark:hover:text-dark-on-surface transition-colors cursor-pointer"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  {darkMode ? 'light_mode' : 'dark_mode'}
                </span>
              </button>
              <button
                type="button"
                onClick={onSignOut}
                aria-label="Sign out"
                title="Sign out / Switch role"
                className="inline-flex items-center justify-center w-9 h-9 rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high hover:text-light-on-surface dark:hover:text-dark-on-surface transition-colors cursor-pointer"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  logout
                </span>
              </button>
            </div>
          </div>
        </div>

        {/* Mobile navigation row */}
        <nav
          aria-label="Mobile navigation"
          className="flex md:hidden items-center gap-gutter-xs px-page-margin pb-gutter-sm overflow-x-auto"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeRoute === item.id;
            return (
              <button
                key={item.id}
                type="button"
                aria-current={isActive ? 'page' : undefined}
                onClick={() => onNavigate(item.id)}
                className={`px-3 py-1.5 rounded font-label text-label-md whitespace-nowrap shrink-0 cursor-pointer ${
                  isActive
                    ? 'bg-light-secondary-container text-light-on-secondary-container dark:bg-dark-secondary-container dark:text-dark-on-secondary-container'
                    : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-low'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Context sub-bar (Clinic site + Date/Shift) */}
        <div
          data-demo="context-bar"
          className="bg-light-surface-container-low dark:bg-dark-surface-container border-t border-light-outline-variant dark:border-dark-outline-variant"
        >
          <div className="max-w-7xl mx-auto px-page-margin py-gutter-sm flex flex-wrap items-center justify-between gap-gutter-md">
            <div className="relative">
              <button
                type="button"
                data-demo="clinic-switcher"
                onClick={() => setClinicMenuOpen((o) => !o)}
                aria-expanded={clinicMenuOpen}
                className="flex items-center gap-gutter-sm rounded px-1.5 py-0.5 -ml-1.5 hover:bg-light-surface-container dark:hover:bg-dark-surface-container-high transition-colors cursor-pointer"
              >
                <span
                  className="material-symbols-outlined text-light-on-surface-variant dark:text-dark-on-surface-variant text-title-md"
                  aria-hidden="true"
                >
                  location_on
                </span>
                <span className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">
                  {activeClinic.name} ({activeClinic.code})
                </span>
                <span
                  className="material-symbols-outlined text-light-on-surface-variant dark:text-dark-on-surface-variant text-[16px]"
                  aria-hidden="true"
                >
                  expand_more
                </span>
              </button>

              {clinicMenuOpen && (
                <>
                  <div
                    className="fixed inset-0 z-10"
                    onClick={() => setClinicMenuOpen(false)}
                    aria-hidden="true"
                  />
                  <div className="absolute left-0 top-full mt-1.5 w-64 rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant shadow-sm z-20 py-1">
                    {clinics.map((clinic) => {
                      const selected = clinic.id === activeClinic.id;
                      return (
                        <button
                          key={clinic.id}
                          type="button"
                          onClick={() => {
                            onSelectClinic(clinic.id);
                            setClinicMenuOpen(false);
                          }}
                          className={`w-full text-left px-3 py-2 flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                            selected
                              ? 'bg-light-secondary-container/70 text-light-on-secondary-container dark:bg-dark-secondary-container/70 dark:text-dark-on-secondary-container'
                              : 'hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface'
                          }`}
                        >
                          <div className="flex flex-col">
                            <span className="font-label text-label-md">{clinic.name}</span>
                            <span className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                              {clinic.code} • {clinic.chairs} chairs
                            </span>
                          </div>
                          {selected && (
                            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                              check
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </>
              )}
            </div>

            <button
              type="button"
              data-demo="shift-switcher"
              onClick={() =>
                onSelectShift(
                  activeShift === 'Morning Shift' ? 'Afternoon Shift' : 'Morning Shift'
                )
              }
              title="Click to switch shift"
              className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface tabular-nums flex items-center gap-1.5 rounded px-1.5 py-0.5 -mr-1.5 hover:bg-light-surface-container dark:hover:bg-dark-surface-container-high transition-colors cursor-pointer"
            >
              <span>
                {DATE_LABEL} • {activeShift}
              </span>
              <span className="material-symbols-outlined text-[15px]" aria-hidden="true">
                swap_horiz
              </span>
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-page-margin py-gutter-xl flex flex-col gap-gutter-lg">
        {children}
      </main>
    </div>
  );
};
