import { describe, it, expect, beforeEach } from 'vitest';

import { useDashboardViewStore } from '../dashboardViewStore';

// Use the store via getState() so we can assert on raw state without React.

beforeEach(() => {
  useDashboardViewStore.getState().reset();
});

describe('dashboardViewStore', () => {
  it('initial state is scope=me with no viewing user', () => {
    const s = useDashboardViewStore.getState();
    expect(s.scope).toBe('me');
    expect(s.viewingUserId).toBeNull();
    expect(s.viewingUserName).toBeNull();
  });

  it("setView('me', userId, name) sets viewingUserId + viewingUserName, keeps scope=me", () => {
    useDashboardViewStore.getState().setView('me', 'user-abc', 'Alice Smith');

    const s = useDashboardViewStore.getState();
    expect(s.scope).toBe('me');
    expect(s.viewingUserId).toBe('user-abc');
    expect(s.viewingUserName).toBe('Alice Smith');
  });

  it("setView('me') with no args clears the selected colleague", () => {
    useDashboardViewStore.getState().setView('me', 'user-abc', 'Alice Smith');
    useDashboardViewStore.getState().setView('me');

    const s = useDashboardViewStore.getState();
    expect(s.scope).toBe('me');
    expect(s.viewingUserId).toBeNull();
    expect(s.viewingUserName).toBeNull();
  });

  it("setView('team') clears viewingUserId AND viewingUserName (no 'All Team' magic string)", () => {
    // First select a colleague to ensure both fields are non-null before the team switch.
    useDashboardViewStore.getState().setView('me', 'user-abc', 'Alice Smith');
    useDashboardViewStore.getState().setView('team');

    const s = useDashboardViewStore.getState();
    expect(s.scope).toBe('team');
    expect(s.viewingUserId).toBeNull();
    // Critical: the JSDoc says viewingUserName is null in team mode.
    // Components derive the "All Team" label from scope, not from this field.
    expect(s.viewingUserName).toBeNull();
  });

  it('reset() returns the store to initial state', () => {
    useDashboardViewStore.getState().setView('me', 'user-abc', 'Alice Smith');
    useDashboardViewStore.getState().reset();

    const s = useDashboardViewStore.getState();
    expect(s.scope).toBe('me');
    expect(s.viewingUserId).toBeNull();
    expect(s.viewingUserName).toBeNull();
  });

  it("setView('team') ignores userId/name args (team mode is branch-wide)", () => {
    useDashboardViewStore.getState().setView('team', 'user-abc', 'Alice Smith');

    const s = useDashboardViewStore.getState();
    expect(s.scope).toBe('team');
    expect(s.viewingUserId).toBeNull();
    expect(s.viewingUserName).toBeNull();
  });
});
