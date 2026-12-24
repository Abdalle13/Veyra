import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Wordmark } from '../components/Wordmark';
import { Button } from '../components/Button';
import { Input } from '../components/Input';
import { Toast } from '../components/Toast';
import { useAuth } from '../features/auth/AuthContext';
import { supabase } from '../lib/supabaseClient';

export function ForgotPasswordPage() {
  const { resetPasswordForEmail, isConfigured } = useAuth();
  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [noticeMessage, setNoticeMessage] = useState('');
  const [noticeType, setNoticeType] = useState('info');
  const [isSuccess, setIsSuccess] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const trimmedEmail = email.trim().toLowerCase();
    if (!trimmedEmail) {
      setNoticeType('error');
      setNoticeMessage('Please enter your email address.');
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setNoticeType('error');
      setNoticeMessage('Please enter a valid email address.');
      return;
    }

    setIsLoading(true);
    setNoticeMessage('');

    try {
      if (isConfigured) {
        const { data: identityData, error: rpcError } = await supabase.rpc('resolve_login_identity', {
          p_identity: trimmedEmail,
        });

        if (!rpcError && identityData && !identityData.exists) {
          setNoticeType('error');
          setNoticeMessage('No account found with this email address. Please check your email and try again.');
          setIsLoading(false);
          return;
        }
      }

      await resetPasswordForEmail(trimmedEmail);
      setIsSuccess(true);
      setNoticeType('success');
      setNoticeMessage(`Password recovery instructions have been sent to ${trimmedEmail}. Please check your inbox.`);
    } catch (err) {
      if (!isConfigured) {
        setNoticeType('error');
        setNoticeMessage('Email delivery requires configured Supabase Auth credentials.');
      } else {
        setNoticeType('error');
        setNoticeMessage(err.message || 'Could not send recovery instructions.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-[85vh] flex flex-col items-center justify-center px-4 py-12 sm:px-6 lg:px-8">
      <div className="w-full max-w-sm space-y-7 bg-surface p-6 sm:p-8 rounded-2xl border border-border shadow-sm">
        <div className="text-center space-y-2">
          <Link to="/" className="inline-block focus-visible:outline-accent rounded">
            <Wordmark size="lg" />
          </Link>
          <h1 className="text-xl font-serif text-primary">Reset password</h1>
          <p className="text-xs text-secondary">
            Enter your account email to receive recovery instructions.
          </p>
        </div>

        {noticeMessage && (
          <Toast
            type={noticeType}
            message={noticeMessage}
            onClose={() => setNoticeMessage('')}
          />
        )}

        {!isSuccess && (
          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              label="Email Address"
              type="email"
              required
              autoComplete="email"
              placeholder="name@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />

            <Button
              type="submit"
              variant="primary"
              size="md"
              isLoading={isLoading}
              className="w-full justify-center"
            >
              Send reset instructions
            </Button>
          </form>
        )}

        <div className="text-center text-xs text-secondary pt-2 border-t border-border">
          Remember your password?{' '}
          <Link to="/login" className="font-semibold text-accent hover:underline focus-visible:outline-accent rounded">
            Sign in
          </Link>
        </div>
      </div>
    </div>
  );
}
