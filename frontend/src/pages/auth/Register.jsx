import { useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Scale, Mail, User, Phone, Loader2, UserCircle, Briefcase, ArrowLeft, ArrowRight, ShieldCheck, Clock, Sparkles } from 'lucide-react';
import { sendRegistrationOTP } from '../../services/authService';
import { useAuth } from '../../context/AuthContext';
import OTPInput from '../../components/OTPInput';
import toast from 'react-hot-toast';

const Register = () => {
  const navigate = useNavigate();
  const { registerWithOTP } = useAuth();

  const [step, setStep] = useState(1); // 1: Role Selection, 2: User Info, 3: OTP Verification
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    role: ''
  });

  const [otpValue, setOtpValue] = useState('');
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [resendTimer, setResendTimer] = useState(0);
  const verifyingRef = useRef(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    // Clear error for this field
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const validateForm = () => {
    const newErrors = {};

    // Full Name
    if (!formData.fullName.trim()) {
      newErrors.fullName = 'Full name is required';
    } else if (formData.fullName.trim().length < 2) {
      newErrors.fullName = 'Name must be at least 2 characters';
    }

    // Email
    if (!formData.email) {
      newErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Email is invalid';
    }

    // Phone
    if (!formData.phone) {
      newErrors.phone = 'Phone number is required';
    } else if (!/^[0-9]{10}$/.test(formData.phone)) {
      newErrors.phone = 'Phone must be 10 digits';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSendOTP = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      console.log('❌ Form validation failed');
      return;
    }

    console.log('📤 Sending registration OTP...');
    console.log('Form Data:', {
      fullName: formData.fullName,
      email: formData.email,
      phone: formData.phone,
      role: formData.role
    });

    setLoading(true);

    try {
      const response = await sendRegistrationOTP({
        ...formData,
        email: formData.email.trim().toLowerCase()
      });
      console.log('✅ OTP sent successfully:', response);
      toast.success('OTP sent to your email! Check your inbox and spam folder.');
      setStep(3);
      startResendTimer();
    } catch (error) {
      console.error('❌ Failed to send OTP:', error);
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
      const result = await registerWithOTP({
        ...formData,
        email: formData.email.trim().toLowerCase(),
        otp: code
      });

      if (result.success) {
        toast.success('Registration successful!');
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
      await sendRegistrationOTP({
        ...formData,
        email: formData.email.trim().toLowerCase()
      });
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
    setStep(2);
    setResendTimer(0);
  };

  const handleRoleSelect = (role) => {
    setFormData(prev => ({ ...prev, role }));
    setStep(2);
  };

  const getStepTitle = () => {
    switch(step) {
      case 1: return 'Choose Your Role';
      case 2: return 'Your Details';
      case 3: return 'Verify OTP';
      default: return 'Create Account';
    }
  };

  const getStepDescription = () => {
    switch(step) {
      case 1: return 'Select how you want to use LegalEase';
      case 2: return 'Fill in your information';
      case 3: return `OTP sent to ${formData.email}`;
      default: return 'Join LegalEase today';
    }
  };

  const inputClass = (field) =>
    `w-full pl-11 pr-4 py-3 border rounded-xl bg-gray-50/50 text-gray-900 placeholder-gray-400 transition focus:outline-none focus:ring-2 focus:bg-white ${
      errors[field]
        ? 'border-red-400 focus:ring-red-400/40 focus:border-red-400'
        : 'border-gray-200 focus:ring-gold-400/50 focus:border-gold-400'
    }`;

  const btnClass =
    'w-full inline-flex items-center justify-center gap-2 rounded-xl bg-navy-800 hover:bg-navy-900 text-white font-semibold py-3 px-4 transition duration-200 disabled:opacity-60 disabled:cursor-not-allowed shadow-lg shadow-navy-900/20';

  const features = [
    { icon: ShieldCheck, text: 'Secure one-time password verification' },
    { icon: Clock, text: 'Book consultations with verified lawyers' },
    { icon: Sparkles, text: 'Track cases and documents in one place' },
  ];

  const roles = [
    {
      role: 'client',
      icon: UserCircle,
      title: 'Client',
      description: 'I need legal assistance',
      accent: 'bg-navy-50 text-navy-700 group-hover:bg-navy-100',
    },
    {
      role: 'lawyer',
      icon: Briefcase,
      title: 'Lawyer',
      description: 'I provide legal services',
      accent: 'bg-gold-50 text-gold-700 group-hover:bg-gold-100',
    },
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
              Join thousands finding
              <span className="block text-gold-300">the right legal help.</span>
            </h2>
            <p className="text-navy-100/80 text-base leading-relaxed max-w-sm">
              Create your free account in minutes — whether you're seeking legal advice or offering your expertise.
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

          {/* Step indicator */}
          <div className="flex justify-center items-center gap-2 mb-8">
            {[1, 2, 3].map((n) => (
              <div key={n} className="flex items-center">
                <div
                  className={`w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold transition ${
                    step >= n ? 'bg-navy-800 text-white' : 'bg-gray-100 text-gray-400'
                  }`}
                >
                  {n}
                </div>
                {n < 3 && (
                  <div className={`w-8 sm:w-12 h-1 mx-1 rounded ${step > n ? 'bg-navy-800' : 'bg-gray-200'}`} />
                )}
              </div>
            ))}
          </div>

          {/* Header */}
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-navy-900 mb-2">
              {getStepTitle()}
            </h1>
            <p className="text-gray-500">
              {getStepDescription()}
            </p>
          </div>

          {/* Registration Form */}
          <div>
            {step === 1 ? (
              <div className="space-y-6">
                {/* Role Selection */}
                <div>
                  <p className="text-center text-gray-500 mb-6">
                    Select your role to get started
                  </p>
                  <div className="space-y-4">
                    {roles.map(({ role, icon: Icon, title, description, accent }) => (
                      <button
                        key={role}
                        type="button"
                        onClick={() => handleRoleSelect(role)}
                        className="w-full p-5 border-2 border-gray-200 hover:border-navy-600 rounded-2xl transition group bg-white hover:shadow-lg hover:shadow-navy-900/5"
                      >
                        <div className="flex items-center gap-4">
                          <div className={`p-3.5 rounded-xl transition ${accent}`}>
                            <Icon className="w-7 h-7" />
                          </div>
                          <div className="text-left flex-1">
                            <h3 className="text-lg font-bold text-gray-900">{title}</h3>
                            <p className="text-sm text-gray-500">{description}</p>
                          </div>
                          <div className="w-9 h-9 rounded-full bg-gray-50 flex items-center justify-center text-navy-600 opacity-0 group-hover:opacity-100 transition">
                            <ArrowRight className="w-5 h-5" />
                          </div>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            ) : step === 2 ? (
              <form onSubmit={handleSendOTP} className="space-y-5">
                {/* Back Button */}
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-gray-500 hover:text-navy-800 transition"
                >
                  <ArrowLeft className="w-4 h-4" />
                  Change role
                </button>

                {/* Selected Role Badge */}
                <div className="rounded-xl border border-navy-100 bg-navy-50 p-3.5 flex items-center gap-3">
                  {formData.role === 'client' ? (
                    <UserCircle className="w-6 h-6 text-navy-700" />
                  ) : (
                    <Briefcase className="w-6 h-6 text-navy-700" />
                  )}
                  <div>
                    <p className="text-xs text-gray-500">Registering as</p>
                    <p className="font-semibold text-navy-900 capitalize">{formData.role}</p>
                  </div>
                </div>

                {/* Full Name */}
                <div>
                  <label htmlFor="fullName" className="block text-sm font-semibold text-gray-700 mb-2">
                    Full Name
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                      <User className="h-5 w-5 text-gray-400" />
                    </div>
                    <input
                      type="text"
                      id="fullName"
                      name="fullName"
                      value={formData.fullName}
                      onChange={handleChange}
                      className={inputClass('fullName')}
                      placeholder="Enter your full name"
                    />
                  </div>
                  {errors.fullName && (
                    <p className="mt-1.5 text-sm text-red-600">{errors.fullName}</p>
                  )}
                </div>

                {/* Email */}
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
                      value={formData.email}
                      onChange={handleChange}
                      className={inputClass('email')}
                      placeholder="Enter your email"
                    />
                  </div>
                  {errors.email && (
                    <p className="mt-1.5 text-sm text-red-600">{errors.email}</p>
                  )}
                </div>

                {/* Phone */}
                <div>
                  <label htmlFor="phone" className="block text-sm font-semibold text-gray-700 mb-2">
                    Phone Number
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                      <Phone className="h-5 w-5 text-gray-400" />
                    </div>
                    <input
                      type="tel"
                      id="phone"
                      name="phone"
                      value={formData.phone}
                      onChange={handleChange}
                      className={inputClass('phone')}
                      placeholder="10-digit phone number"
                      maxLength="10"
                    />
                  </div>
                  {errors.phone && (
                    <p className="mt-1.5 text-sm text-red-600">{errors.phone}</p>
                  )}
                </div>

                {/* Terms & Conditions */}
                <div className="flex items-start">
                  <input
                    id="terms"
                    name="terms"
                    type="checkbox"
                    required
                    className="h-4 w-4 text-navy-700 focus:ring-gold-400 border-gray-300 rounded mt-0.5"
                  />
                  <label htmlFor="terms" className="ml-2.5 block text-sm text-gray-600">
                    I agree to the{' '}
                    <a href="#" className="text-navy-700 hover:text-navy-900 font-medium">
                      Terms & Conditions
                    </a>
                    {' '}and{' '}
                    <a href="#" className="text-navy-700 hover:text-navy-900 font-medium">
                      Privacy Policy
                    </a>
                  </label>
                </div>

                {/* Submit Button */}
                <button type="submit" disabled={loading} className={btnClass}>
                  {loading ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      <span>Sending OTP...</span>
                    </>
                  ) : (
                    <span className="inline-flex items-center gap-2">Continue <ArrowRight className="w-4 h-4" /></span>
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
                  Change details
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
                  className={btnClass}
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

            {/* Sign In Link */}
            <div className="mt-8 pt-6 border-t border-gray-100 text-center">
              <p className="text-sm text-gray-500">
                Already have an account?{' '}
                <Link to="/login" className="text-navy-700 hover:text-navy-900 font-semibold">
                  Sign in here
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

export default Register;
