import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { CheckCircle2, AlertCircle, Loader2 } from 'lucide-react';
import { apiRequest } from '@/services/api';

export function VerifyEmailPage() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token') || '';
  const [status, setStatus] = useState<'verifying' | 'success' | 'error'>('verifying');
  const [message, setMessage] = useState('Verifying your email address...');

  useEffect(() => {
    if (!token) {
      setStatus('error');
      setMessage('Verification token is missing from the URL.');
      return;
    }

    apiRequest<{ message: string }>('/api/auth/verify-email', {
      method: 'POST',
      body: JSON.stringify({ token }),
    })
      .then((res) => {
        setStatus('success');
        setMessage(res.message);
      })
      .catch((err: any) => {
        setStatus('error');
        setMessage(err.message || 'Verification failed or link expired.');
      });
  }, [token]);

  return (
    <div className="min-h-[calc(100vh-4.5rem)] bg-gradient-to-br from-[#022C22] via-[#090909] to-[#171717] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md glossy-white-card rounded-3xl p-8 text-center text-[#090909] space-y-5">
        {status === 'verifying' && (
          <Loader2 className="w-12 h-12 animate-spin text-[#064E3B] mx-auto" />
        )}
        {status === 'success' && (
          <CheckCircle2 className="w-12 h-12 text-[#064E3B] mx-auto" />
        )}
        {status === 'error' && (
          <AlertCircle className="w-12 h-12 text-rose-600 mx-auto" />
        )}

        <h1 className="font-display text-2xl font-bold">
          {status === 'verifying'
            ? 'Verifying Email...'
            : status === 'success'
              ? 'Email Verified'
              : 'Verification Failed'}
        </h1>

        <p className="text-sm text-[#171717] leading-relaxed">{message}</p>

        <Link
          to="/"
          className="w-full inline-flex items-center justify-center rounded-xl btn-royal-green py-3 text-sm font-semibold"
        >
          Continue to Customer Login
        </Link>
      </div>
    </div>
  );
}
