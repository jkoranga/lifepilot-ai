import { useState } from 'react';
import { Radar, Mail } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { Button, Input } from '../shared/ui';

export default function LoginScreen() {
  const { loginWithGoogle, loginWithEmail, signupWithEmail, authError } = useAuth();
  const [mode, setMode] = useState('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function handleEmailSubmit(e) {
    e.preventDefault();
    setSubmitting(true);
    if (mode === 'login') await loginWithEmail(email, password);
    else await signupWithEmail(email, password);
    setSubmitting(false);
  }

  return (
    <div className="min-h-screen bg-base grid-texture flex items-center justify-center px-4">
      <div className="w-full max-w-sm animate-fade-in">
        <div className="flex flex-col items-center mb-8">
          <div className="w-14 h-14 rounded-2xl bg-signal/10 border border-signal/30 flex items-center justify-center mb-4 shadow-glow">
            <Radar size={26} className="text-signal" />
          </div>
          <h1 className="font-display font-bold text-2xl tracking-tight">LifePilot AI</h1>
          <p className="text-muted text-sm mt-1">Your life, on instruments.</p>
        </div>

        <div className="bg-panel border border-hairline rounded-2xl p-6">
          <Button variant="secondary" className="w-full mb-3 flex items-center justify-center gap-2" onClick={loginWithGoogle}>
            <svg width="16" height="16" viewBox="0 0 24 24"><path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/><path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/><path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/><path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/></svg>
            Continue with Google
          </Button>

          <div className="flex items-center gap-3 my-4">
            <div className="h-px bg-hairline flex-1" />
            <span className="text-xs text-muted">or</span>
            <div className="h-px bg-hairline flex-1" />
          </div>

          <form onSubmit={handleEmailSubmit} className="space-y-3">
            <Input
              label="Email"
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
            <Input
              label="Password"
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={6}
            />
            {authError && <p className="text-coral text-xs">{authError}</p>}
            <Button type="submit" className="w-full flex items-center justify-center gap-2" disabled={submitting}>
              <Mail size={15} />
              {mode === 'login' ? 'Log in' : 'Create account'}
            </Button>
          </form>

          <button
            onClick={() => setMode(mode === 'login' ? 'signup' : 'login')}
            className="w-full text-center text-xs text-muted hover:text-signal mt-4 transition-colors"
          >
            {mode === 'login' ? "Don't have an account? Sign up" : 'Already have an account? Log in'}
          </button>
        </div>

        <p className="text-center text-xs text-muted/60 mt-6 font-mono">
          No Firebase config detected → demo mode will activate
        </p>
      </div>
    </div>
  );
}
