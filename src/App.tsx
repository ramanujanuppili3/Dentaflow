import { useState } from 'react';
import { ChecklistCategoryId, NavRoute } from './types/dentaflow';
import { useDentaflowStore } from './store/useDentaflowStore';
import { AppShell } from './components/AppShell';
import { SecureLoginView } from './components/SecureLoginView';
import { QualityChecklistModule } from './components/QualityChecklistModule';
import { OperationalDashboard } from './components/OperationalDashboard';
import { IncidentReporting } from './components/IncidentReporting';
import { ActionManagement } from './components/ActionManagement';
import { ReportingOverview } from './components/ReportingOverview';

export default function App() {
  const {
    state,
    activeClinic,
    activeUser,
    activeTemplates,
    setActiveClinic,
    setActiveShift,
    signOut,
    signInAs,
    toggleDarkMode,
    setChecklistItemStatus,
    updateChecklistItemNote,
    addChecklistItem,
    deleteChecklistItem,
    signOffChecklist,
    createIncident,
    updateIncidentStatus,
    createAction,
    updateActionStatus,
    resetDemoData,
  } = useDentaflowStore();

  const [activeRoute, setActiveRoute] = useState<NavRoute>('checklists');
  const [activeCategoryId, setActiveCategoryId] =
    useState<ChecklistCategoryId>('sterilisation');

  const openIncidentsCount = state.incidents.filter(
    (i) => i.status !== 'Resolved'
  ).length;
  const openActionsCount = state.actions.filter(
    (a) => a.status !== 'Completed'
  ).length;

  const handleOpenChecklist = (categoryId: ChecklistCategoryId) => {
    setActiveCategoryId(categoryId);
    setActiveRoute('checklists');
  };

  if (state.isSignedOut) {
    return (
      <SecureLoginView
        staff={state.staff}
        clinics={state.clinics}
        activeUserId={state.activeUserId}
        activeClinicId={state.activeClinicId}
        onSignIn={(userId, clinicId) => signInAs(userId, clinicId)}
        onResetDemoData={resetDemoData}
      />
    );
  }

  return (
    <AppShell
      activeRoute={activeRoute}
      onNavigate={setActiveRoute}
      clinics={state.clinics}
      activeClinic={activeClinic}
      onSelectClinic={setActiveClinic}
      activeShift={state.activeShift}
      onSelectShift={setActiveShift}
      activeUser={activeUser}
      onSignOut={signOut}
      openIncidentsCount={openIncidentsCount}
      openActionsCount={openActionsCount}
      darkMode={state.darkMode}
      onToggleDarkMode={toggleDarkMode}
    >
      {activeRoute === 'dashboard' && (
        <OperationalDashboard
          clinics={state.clinics}
          activeClinic={activeClinic}
          activeShift={state.activeShift}
          templates={activeTemplates}
          checklistsByClinicShift={state.checklistsByClinicShift}
          signoffs={state.signoffs}
          incidents={state.incidents}
          actions={state.actions}
          onOpenChecklist={handleOpenChecklist}
          onNavigate={setActiveRoute}
          onSelectClinic={setActiveClinic}
        />
      )}

      {activeRoute === 'checklists' && (
        <QualityChecklistModule
          templates={activeTemplates}
          activeCategoryId={activeCategoryId}
          onSelectCategory={setActiveCategoryId}
          activeClinic={activeClinic}
          activeShift={state.activeShift}
          activeUser={activeUser}
          signoffs={state.signoffs}
          onSetItemStatus={setChecklistItemStatus}
          onUpdateNote={updateChecklistItemNote}
          onAddItem={addChecklistItem}
          onDeleteItem={deleteChecklistItem}
          onSignOff={signOffChecklist}
          onFlagAndLogIncident={createIncident}
          onGoToReports={() => setActiveRoute('reports')}
          onGoToIncidents={() => setActiveRoute('incidents')}
        />
      )}

      {activeRoute === 'incidents' && (
        <IncidentReporting
          incidents={state.incidents}
          clinics={state.clinics}
          staff={state.staff}
          activeClinic={activeClinic}
          onCreateIncident={createIncident}
          onUpdateStatus={updateIncidentStatus}
          onCreateActionFromIncident={createAction}
        />
      )}

      {activeRoute === 'actions' && (
        <ActionManagement
          actions={state.actions}
          clinics={state.clinics}
          staff={state.staff}
          activeClinic={activeClinic}
          onCreateAction={createAction}
          onUpdateStatus={updateActionStatus}
        />
      )}

      {activeRoute === 'reports' && (
        <ReportingOverview
          signoffs={state.signoffs}
          clinics={state.clinics}
          incidents={state.incidents}
          actions={state.actions}
        />
      )}
    </AppShell>
  );
}
