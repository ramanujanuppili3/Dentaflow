import { useCallback, useEffect, useState } from 'react';
import {
  ActionPriority,
  ActionStatus,
  AuditSignoff,
  ChecklistCategoryId,
  ChecklistTemplate,
  CorrectiveAction,
  DentaflowState,
  Incident,
  IncidentSeverity,
  IncidentStatus,
  ItemStatus,
  ShiftType,
} from '../types/dentaflow';
import { buildClinicShiftKey, createInitialState, DATE_LABEL } from '../data/seedData';

const STORAGE_KEY = 'dentaflow_state_v1';

function formatCurrentCetTime(): string {
  const now = new Date();
  const hh = String(now.getHours()).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');
  return `${hh}:${mm}`;
}

function loadState(): DentaflowState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as DentaflowState;
      if (parsed && parsed.clinics && parsed.checklistsByClinicShift) {
        return parsed;
      }
    }
  } catch {
    // Fallback to initial seed state
  }
  return createInitialState();
}

export function useDentaflowStore() {
  const [state, setState] = useState<DentaflowState>(loadState);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [state]);

  useEffect(() => {
    const root = document.documentElement;
    if (state.darkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [state.darkMode]);

  const activeClinic =
    state.clinics.find((c) => c.id === state.activeClinicId) ?? state.clinics[0];
  const activeUser =
    state.staff.find((u) => u.id === state.activeUserId) ?? state.staff[0];
  const activeShiftKey = buildClinicShiftKey(state.activeClinicId, state.activeShift);
  const activeTemplates: ChecklistTemplate[] =
    state.checklistsByClinicShift[activeShiftKey] ?? [];

  const setActiveClinic = useCallback((clinicId: string) => {
    setState((prev) => ({ ...prev, activeClinicId: clinicId }));
  }, []);

  const setActiveShift = useCallback((shift: ShiftType) => {
    setState((prev) => ({ ...prev, activeShift: shift }));
  }, []);

  const signOut = useCallback(() => {
    setState((prev) => ({ ...prev, isSignedOut: true }));
  }, []);

  const signInAs = useCallback((userId: string, clinicId?: string) => {
    setState((prev) => ({
      ...prev,
      activeUserId: userId,
      activeClinicId: clinicId ?? prev.activeClinicId,
      isSignedOut: false,
    }));
  }, []);

  const toggleDarkMode = useCallback(() => {
    setState((prev) => ({ ...prev, darkMode: !prev.darkMode }));
  }, []);

  const setDarkMode = useCallback((darkMode: boolean) => {
    setState((prev) => ({ ...prev, darkMode }));
  }, []);

  const setSignedOut = useCallback((isSignedOut: boolean) => {
    setState((prev) => ({ ...prev, isSignedOut }));
  }, []);

  const restoreState = useCallback((snapshot: DentaflowState) => {
    setState(snapshot);
  }, []);

  const setChecklistItemStatus = useCallback(
    (categoryId: ChecklistCategoryId, itemId: string, status: ItemStatus) => {
      const time = formatCurrentCetTime();
      setState((prev) => {
        const user = prev.staff.find((u) => u.id === prev.activeUserId) ?? prev.staff[0];
        const key = buildClinicShiftKey(prev.activeClinicId, prev.activeShift);
        const templates = prev.checklistsByClinicShift[key] ?? [];
        const updated = templates.map((tpl) => {
          if (tpl.id !== categoryId) return tpl;
          return {
            ...tpl,
            items: tpl.items.map((item) => {
              if (item.id !== itemId) return item;
              return {
                ...item,
                status,
                verifiedAt: status === 'pending' ? undefined : time,
                verifiedBy: status === 'pending' ? undefined : user.name,
              };
            }),
          };
        });
        return {
          ...prev,
          checklistsByClinicShift: {
            ...prev.checklistsByClinicShift,
            [key]: updated,
          },
        };
      });
    },
    []
  );

  const updateChecklistItemNote = useCallback(
    (categoryId: ChecklistCategoryId, itemId: string, notes: string) => {
      setState((prev) => {
        const key = buildClinicShiftKey(prev.activeClinicId, prev.activeShift);
        const templates = prev.checklistsByClinicShift[key] ?? [];
        const updated = templates.map((tpl) => {
          if (tpl.id !== categoryId) return tpl;
          return {
            ...tpl,
            items: tpl.items.map((item) =>
              item.id === itemId ? { ...item, notes } : item
            ),
          };
        });
        return {
          ...prev,
          checklistsByClinicShift: {
            ...prev.checklistsByClinicShift,
            [key]: updated,
          },
        };
      });
    },
    []
  );

  const addChecklistItem = useCallback(
    (categoryId: ChecklistCategoryId, title: string, detail: string) => {
      setState((prev) => {
        const key = buildClinicShiftKey(prev.activeClinicId, prev.activeShift);
        const templates = prev.checklistsByClinicShift[key] ?? [];
        const updated = templates.map((tpl) => {
          if (tpl.id !== categoryId) return tpl;
          const prefix =
            categoryId === 'sterilisation'
              ? 'CHK'
              : categoryId === 'radiation'
              ? 'RAD'
              : 'EMG';
          const nextNum = String(tpl.items.length + 1).padStart(2, '0');
          return {
            ...tpl,
            items: [
              ...tpl.items,
              {
                id: `${prev.activeClinicId}-${categoryId}-${Date.now()}`,
                code: `${prefix}-${nextNum}`,
                title: title.trim(),
                detail: detail.trim() || 'Added custom clinical check • Pending sign-off',
                status: 'pending' as ItemStatus,
              },
            ],
          };
        });
        return {
          ...prev,
          checklistsByClinicShift: {
            ...prev.checklistsByClinicShift,
            [key]: updated,
          },
        };
      });
    },
    []
  );

  const deleteChecklistItem = useCallback(
    (categoryId: ChecklistCategoryId, itemId: string) => {
      setState((prev) => {
        const key = buildClinicShiftKey(prev.activeClinicId, prev.activeShift);
        const templates = prev.checklistsByClinicShift[key] ?? [];
        const updated = templates.map((tpl) => {
          if (tpl.id !== categoryId) return tpl;
          return {
            ...tpl,
            items: tpl.items.filter((item) => item.id !== itemId),
          };
        });
        return {
          ...prev,
          checklistsByClinicShift: {
            ...prev.checklistsByClinicShift,
            [key]: updated,
          },
        };
      });
    },
    []
  );

  const signOffChecklist = useCallback(
    (categoryId: ChecklistCategoryId, notes?: string): AuditSignoff => {
      const timeLabel = `${formatCurrentCetTime()} CET`;
      const user =
        state.staff.find((u) => u.id === state.activeUserId) ?? state.staff[0];
      const key = buildClinicShiftKey(state.activeClinicId, state.activeShift);
      const tpl = (state.checklistsByClinicShift[key] ?? []).find(
        (t) => t.id === categoryId
      );
      const items = tpl?.items ?? [];
      const passedCount = items.filter((i) => i.status === 'passed').length;
      const flaggedCount = items.filter((i) => i.status === 'flagged').length;

      const created: AuditSignoff = {
        id: `sof-${Date.now()}`,
        clinicId: state.activeClinicId,
        shift: state.activeShift,
        dateLabel: DATE_LABEL,
        categoryId,
        categoryLabel: tpl?.label ?? categoryId,
        signedBy: user.name,
        signedRole: user.role,
        signedAt: timeLabel,
        passedCount,
        flaggedCount,
        totalCount: items.length,
        notes: notes?.trim() || undefined,
      };

      setState((prev) => ({
        ...prev,
        signoffs: [created, ...prev.signoffs],
      }));
      return created;
    },
    [
      state.activeClinicId,
      state.activeShift,
      state.activeUserId,
      state.checklistsByClinicShift,
      state.staff,
    ]
  );

  const createIncident = useCallback(
    (input: {
      title: string;
      category: string;
      severity: IncidentSeverity;
      description: string;
      equipmentRef?: string;
      sourceChecklistCode?: string;
      clinicId?: string;
      linkToItem?: { categoryId: ChecklistCategoryId; itemId: string };
    }) => {
      const timeLabel = `${DATE_LABEL} • ${formatCurrentCetTime()} CET`;
      setState((prev) => {
        const user = prev.staff.find((u) => u.id === prev.activeUserId) ?? prev.staff[0];
        const nextNum = String(42 + prev.incidents.length).padStart(3, '0');
        const newIncident: Incident = {
          id: `inc-${Date.now()}`,
          code: `INC-2026-${nextNum}`,
          clinicId: input.clinicId ?? prev.activeClinicId,
          title: input.title.trim(),
          category: input.category,
          severity: input.severity,
          status: 'Open',
          reportedBy: user.name,
          reportedAt: timeLabel,
          description: input.description.trim(),
          equipmentRef: input.equipmentRef?.trim() || undefined,
          sourceChecklistCode: input.sourceChecklistCode,
        };

        let nextChecklists = prev.checklistsByClinicShift;
        if (input.linkToItem) {
          const key = buildClinicShiftKey(prev.activeClinicId, prev.activeShift);
          const templates = prev.checklistsByClinicShift[key] ?? [];
          nextChecklists = {
            ...prev.checklistsByClinicShift,
            [key]: templates.map((tpl) => {
              if (tpl.id !== input.linkToItem!.categoryId) return tpl;
              return {
                ...tpl,
                items: tpl.items.map((item) =>
                  item.id === input.linkToItem!.itemId
                    ? {
                        ...item,
                        status: 'flagged' as ItemStatus,
                        linkedIncidentId: newIncident.code,
                        verifiedAt: formatCurrentCetTime(),
                        verifiedBy: user.name,
                      }
                    : item
                ),
              };
            }),
          };
        }

        return {
          ...prev,
          incidents: [newIncident, ...prev.incidents],
          checklistsByClinicShift: nextChecklists,
        };
      });
    },
    []
  );

  const updateIncidentStatus = useCallback((incidentId: string, status: IncidentStatus) => {
    setState((prev) => ({
      ...prev,
      incidents: prev.incidents.map((inc) =>
        inc.id === incidentId ? { ...inc, status } : inc
      ),
    }));
  }, []);

  const createAction = useCallback(
    (input: {
      title: string;
      description: string;
      owner: string;
      dueDate: string;
      priority: ActionPriority;
      sourceRef?: string;
      clinicId?: string;
    }) => {
      const timeLabel = `${DATE_LABEL} • ${formatCurrentCetTime()} CET`;
      setState((prev) => {
        const nextNum = 115 + prev.actions.length;
        const newAction: CorrectiveAction = {
          id: `act-${Date.now()}`,
          code: `CAPA-${nextNum}`,
          clinicId: input.clinicId ?? prev.activeClinicId,
          title: input.title.trim(),
          description: input.description.trim(),
          owner: input.owner,
          dueDate: input.dueDate,
          priority: input.priority,
          status: 'Open',
          sourceRef: input.sourceRef?.trim() || undefined,
          updatedAt: timeLabel,
        };
        return {
          ...prev,
          actions: [newAction, ...prev.actions],
        };
      });
    },
    []
  );

  const updateActionStatus = useCallback((actionId: string, status: ActionStatus) => {
    const timeLabel = `${DATE_LABEL} • ${formatCurrentCetTime()} CET`;
    setState((prev) => ({
      ...prev,
      actions: prev.actions.map((act) =>
        act.id === actionId ? { ...act, status, updatedAt: timeLabel } : act
      ),
    }));
  }, []);

  const resetDemoData = useCallback(() => {
    const fresh = createInitialState();
    setState(fresh);
  }, []);

  return {
    state,
    activeClinic,
    activeUser,
    activeTemplates,
    setActiveClinic,
    setActiveShift,
    signOut,
    signInAs,
    toggleDarkMode,
    setDarkMode,
    setSignedOut,
    restoreState,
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
  };
}
