import { useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Scale, Mail, Loader2, ArrowLeft } from 'lucide-react';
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

  return (
    <div className="min-h-screen bg-gradient-to-br from-navy-900 via-navy-800 to-navy-700 flex items-center justify-center p-4">
      <div className="max-w-md w-full">
        {/* Logo and Header */}
        <div className="text-center mb-8">
          <div className="flex justify-center mb-4">
            <div className="bg-gold-500 p-4 rounded-full">
              <Scale className="w-10 h-10 text-white" />
            </div>
          </div>
          <h1 className="text-3xl font-bold text-white mb-2">
            {step === 1 ? 'Welcome Back' : 'Verify OTP'}
          </h1>
          <p className="text-gray-300">
            {step === 1 ? 'Sign in to your LegalEase account' : `OTP sent to ${email}`}
          </p>
        </div>

        {/* Login Form */}
        <div className="bg-white rounded-lg shadow-xl p-8">
          {step === 1 ? (
            <form onSubmit={handleSendOTP} className="space-y-6">
              {/* Email Field */}
              <div>
                <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
                  Email Address
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Mail className="h-5 w-5 text-gray-400" />
                  </div>
                  <input
                    type="email"
                    id="email"
                    name="email"
                    value={email}
                    onChange={handleEmailChange}
                    className={`w-full pl-11 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-navy-500 focus:border-transparent ${errors.email ? 'border-red-500' : ''}`}
                    placeholder="Enter your email"
                    autoComplete="email"
                  />
                </div>
                {errors.email && (
                  <p className="mt-1 text-sm text-red-600">{errors.email}</p>
                )}
              </div>

              {/* Info Box */}
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <p className="text-sm text-blue-800">
                  We'll send a one-time password (OTP) to your email for secure login.
                </p>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={loading}
                className="w-full btn-primary flex items-center justify-center space-x-2"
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
                className="flex items-center text-sm text-gray-600 hover:text-gray-800 transition"
              >
                <ArrowLeft className="w-4 h-4 mr-1" />
                Change email
              </button>

              {/* OTP Input */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-4 text-center">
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
                className="w-full btn-primary flex items-center justify-center space-x-2"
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
                <p className="text-sm text-gray-600 mb-2">
                  Didn't receive the OTP?
                </p>
                <button
                  onClick={handleResendOTP}
                  disabled={resendTimer > 0 || loading}
                  className="text-sm font-medium text-navy-600 hover:text-navy-800 disabled:text-gray-400 disabled:cursor-not-allowed transition"
                >
                  {resendTimer > 0 ? `Resend OTP in ${resendTimer}s` : 'Resend OTP'}
                </button>
              </div>

              {/* Info */}
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <p className="text-xs text-blue-800 text-center">
                  OTP is valid for 10 minutes. Check your spam folder if you don't see the email.
                </p>
              </div>
            </div>
          )}

          {/* Sign Up Link */}
          <div className="mt-6 text-center">
            <p className="text-sm text-gray-600">
              Don't have an account?{' '}
              <Link to="/register" className="text-navy-600 hover:text-navy-800 font-medium">
                Sign up here
              </Link>
            </p>
          </div>
        </div>

        {/* Back to Home */}
        <div className="mt-6 text-center">
          <Link to="/" className="text-gray-300 hover:text-white text-sm transition">
            ← Back to Home
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Login;
