import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import {
  auth,
  googleProvider,
  signInWithPopup,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
} from '../lib/firebase';

const AuthContext = createContext(null);

// Demo user used when Firebase isn't configured yet (so the UI is fully
// previewable without real credentials). Swap in real Firebase config in
// src/lib/firebase.js to go live.
const DEMO_USER = {
  uid: 'demo-user-local',
  displayName: 'Mannu',
  email: 'demo@lifepilot.local',
  isDemo: true,
};

function isFirebaseConfigured() {
  return auth?.app?.options?.apiKey && auth.app.options.apiKey !== 'YOUR_API_KEY';
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(() => isFirebaseConfigured());
  const [authError, setAuthError] = useState(null);
  const [demoMode, setDemoMode] = useState(false);

  useEffect(() => {
    if (!isFirebaseConfigured()) return;
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const loginWithGoogle = useCallback(async () => {
    setAuthError(null);
    if (!isFirebaseConfigured()) {
      setUser(DEMO_USER);
      setDemoMode(true);
      return;
    }
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      setAuthError(err.message);
    }
  }, []);

  const loginWithEmail = useCallback(async (email, password) => {
    setAuthError(null);
    if (!isFirebaseConfigured()) {
      setUser({ ...DEMO_USER, email });
      setDemoMode(true);
      return;
    }
    try {
      await signInWithEmailAndPassword(auth, email, password);
    } catch (err) {
      setAuthError(err.message);
    }
  }, []);

  const signupWithEmail = useCallback(async (email, password) => {
    setAuthError(null);
    if (!isFirebaseConfigured()) {
      setUser({ ...DEMO_USER, email });
      setDemoMode(true);
      return;
    }
    try {
      await createUserWithEmailAndPassword(auth, email, password);
    } catch (err) {
      setAuthError(err.message);
    }
  }, []);

  const logout = useCallback(async () => {
    if (demoMode) {
      setUser(null);
      setDemoMode(false);
      return;
    }
    await signOut(auth);
  }, [demoMode]);

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        authError,
        demoMode,
        loginWithGoogle,
        loginWithEmail,
        signupWithEmail,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
