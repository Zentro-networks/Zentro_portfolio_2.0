import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Lock, ShieldCheck } from 'lucide-react';
import { ZentroLogo } from '@zentro/ui';
import { apiFetch, setToken } from '../lib/api';

export const LoginPage: React.FC<{ onLogin: (user: any) => void }> = ({ onLogin }) => {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [mfaCode, setMfaCode] = useState('');
  const [mfaRequired, setMfaRequired] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await apiFetch<any>('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password, mfaCode: mfaRequired ? mfaCode : undefined }),
      });
      if (res.mfaRequired) {
        setMfaRequired(true);
        setLoading(false);
        return;
      }
      setToken(res.token);
      onLogin(res.user);
      navigate('/');
    } catch (err: any) {
      setError(err.message || 'Sign in failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#040C0D] text-white flex items-center justify-center p-4">
      <div className="w-full max-w-md rounded-2xl bg-[#071415] border border-[#00A99D]/30 p-8 space-y-6 shadow-2xl">
        <div className="text-center space-y-3">
          <ZentroLogo placement="admin-login" size="lg" animated="glow" />
          <h1 className="text-2xl font-bold">Administrator Sign In</h1>
          <p className="text-xs text-[#9FAEAD]">
            Invite-only access to ZENTRO NETWORKS 2.0 Control Centre
          </p>
        </div>

        {error && (
          <div className="rounded-lg bg-[#FFEDEA] text-[#690005] p-3 text-xs font-medium">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-[#9FAEAD] mb-1">Administrator Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="superadmin@zentronetworks.local"
              className="w-full px-3.5 py-2.5 rounded-lg bg-[#040C0D] border border-[#00A99D]/25 text-sm text-white focus:outline-none focus:border-[#00A99D]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#9FAEAD] mb-1">Password</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••••••"
              className="w-full px-3.5 py-2.5 rounded-lg bg-[#040C0D] border border-[#00A99D]/25 text-sm text-white focus:outline-none focus:border-[#00A99D]"
            />
          </div>

          {mfaRequired && (
            <div className="p-3 rounded-lg bg-[#003735]/50 border border-[#00A99D]/40 space-y-2">
              <div className="flex items-center gap-2 text-xs text-[#95F2ED] font-semibold">
                <ShieldCheck className="w-4 h-4" />
                <span>MFA Verification Required</span>
              </div>
              <input
                type="text"
                required
                maxLength={6}
                value={mfaCode}
                onChange={(e) => setMfaCode(e.target.value)}
                placeholder="Enter 6-digit code"
                className="w-full px-3 py-2 rounded bg-[#040C0D] border border-[#00A99D]/40 text-sm font-mono text-white"
              />
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-lg bg-[#087F7B] hover:bg-[#00A99D] text-white font-semibold text-sm flex items-center justify-center gap-2 transition-colors disabled:opacity-60"
          >
            <Lock className="w-4 h-4" />
            {loading ? 'Authenticating...' : mfaRequired ? 'Verify & Enter' : 'Sign In to Control Centre'}
          </button>
        </form>
      </div>
    </div>
  );
};
