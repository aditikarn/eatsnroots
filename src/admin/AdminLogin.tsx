import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ShieldCheck,
  Lock,
  KeyRound,
  ArrowLeft,
  CheckCircle2,
  Sparkles,
  Layers,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { api } from '../lib/api';
import { assetUrl } from '../lib/assetUrl';
import { BrandLotusIcon, MithilaHeritageBorder } from '../components/BrandMotifs';
import { ROLE_DESCRIPTIONS, ROLE_PERMISSIONS } from './rbac';
import type { AdminUser } from '../types';

export function AdminLogin() {
  const { db, setCurrentAdmin, pushToast, refresh } = useStore();
  const [email, setEmail] = useState('superadmin@eatsnroots.com');
  const [password, setPassword] = useState('Admin@123');
  const [step, setStep] = useState<'login' | '2fa' | 'reset'>('login');
  const [otp, setOtp] = useState('123456');
  const [resetPassword, setResetPassword] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await api.post<{ requires2FA: boolean; user?: AdminUser; demoOtpHint?: string }>(
        '/admin/login',
        { email, password },
      );
      if (res.requires2FA) {
        setStep('2fa');
        pushToast({
          title: '2FA Verification Required',
          description: `Enter 6-digit authenticator OTP (Demo code: ${res.demoOtpHint || '123456'}).`,
          variant: 'info',
        });
      } else if (res.user) {
        setCurrentAdmin(res.user);
        await refresh();
        pushToast({
          title: `Signed in as ${res.user.name} (${res.user.role})`,
          variant: 'success',
        });
      }
    } catch (err) {
      pushToast({
        title: 'Authentication Failed',
        description: err instanceof Error ? err.message : 'Invalid credentials',
        variant: 'error',
      });
    } finally {
      setLoading(false);
    }
  }

  async function handleVerify2FA(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await api.post<{ user: AdminUser }>('/admin/verify-2fa', { email, otp });
      setCurrentAdmin(res.user);
      await refresh();
      pushToast({
        title: `2FA Verified · Welcome ${res.user.name}`,
        description: `Role: ${res.user.role}`,
        variant: 'success',
      });
    } catch (err) {
      pushToast({
        title: '2FA Verification Failed',
        description: err instanceof Error ? err.message : 'Invalid code',
        variant: 'error',
      });
    } finally {
      setLoading(false);
    }
  }

  async function handleResetPassword(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      await api.post('/admin/reset-password', {
        email,
        newPassword: resetPassword || 'Admin@123',
      });
      pushToast({
        title: 'Password Updated Successfully',
        description: 'You may now sign in with your updated password.',
        variant: 'success',
      });
      setPassword(resetPassword || 'Admin@123');
      setStep('login');
      await refresh();
    } catch (err) {
      pushToast({
        title: 'Reset Failed',
        description: err instanceof Error ? err.message : 'Check email address',
        variant: 'error',
      });
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-mithila-ticker flex flex-col text-[#F7EBCB]">
      <MithilaHeritageBorder variant="forest" />

      <div className="flex flex-1 items-center justify-center px-4 py-10 sm:px-6">
        <div className="mx-auto grid w-full max-w-6xl grid-cols-1 items-center gap-8 lg:grid-cols-12">
          {/* Left Warm-Ivory Auth Card */}
          <div className="lg:col-span-5 rounded-[2rem] border border-[#DECBA2] bg-[#FCF6E3] p-7 sm:p-9 text-[#4A2F24] shadow-2xl">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#6E5344] hover:text-[#A94F32] transition-colors"
            >
              <ArrowLeft className="h-3.5 w-3.5" /> Return to Live Storefront
            </Link>

            <div className="mt-6 flex items-center gap-3.5 border-b border-[#DECBA2]/80 pb-5">
              <img
                src={assetUrl('/images/eatsnroots-logo.png')}
                alt="Eats nRoots™"
                className="h-12 w-auto object-contain"
              />
              <div className="border-l border-[#DECBA2] pl-3.5">
                <h1 className="font-serif-display text-xl font-bold text-[#263E24] leading-tight">
                  Business Control Centre
                </h1>
                <p className="mt-0.5 text-[10px] font-bold uppercase tracking-[0.2em] text-[#A94F32]">
                  17 Modules · 6 RBAC Roles · 2FA
                </p>
              </div>
            </div>

            {step === 'login' && (
              <form onSubmit={handleLogin} className="mt-6 space-y-4">
                <div>
                  <label className="text-xs font-semibold text-[#4A2F24]">Admin Email</label>
                  <input
                    required
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-[#DECBA2] bg-[#F7EBCB]/80 px-3.5 py-2.5 text-sm text-[#263E24] outline-none transition-colors focus:border-[#A94F32] focus:bg-white"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-[#4A2F24]">Password</label>
                  <input
                    required
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-[#DECBA2] bg-[#F7EBCB]/80 px-3.5 py-2.5 text-sm text-[#263E24] outline-none transition-colors focus:border-[#A94F32] focus:bg-white"
                  />
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 text-xs pt-1">
                  <span className="inline-flex items-center gap-1.5 text-[#6E5344]">
                    <Lock className="h-3.5 w-3.5 text-[#263E24]" /> Activity-logged &amp; auto-timeout
                  </span>
                  <button
                    type="button"
                    onClick={() => setStep('reset')}
                    className="font-semibold text-[#A94F32] underline underline-offset-4 hover:text-[#263E24]"
                  >
                    Reset Password?
                  </button>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="mt-2 flex w-full items-center justify-center gap-2 rounded-full bg-[#263E24] py-3.5 text-sm font-bold text-[#F7EBCB] shadow-md transition-all hover:-translate-y-0.5 hover:bg-[#A94F32] disabled:opacity-60"
                >
                  <ShieldCheck className="h-4 w-4 text-[#D9A441]" />
                  {loading ? 'Authenticating...' : 'Enter Control Centre'}
                </button>
              </form>
            )}

            {step === '2fa' && (
              <form onSubmit={handleVerify2FA} className="mt-6 space-y-4">
                <div className="rounded-2xl border border-[#263E24]/25 bg-[#F7EBCB] p-4 text-xs text-[#263E24]">
                  <p className="font-bold flex items-center gap-1.5">
                    <KeyRound className="h-4 w-4 text-[#A94F32]" /> Two-Factor Verification Active
                  </p>
                  <p className="mt-1 text-[#4A2F24]">
                    Enter your 6-digit authenticator OTP for <strong>{email}</strong>. (Demo OTP:{' '}
                    <strong className="text-[#A94F32]">123456</strong>)
                  </p>
                </div>
                <div>
                  <label className="text-xs font-semibold text-[#4A2F24]">6-Digit Verification Code</label>
                  <input
                    required
                    value={otp}
                    onChange={(e) => setOtp(e.target.value)}
                    maxLength={6}
                    className="mt-1.5 w-full rounded-xl border border-[#DECBA2] bg-[#F7EBCB] px-4 py-3 text-center text-xl font-bold tracking-[0.45em] text-[#263E24] outline-none focus:border-[#A94F32]"
                  />
                </div>
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full rounded-full bg-[#A94F32] py-3.5 text-sm font-bold text-[#F7EBCB] shadow-md transition-colors hover:bg-[#263E24]"
                >
                  {loading ? 'Verifying...' : 'Verify 2FA & Sign In'}
                </button>
                <button
                  type="button"
                  onClick={() => setStep('login')}
                  className="w-full text-center text-xs font-semibold text-[#6E5344] hover:text-[#263E24]"
                >
                  ← Back to credentials
                </button>
              </form>
            )}

            {step === 'reset' && (
              <form onSubmit={handleResetPassword} className="mt-6 space-y-4">
                <h2 className="font-serif-display text-2xl font-bold text-[#263E24]">
                  Reset Staff Password
                </h2>
                <div>
                  <label className="text-xs font-semibold text-[#4A2F24]">Admin Email</label>
                  <input
                    required
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-[#DECBA2] bg-[#F7EBCB] px-3.5 py-2.5 text-sm outline-none focus:border-[#A94F32]"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-[#4A2F24]">New Password</label>
                  <input
                    required
                    type="password"
                    value={resetPassword}
                    onChange={(e) => setResetPassword(e.target.value)}
                    placeholder="Enter new strong password"
                    className="mt-1 w-full rounded-xl border border-[#DECBA2] bg-[#F7EBCB] px-3.5 py-2.5 text-sm outline-none focus:border-[#A94F32]"
                  />
                </div>
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full rounded-full bg-[#A94F32] py-3 text-sm font-bold text-[#F7EBCB] hover:bg-[#263E24]"
                >
                  Save New Password
                </button>
                <button
                  type="button"
                  onClick={() => setStep('login')}
                  className="w-full text-center text-xs font-semibold text-[#6E5344]"
                >
                  ← Return to sign in
                </button>
              </form>
            )}
          </div>

          {/* Right RBAC Role Directory & Live Sync Overview */}
          <div className="lg:col-span-7 space-y-6">
            <div>
              <span className="inline-flex items-center gap-2 rounded-full border border-[#D9A441]/40 bg-[#1B2E19]/80 px-3.5 py-1 text-[11px] font-bold uppercase tracking-[0.2em] text-[#D9A441]">
                <BrandLotusIcon className="h-3.5 w-5" tone="ivory" />
                Role-Based Access Control (6 Staff Levels)
              </span>
              <h2 className="mt-3 font-serif-display text-3xl sm:text-4xl font-bold text-[#F7EBCB]">
                One Control Centre for the Entire Eats nRoots Business
              </h2>
              <p className="mt-2 text-sm text-[#F7EBCB]/80 leading-relaxed">
                Select any role below to auto-fill credentials and inspect its exact module permissions
                (Password: <strong className="text-[#D9A441]">Admin@123</strong> · 2FA OTP:{' '}
                <strong className="text-[#D9A441]">123456</strong>).
              </p>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {(db?.adminUsers || []).map((u) => {
                const selected = email.toLowerCase() === u.email.toLowerCase();
                const permCount = ROLE_PERMISSIONS[u.role]?.length || 0;
                return (
                  <button
                    key={u.id}
                    type="button"
                    onClick={() => {
                      setEmail(u.email);
                      setPassword(u.password);
                      setStep('login');
                    }}
                    className={`group rounded-2xl border p-4 text-left transition-all duration-200 ${
                      selected
                        ? 'border-[#D9A441] bg-[#1B2E19] shadow-lg ring-1 ring-[#D9A441]/50'
                        : 'border-[#F7EBCB]/15 bg-[#1B2E19]/55 hover:border-[#D9A441]/60 hover:bg-[#1B2E19]/85'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold uppercase tracking-wider text-[#D9A441]">
                        {u.role}
                      </span>
                      <div className="flex items-center gap-1.5">
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#F7EBCB]/10 px-2 py-0.5 text-[10px] font-semibold text-[#F7EBCB]">
                          <Layers className="h-2.5 w-2.5 text-[#D9A441]" /> {permCount} mod
                        </span>
                        {u.twoFactorEnabled && (
                          <span className="rounded-full bg-[#A94F32] px-2 py-0.5 text-[10px] font-bold text-[#F7EBCB]">
                            2FA
                          </span>
                        )}
                      </div>
                    </div>
                    <p className="mt-1.5 text-sm font-bold text-[#F7EBCB]">{u.name}</p>
                    <p className="text-[11px] text-[#F7EBCB]/70 truncate">{u.email}</p>
                    <p className="mt-1.5 text-[11px] text-[#F7EBCB]/65 line-clamp-1">
                      {ROLE_DESCRIPTIONS[u.role]}
                    </p>
                  </button>
                );
              })}
            </div>

            <div className="flex items-start gap-3 rounded-2xl border border-[#D9A441]/25 bg-[#1B2E19]/70 p-4 text-xs text-[#F7EBCB]/85">
              <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-[#D9A441]" />
              <p className="leading-relaxed">
                <strong className="text-[#F7EBCB]">Live Shared Database Sync:</strong> Updates to
                products, Suta price marquee, bulk catalogue, homepage CMS, 11-stage journey,
                coupons, reviews, or tax/shipping settings reflect immediately across all 11
                storefront routes.
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="border-t border-[#F7EBCB]/10 bg-[#1B2E19]/75 px-4 py-3 text-center text-[11px] text-[#F7EBCB]/65">
        <span className="inline-flex items-center gap-1.5">
          <CheckCircle2 className="h-3.5 w-3.5 text-[#D9A441]" />
          Eatsnroots LLP · Private Operations Portal · Never linked publicly on the storefront
        </span>
      </div>
    </div>
  );
}
