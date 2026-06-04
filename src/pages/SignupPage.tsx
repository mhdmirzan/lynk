import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { trpc } from '@/providers/trpc';
import Header from '@/components/Header';
import { ArrowLeft, Eye, EyeOff, AlertCircle, Network } from 'lucide-react';



export default function SignupPage() {
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [error, setError] = useState('');

  // Google Simulated Authentication states
  const [showGoogleModal, setShowGoogleModal] = useState(false);
  const [customGoogleEmail, setCustomGoogleEmail] = useState('');
  const [customGoogleName, setCustomGoogleName] = useState('');

  const signupMutation = trpc.localAuth.signup.useMutation({
    onSuccess: (data) => {
      localStorage.setItem('auth_token', data.token);
      window.location.href = '/profile';
    },
    onError: (err) => {
      setError(err.message || 'Something went wrong');
    },
  });

  const googleLoginMutation = trpc.localAuth.googleLogin.useMutation({
    onSuccess: (data) => {
      localStorage.setItem('auth_token', data.token);
      window.location.href = '/profile';
    },
    onError: (err) => {
      setError(err.message || 'Google Sign-In failed');
      setShowGoogleModal(false);
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!name.trim() || !email.trim() || !password.trim() || !confirmPassword.trim()) {
      setError('Please fill in all fields');
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }

    signupMutation.mutate({ name, email, password, confirmPassword });
  };

  return (
    <div className="min-h-screen flex flex-col" style={{ background: 'var(--bg-base)' }}>
      <Header />

      <div className="flex-1 flex">
        {/* Left panel - decorative */}
        <div className="hidden lg:flex lg:w-2/5 hero-gradient-bg items-center justify-center relative overflow-hidden">
          <div className="absolute inset-0 opacity-20">
            <div className="absolute top-20 left-20 w-64 h-64 bg-white/10 rounded-full blur-3xl" />
            <div className="absolute bottom-20 right-20 w-48 h-48 bg-white/10 rounded-full blur-2xl" />
          </div>
          <div className="relative z-10 text-white text-center px-8">
            <div className="w-20 h-20 mx-auto mb-6 rounded-2xl bg-white/20 backdrop-blur-sm flex items-center justify-center">
              <Network size={36} className="text-white" style={{ color: '#ffffff' }} />
            </div>
            <h2 className="text-3xl font-bold mb-4">Join Lynk</h2>
            <p className="text-white/80 text-lg">
              Create your digital profile and start connecting with professionals.
            </p>
          </div>
        </div>

        {/* Right panel - form */}
        <div className="flex-1 flex items-center justify-center px-4 sm:px-8 py-12 pt-24">
          <div className="w-full max-w-md">
            {/* Back button */}
            <button
              onClick={() => navigate('/')}
              className="flex items-center gap-2 transition-colors mb-8"
              style={{ color: 'var(--text-muted)' }}
              onMouseEnter={(e) => (e.currentTarget as HTMLElement).style.color = 'var(--text-primary)'}
              onMouseLeave={(e) => (e.currentTarget as HTMLElement).style.color = 'var(--text-muted)'}
            >
              <ArrowLeft size={18} />
              <span className="text-sm font-medium">Back to Home</span>
            </button>

            <div className="mb-8">
              <h1 className="text-2xl sm:text-3xl font-black mb-2" style={{ color: 'var(--text-primary)', letterSpacing: '-0.03em' }}>
                Create Account
              </h1>
              <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
                Fill in your details to get started
              </p>
            </div>

            {error && (
              <div
                className="mb-5 p-4 rounded-xl flex items-center gap-2 text-sm"
                style={{ background: 'rgba(220,38,38,0.08)', border: '1px solid rgba(220,38,38,0.2)', color: '#f87171' }}
              >
                <AlertCircle size={15} />
                {error}
              </div>
            )}

            {/* Google Sign-up button */}
            <div className="mb-5">
              <button
                type="button"
                onClick={() => setShowGoogleModal(true)}
                className="w-full flex items-center justify-center gap-3 px-6 py-3 rounded-xl border font-semibold transition-all duration-200"
                style={{
                  borderColor: 'var(--border-default)',
                  background: 'var(--bg-surface)',
                  color: 'var(--text-primary)'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.borderColor = 'var(--border-strong)';
                  e.currentTarget.style.boxShadow = 'var(--glow-hover)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.borderColor = 'var(--border-default)';
                  e.currentTarget.style.boxShadow = 'none';
                }}
              >
                <svg className="w-5 h-5 flex-shrink-0" viewBox="0 0 24 24">
                  <path
                    fill="#EA4335"
                    d="M12 5.04c1.66 0 3.2.57 4.38 1.69l3.27-3.27C17.68 1.54 14.98 1 12 1 7.35 1 3.37 3.65 1.39 7.56l3.85 2.99c.9-2.7 3.42-4.51 6.76-4.51z"
                  />
                  <path
                    fill="#4285F4"
                    d="M23.49 12.27c0-.81-.07-1.59-.2-2.36H12v4.51h6.43c-.28 1.44-1.09 2.67-2.3 3.49l3.58 2.78c2.1-1.94 3.78-4.8 3.78-8.42z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.24 10.55a8.23 8.23 0 0 1 0-5.1L1.39 2.46a11.96 11.96 0 0 0 0 11.08l3.85-2.99z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 23c3.24 0 5.97-1.08 7.96-2.91l-3.58-2.78c-1.1.74-2.5 1.18-4.38 1.18-3.34 0-5.86-1.81-6.76-4.51L1.39 16.97C3.37 20.35 7.35 23 12 23z"
                  />
                </svg>
                <span>Sign up with Google</span>
              </button>
            </div>

            <div className="relative my-6 flex items-center">
              <div className="flex-grow border-t" style={{ borderColor: 'var(--border-default)' }} />
              <span className="flex-shrink mx-4 text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
                Or register with email
              </span>
              <div className="flex-grow border-t" style={{ borderColor: 'var(--border-default)' }} />
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider mb-1.5" style={{ color: 'var(--text-secondary)' }}>
                  Full Name
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="John Doe"
                  className="input-field"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider mb-1.5" style={{ color: 'var(--text-secondary)' }}>
                  Email Address
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="input-field"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider mb-1.5" style={{ color: 'var(--text-secondary)' }}>
                  Password
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Min 6 characters"
                    className="input-field pr-12"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 transition-colors"
                    style={{ color: 'var(--text-muted)' }}
                    onMouseEnter={(e) => (e.currentTarget as HTMLElement).style.color = 'var(--text-secondary)'}
                    onMouseLeave={(e) => (e.currentTarget as HTMLElement).style.color = 'var(--text-muted)'}
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider mb-1.5" style={{ color: 'var(--text-secondary)' }}>
                  Confirm Password
                </label>
                <div className="relative">
                  <input
                    type={showConfirm ? 'text' : 'password'}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Repeat your password"
                    className="input-field pr-12"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirm(!showConfirm)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 transition-colors"
                    style={{ color: 'var(--text-muted)' }}
                    onMouseEnter={(e) => (e.currentTarget as HTMLElement).style.color = 'var(--text-secondary)'}
                    onMouseLeave={(e) => (e.currentTarget as HTMLElement).style.color = 'var(--text-muted)'}
                  >
                    {showConfirm ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={signupMutation.isPending}
                className="btn-primary w-full py-3.5 text-base disabled:opacity-60 mt-2"
              >
                {signupMutation.isPending ? (
                  <span className="flex items-center justify-center gap-2">
                    <span className="w-5 h-5 border-2 border-black/30 border-t-black rounded-full animate-spin" />
                    Creating account...
                  </span>
                ) : (
                  'Create Account'
                )}
              </button>
            </form>

            <p className="mt-6 text-center text-sm" style={{ color: 'var(--text-muted)' }}>
              Already have an account?{' '}
              <button
                onClick={() => navigate('/login')}
                className="font-semibold transition-colors underline"
                style={{ color: 'var(--text-primary)' }}
                onMouseEnter={(e) => (e.currentTarget as HTMLElement).style.color = 'var(--text-secondary)'}
                onMouseLeave={(e) => (e.currentTarget as HTMLElement).style.color = 'var(--text-primary)'}
              >
                Sign in
              </button>
            </p>
          </div>
        </div>
      </div>

      {/* Simulated Google Choose Account Modal */}
      {showGoogleModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-sm transition-opacity"
            onClick={() => setShowGoogleModal(false)}
          />

          <div
            className="relative w-full max-w-md rounded-2xl p-6 shadow-2xl border animate-fade-in-up overflow-hidden z-10"
            style={{
              background: 'var(--bg-surface)',
              borderColor: 'var(--border-default)',
              boxShadow: 'var(--glow-hover)',
            }}
          >
            <div className="text-center mb-6">
              <div className="flex justify-center mb-4">
                <svg className="w-8 h-8" viewBox="0 0 24 24">
                  <path
                    fill="#EA4335"
                    d="M12 5.04c1.66 0 3.2.57 4.38 1.69l3.27-3.27C17.68 1.54 14.98 1 12 1 7.35 1 3.37 3.65 1.39 7.56l3.85 2.99c.9-2.7 3.42-4.51 6.76-4.51z"
                  />
                  <path
                    fill="#4285F4"
                    d="M23.49 12.27c0-.81-.07-1.59-.2-2.36H12v4.51h6.43c-.28 1.44-1.09 2.67-2.3 3.49l3.58 2.78c2.1-1.94 3.78-4.8 3.78-8.42z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.24 10.55a8.23 8.23 0 0 1 0-5.1L1.39 2.46a11.96 11.96 0 0 0 0 11.08l3.85-2.99z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 23c3.24 0 5.97-1.08 7.96-2.91l-3.58-2.78c-1.1.74-2.5 1.18-4.38 1.18-3.34 0-5.86-1.81-6.76-4.51L1.39 16.97C3.37 20.35 7.35 23 12 23z"
                  />
                </svg>
              </div>
              <h3 className="text-xl font-bold tracking-tight" style={{ color: 'var(--text-primary)' }}>
                Sign in with Google
              </h3>
              <p className="text-sm mt-1" style={{ color: 'var(--text-secondary)' }}>
                to continue to Lynk
              </p>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!customGoogleEmail.trim() || !customGoogleName.trim()) return;
                googleLoginMutation.mutate({
                  email: customGoogleEmail,
                  name: customGoogleName,
                });
              }}
              className="space-y-4"
            >
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider mb-1.5" style={{ color: 'var(--text-secondary)' }}>
                  Name
                </label>
                <input
                  type="text"
                  required
                  value={customGoogleName}
                  onChange={(e) => setCustomGoogleName(e.target.value)}
                  placeholder="Amal Perera"
                  className="input-field"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider mb-1.5" style={{ color: 'var(--text-secondary)' }}>
                  Email Address
                </label>
                <input
                  type="email"
                  required
                  value={customGoogleEmail}
                  onChange={(e) => setCustomGoogleEmail(e.target.value)}
                  placeholder="amal@example.com"
                  className="input-field"
                />
              </div>
              <div className="flex gap-3 pt-2">
                <button
                  type="submit"
                  disabled={googleLoginMutation.isPending}
                  className="btn-primary w-full py-2.5 text-sm disabled:opacity-60"
                  style={{ background: '#ffffff', color: '#0a0f1d' }}
                >
                  {googleLoginMutation.isPending ? 'Connecting...' : 'Sign In'}
                </button>
              </div>
            </form>

            <div className="mt-6 pt-4 border-t text-center text-[10px] leading-relaxed" style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-muted)' }}>
              To continue, Google will share your name, email address, language preference, and profile picture with Lynk. See our{' '}
              <a href="#" className="underline">Privacy Policy</a> and <a href="#" className="underline">Terms of Service</a>.
            </div>

            <button
              onClick={() => setShowGoogleModal(false)}
              className="absolute top-4 right-4 w-8 h-8 flex items-center justify-center rounded-full transition-colors text-xl font-light"
              style={{ color: 'var(--text-secondary)' }}
              onMouseEnter={(e) => e.currentTarget.style.color = 'var(--text-primary)'}
              onMouseLeave={(e) => e.currentTarget.style.color = 'var(--text-secondary)'}
            >
              &times;
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
