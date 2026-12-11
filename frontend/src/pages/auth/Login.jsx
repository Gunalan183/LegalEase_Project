import { useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Scale, Mail, Loader2, ArrowLeft, ShieldCheck, Clock, Sparkles } from 'lucide-react';
import { sendLoginOTP } from '../../services/authService';
import { useAuth } from '../../context/AuthContext';
import OTPInput from '../../components/OTPInput';
import toast from 'react-hot-toast';

const Login = () => {
  const navigate = useNavigate();
  const { loginWithOTP } = useAuth();

  const [step, setStep] = useState(1); // 1: Email Entry, 2: OTP Verification
  const [email, setEmail] = useState('');
  const [otpValue, setOtpValue] = useState('');
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [resendTimer, setResendTimer] = useState(0);
  const verifyingRef = useRef(false);

  const handleEmailChange = (e) => {
    setEmail(e.target.value);
    if (errors.email) {
      setErrors({});
    }
  };

  const validateEmail = () => {
    if (!email) {
      setErrors({ email: 'Email is required' });
      return false;
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      setErrors({ email: 'Email is invalid' });
      return false;
    }
    return true;
  };

  const handleSendOTP = async (e) => {
    e.preventDefault();

    if (!validateEmail()) {
      return;
    }

    setLoading(true);

    try {
      await sendLoginOTP(email.trim().toLowerCase());
      toast.success('OTP sent to your email!');
      setStep(2);
      startResendTimer();
    } catch (error) {
      toast.error(error.message || 'Failed to send OTP');
    } finally {
      setLoading(false);
    }
  };

  const handleOTPComplete = async (otp) => {
    const code = (otp || otpValue).trim();
    if (code.length !== 6 || verifyingRef.current) return;

    verifyingRef.current = true;
    setLoading(true);

    try {
      const result = await loginWithOTP({ email: email.trim().toLowerCase(), otp: code });

      if (result.success) {
        toast.success('Login successful!');
        const dashboardRoutes = {
          client: '/client/dashboard',
          lawyer: '/lawyer/dashboard',
          admin: '/admin/dashboard'
        };

        navigate(dashboardRoutes[result.data.user.role] || '/');
      }
    } catch (error) {
      toast.error(error.message || 'Invalid OTP');
    } finally {
      verifyingRef.current = false;
      setLoading(false);
    }
  };

  const handleResendOTP = async () => {
    if (resendTimer > 0) return;

    setLoading(true);

    try {
      await sendLoginOTP(email.trim().toLowerCase());
      toast.success('OTP resent successfully!');
      startResendTimer();
    } catch (error) {
      toast.error(error.message || 'Failed to resend OTP');
    } finally {
      setLoading(false);
    }
  };

  const startResendTimer = () => {
    setResendTimer(60);
    const interval = setInterval(() => {
      setResendTimer((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  const handleBackToStep1 = () => {
    setStep(1);
    setResendTimer(0);
  };

  const features = [
    { icon: ShieldCheck, text: 'Secure one-time password verification' },
    { icon: Clock, text: 'Quick access to verified legal experts' },
    { icon: Sparkles, text: 'Appointments, cases and consultations in one place' },
  ];

  return (
    <div className="min-h-screen relative flex items-center justify-center p-4 sm:p-6 overflow-hidden bg-navy-900">
      {/* Ambient background */}
      <div className="absolute inset-0 bg-gradient-to-br from-navy-900 via-navy-800 to-navy-700" />
      <div className="absolute -top-32 -left-32 w-[28rem] h-[28rem] rounded-full bg-gold-500/10 blur-3xl" />
      <div className="absolute -bottom-32 -right-32 w-[28rem] h-[28rem] rounded-full bg-gold-500/10 blur-3xl" />
      <div
        className="absolute inset-0 opacity-[0.04]"
        style={{
          backgroundImage:
            'linear-gradient(rgba(255,255,255,0.6) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.6) 1px, transparent 1px)',
          backgroundSize: '48px 48px',
        }}
      />

      <div className="relative w-full max-w-5xl grid lg:grid-cols-[1.05fr_1fr] bg-white rounded-3xl shadow-2xl overflow-hidden">
        {/* Brand panel */}
        <div className="hidden lg:flex flex-col justify-between relative overflow-hidden bg-gradient-to-br from-navy-900 via-navy-800 to-navy-700 p-10 xl:p-12 text-white">
          <div className="absolute -top-20 -right-20 w-64 h-64 rounded-full bg-gold-500/15 blur-2xl" />
          <div className="absolute bottom-10 left-10 w-40 h-40 rounded-full bg-white/5 blur-2xl" />

          <div className="relative">
            <Link to="/" className="inline-flex items-center gap-3 group">
              <div className="bg-gold-500 p-2.5 rounded-xl shadow-lg shadow-gold-500/30 group-hover:scale-105 transition-transform">
                <Scale className="w-6 h-6 text-white" />
              </div>
              <span className="text-xl font-bold tracking-tight">LegalEase</span>
            </Link>
          </div>

          <div className="relative space-y-6">
            <h2 className="text-3xl xl:text-4xl font-bold leading-tight">
              Your legal journey,
              <span className="block text-gold-300">simplified.</span>
            </h2>
            <p className="text-navy-100/80 text-base leading-relaxed max-w-sm">
              Connect with verified lawyers, book consultations and manage your cases — all in one secure platform.
            </p>

            <ul className="space-y-3 pt-2">
              {features.map(({ icon: Icon, text }) => (
                <li key={text} className="flex items-center gap-3 text-sm text-navy-100">
                  <span className="flex items-center justify-center w-8 h-8 rounded-lg bg-white/10 border border-white/10">
                    <Icon className="w-4 h-4 text-gold-300" />
                  </span>
                  {text}
                </li>
              ))}
            </ul>
          </div>

          <p className="relative text-xs text-navy-200/70">
            © {new Date().getFullYear()} LegalEase. All rights reserved.
          </p>
        </div>

        {/* Form panel */}
        <div className="p-6 sm:p-10 flex flex-col justify-center">
          {/* Mobile brand */}
          <div className="lg:hidden flex justify-center mb-8">
            <Link to="/" className="inline-flex items-center gap-3">
              <div className="bg-gold-500 p-2.5 rounded-xl shadow-md shadow-gold-500/30">
                <Scale className="w-6 h-6 text-white" />
              </div>
              <span className="text-xl font-bold text-navy-900">LegalEase</span>
            </Link>
          </div>

          {/* Step badge */}
          <div className="flex justify-center mb-6">
            <div className="inline-flex items-center gap-2 rounded-full bg-navy-50 border border-navy-100 px-4 py-1.5 text-xs font-medium text-navy-700">
              <span className={`w-2 h-2 rounded-full ${step === 1 ? 'bg-gold-500' : 'bg-emerald-500'}`} />
              {step === 1 ? 'Step 1 of 2 — Email' : 'Step 2 of 2 — Verification'}
            </div>
          </div>

          {/* Header */}
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-navy-900 mb-2">
              {step === 1 ? 'Welcome Back' : 'Verify OTP'}
            </h1>
            <p className="text-gray-500">
              {step === 1 ? 'Sign in to your LegalEase account' : `OTP sent to ${email}`}
            </p>
          </div>

          {/* Login Form */}
          <div>
            {step === 1 ? (
              <form onSubmit={handleSendOTP} className="space-y-6">
                {/* Email Field */}
                <div>
                  <label htmlFor="email" className="block text-sm font-semibold text-gray-700 mb-2">
                    Email Address
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                      <Mail className="h-5 w-5 text-gray-400" />
                    </div>
                    <input
                      type="email"
                      id="email"
                      name="email"
                      value={email}
                      onChange={handleEmailChange}
                      className={`w-full pl-11 pr-4 py-3 border rounded-xl bg-gray-50/50 text-gray-900 placeholder-gray-400 transition focus:outline-none focus:ring-2 focus:bg-white ${
                        errors.email
                          ? 'border-red-400 focus:ring-red-400/40 focus:border-red-400'
                          : 'border-gray-200 focus:ring-gold-400/50 focus:border-gold-400'
                      }`}
                      placeholder="Enter your email"
                      autoComplete="email"
                    />
                  </div>
                  {errors.email && (
                    <p className="mt-1.5 text-sm text-red-600">{errors.email}</p>
                  )}
                </div>

                {/* Info Box */}
                <div className="rounded-xl border border-gold-200 bg-gold-50 p-4">
                  <p className="text-sm text-gold-800">
                    We'll send a one-time password (OTP) to your email for secure login.
                  </p>
                </div>

                {/* Submit Button */}
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-navy-800 hover:bg-navy-900 text-white font-semibold py-3 px-4 transition duration-200 disabled:opacity-60 disabled:cursor-not-allowed shadow-lg shadow-navy-900/20"
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      <span>Sending OTP...</span>
                    </>
                  ) : (
                    <span>Send OTP</span>
                  )}
                </button>
              </form>
            ) : (
              <div className="space-y-6">
                {/* Back Button */}
                <button
                  onClick={handleBackToStep1}
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-gray-500 hover:text-navy-800 transition"
                >
                  <ArrowLeft className="w-4 h-4" />
                  Change email
                </button>

                {/* OTP Input */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-4 text-center">
                    Enter the 6-digit OTP
                  </label>
                  <OTPInput
                    length={6}
                    onComplete={handleOTPComplete}
                    onChange={setOtpValue}
                    loading={loading}
                  />
                </div>

                <button
                  type="button"
                  onClick={() => handleOTPComplete(otpValue)}
                  disabled={loading || otpValue.length !== 6}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-navy-800 hover:bg-navy-900 text-white font-semibold py-3 px-4 transition duration-200 disabled:opacity-60 disabled:cursor-not-allowed shadow-lg shadow-navy-900/20"
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      <span>Verifying...</span>
                    </>
                  ) : (
                    <span>Verify OTP</span>
                  )}
                </button>

                {/* Resend OTP */}
                <div className="text-center">
                  <p className="text-sm text-gray-500 mb-2">
                    Didn't receive the OTP?
                  </p>
                  <button
                    onClick={handleResendOTP}
                    disabled={resendTimer > 0 || loading}
                    className="text-sm font-semibold text-navy-700 hover:text-navy-900 disabled:text-gray-400 disabled:cursor-not-allowed transition"
                  >
                    {resendTimer > 0 ? `Resend OTP in ${resendTimer}s` : 'Resend OTP'}
                  </button>
                </div>

                {/* Info */}
                <div className="rounded-xl border border-navy-100 bg-navy-50 p-4">
                  <p className="text-xs text-navy-700 text-center">
                    OTP is valid for 10 minutes. Check your spam folder if you don't see the email.
                  </p>
                </div>
              </div>
            )}

            {/* Sign Up Link */}
            <div className="mt-8 pt-6 border-t border-gray-100 text-center">
              <p className="text-sm text-gray-500">
                Don't have an account?{' '}
                <Link to="/register" className="text-navy-700 hover:text-navy-900 font-semibold">
                  Sign up here
                </Link>
              </p>
            </div>
          </div>

          {/* Back to Home */}
          <div className="mt-6 text-center">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-gray-400 hover:text-navy-800 transition"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to Home
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
