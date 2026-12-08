import { createContext, useCallback, useContext, useMemo, useState } from 'react';

/**
 * Temporary frontend-only demo authentication context for Task 1.
 * Backend JWT authentication belongs to later tasks; tokens issued here
 * are purely client-side demo session markers for testing route guards.
 */
const AUTH_STORAGE_KEY = 'swiftparcel_task1_demo_auth';

const AuthContext = createContext(null);

function loadStoredAuth() {
  try {
    const raw = localStorage.getItem(AUTH_STORAGE_KEY);
    if (!raw) return { customer: null, token: null, role: null };
    const parsed = JSON.parse(raw);
    if (parsed && parsed.token && parsed.role && parsed.customer) {
      return parsed;
    }
    return { customer: null, token: null, role: null };
  } catch {
    return { customer: null, token: null, role: null };
  }
}

export function AuthProvider({ children }) {
  const [authState, setAuthState] = useState(() => loadStoredAuth());

  const login = useCallback(({ email, name, role = 'customer', id } = {}) => {
    const normalizedEmail = String(email || '').trim().toLowerCase();
    const resolvedRole = role === 'agent' ? 'agent' : 'customer';
    const derivedName =
      name ||
      (normalizedEmail
        ? normalizedEmail
            .split('@')[0]
            .replace(/[._-]+/g, ' ')
            .replace(/\b\w/g, (char) => char.toUpperCase())
        : resolvedRole === 'agent'
          ? 'Demo Agent'
          : 'Demo Customer');

    const nextState = {
      customer: {
        id: id || (resolvedRole === 'agent' ? 'demo-agent-1' : 'demo-customer-1'),
        name: derivedName,
        email: normalizedEmail || `${resolvedRole}@swiftparcel.demo`,
      },
      // Client-side demo marker only (not a real JWT).
      token: `demo-session-${resolvedRole}-${Date.now()}`,
      role: resolvedRole,
    };

    setAuthState(nextState);
    try {
      localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(nextState));
    } catch {
      // Ignore storage failures in restricted browser contexts.
    }

    return nextState;
  }, []);

  const logout = useCallback(() => {
    const cleared = { customer: null, token: null, role: null };
    setAuthState(cleared);
    try {
      localStorage.removeItem(AUTH_STORAGE_KEY);
    } catch {
      // Ignore storage failures.
    }
  }, []);

  const value = useMemo(
    () => ({
      customer: authState.customer,
      token: authState.token,
      role: authState.role,
      login,
      logout,
    }),
    [authState, login, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return context;
}

export default AuthContext;
