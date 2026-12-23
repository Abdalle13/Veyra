import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff } from 'lucide-react';
import { Wordmark } from '../components/Wordmark';
import { AuthShowcase } from '../components/AuthShowcase';
import { Button } from '../components/Button';
import { Input } from '../components/Input';
import { Toast } from '../components/Toast';
import { useAuth } from '../features/auth/AuthContext';

export function RegisterPage() {
  const navigate = useNavigate();
  const { signUp, isConfigured } = useAuth();

  const [formData, setFormData] = useState({
    displayName: '',
    username: '',
    email: '',
    password: '',
    confirmPassword: '',
    agreeTerms: false,
  });

  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [successNotice, setSuccessNotice] = useState('');

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    setFormData((prev) => {
      const next = {
        ...prev,
        [name]: type === 'checkbox' ? checked : value,
      };

      // Auto-suggest a clean username from display name if username has not been typed yet
      if (name === 'displayName' && !prev.username) {
        next.username = value
          .toLowerCase()
          .replace(/[\s.-]+/g, '_')
          .replace(/[^a-z0-9_]/g, '')
          .slice(0, 30);
      }

      return next;
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');
    setSuccessNotice('');

    if (formData.password !== formData.confirmPassword) {
      setErrorMessage('Passwords do not match.');
      return;
    }

    if (formData.password.length < 8) {
      setErrorMessage('Password must be at least 8 characters long.');
      return;
    }

    // Validate username format: 3-30 alphanumeric characters or underscores
    const rawUsername = (formData.username || '').trim();
    if (!/^[a-zA-Z0-9_]{3,30}$/.test(rawUsername)) {
      setErrorMessage('Username must be 3-30 alphanumeric characters or underscores.');
      return;
    }

    const cleanUsername = rawUsername.toLowerCase();

    if (!formData.agreeTerms) {
      setErrorMessage('You must accept the Terms of Service and Privacy Notice.');
      return;
    }

    setIsLoading(true);

    try {
      const data = await signUp({
        email: formData.email,
        password: formData.password,
        username: cleanUsername,
        displayName: formData.displayName || cleanUsername,
      });

      // If email confirmation is required by Supabase settings:
      if (data?.user && !data.session) {
        setSuccessNotice('Account created! Please check your email to confirm your account before signing in.');
      } else {
        navigate('/onboarding', { replace: true });
      }
    } catch (err) {
      setErrorMessage(err.message || 'Unable to create account. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex-1 flex items-center justify-center p-4 sm:p-6 lg:p-10 w-full my-auto">
      <div className="w-full max-w-lg md:max-w-4xl lg:max-w-5xl grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8 items-stretch">
        <AuthShowcase mode="register" />

        <div className="w-full flex flex-col justify-center bg-surface p-7 sm:p-10 rounded-3xl border border-border shadow-xl space-y-5">
          <div className="text-center md:text-left space-y-1.5">
            <Link to="/" className="inline-block md:hidden focus-visible:outline-accent rounded mb-1">
              <Wordmark size="lg" />
            </Link>
            <h1 className="text-2xl sm:text-3xl font-serif font-semibold text-primary tracking-tight">
              Create your account
            </h1>
            <p className="text-xs sm:text-sm text-secondary">
              Join Veyra to share moments and connect with creators.
            </p>
          </div>

        {!isConfigured && (
          <Toast
            type="info"
            message="Live account creation requires VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in your local environment."
          />
        )}

        {errorMessage && (
          <Toast
            type="error"
            message={errorMessage}
            onClose={() => setErrorMessage('')}
          />
        )}

        {successNotice && (
          <Toast
            type="success"
            message={successNotice}
          />
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Display Name"
            name="displayName"
            type="text"
            required
            placeholder="e.g. Abdullahi Mohamed"
            value={formData.displayName}
            onChange={handleChange}
          />

          <Input
            label="Username"
            name="username"
            type="text"
            required
            placeholder="e.g. abdalle_13"
            hint="Letters, numbers, or underscores (spaces auto-convert to _)"
            value={formData.username}
            onChange={handleChange}
          />

          <Input
            label="Email Address"
            name="email"
            type="email"
            required
            autoComplete="email"
            placeholder="e.g. yourname@gmail.com"
            value={formData.email}
            onChange={handleChange}
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1 text-left">
              <label htmlFor="register-password" className="text-xs font-semibold uppercase tracking-wider text-secondary">
                Password
              </label>
              <div className="relative">
                <input
                  id="register-password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  autoComplete="new-password"
                  placeholder="••••••••"
                  value={formData.password}
                  onChange={handleChange}
                  className="w-full rounded-xl border border-border bg-page px-3.5 py-2.5 pr-10 text-sm text-primary placeholder:text-secondary/50 transition-colors focus:border-accent focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center text-secondary hover:text-primary"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              <p className="text-[11px] text-secondary">Min 8 characters</p>
            </div>

            <div className="space-y-1 text-left">
              <label htmlFor="register-confirm-password" className="text-xs font-semibold uppercase tracking-wider text-secondary">
                Confirm Password
              </label>
              <input
                id="register-confirm-password"
                name="confirmPassword"
                type={showPassword ? 'text' : 'password'}
                required
                autoComplete="new-password"
                placeholder="••••••••"
                value={formData.confirmPassword}
                onChange={handleChange}
                className="w-full rounded-xl border border-border bg-page px-3.5 py-2.5 text-sm text-primary placeholder:text-secondary/50 transition-colors focus:border-accent focus:outline-none"
              />
            </div>
          </div>

          <div className="pt-1">
            <label className="flex items-start gap-2.5 cursor-pointer text-xs text-secondary">
              <input
                type="checkbox"
                name="agreeTerms"
                checked={formData.agreeTerms}
                onChange={handleChange}
                required
                className="mt-0.5 rounded border-border text-accent focus:ring-accent h-4 w-4"
              />
              <span>
                I agree to the{' '}
                <Link to="/terms" className="text-accent underline underline-offset-2">Terms of Service</Link>{' '}
                and{' '}
                <Link to="/privacy" className="text-accent underline underline-offset-2">Privacy Notice</Link>.
              </span>
            </label>
          </div>

          <Button
            type="submit"
            variant="primary"
            size="md"
            isLoading={isLoading}
            className="w-full h-11 justify-center rounded-xl text-sm font-semibold shadow-sm"
          >
            Create account
          </Button>
        </form>

        <div className="text-center text-xs text-secondary pt-3 border-t border-border space-y-2">
          <p>
            Already have an account?{' '}
            <Link to="/login" className="font-semibold text-accent hover:underline focus-visible:outline-accent rounded">
              Sign in
            </Link>
          </p>
          <p className="text-[11px] text-secondary/80">
            Built by{' '}
            <a
              href="https://abdalle-portfolio.netlify.app"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-accent hover:underline underline-offset-2 transition-colors"
            >
              Abdalle Hussein
            </a>
          </p>
        </div>
        </div>
      </div>
    </div>
  );
}
