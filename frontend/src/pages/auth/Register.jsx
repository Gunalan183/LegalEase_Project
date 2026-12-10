import { useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Scale, Mail, User, Phone, Loader2, UserCircle, Briefcase, ArrowLeft } from 'lucide-react';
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

  return (
    <div className="min-h-screen bg-gradient-to-br from-navy-900 via-navy-800 to-navy-700 flex items-center justify-center p-4 py-12">
      <div className="max-w-md w-full">
        {/* Logo and Header */}
        <div className="text-center mb-8">
          <div className="flex justify-center mb-4">
            <div className="bg-gold-500 p-4 rounded-full">
              <Scale className="w-10 h-10 text-white" />
            </div>
          </div>
          <h1 className="text-3xl font-bold text-white mb-2">
            {getStepTitle()}
          </h1>
          <p className="text-gray-300">
            {getStepDescription()}
          </p>
          
          {/* Step Indicator */}
          <div className="flex justify-center items-center space-x-2 mt-6">
            <div className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold ${
              step >= 1 ? 'bg-gold-500 text-white' : 'bg-white/20 text-white/50'
            }`}>
              1
            </div>
            <div className={`w-8 h-1 ${step >= 2 ? 'bg-gold-500' : 'bg-white/20'}`}></div>
            <div className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold ${
              step >= 2 ? 'bg-gold-500 text-white' : 'bg-white/20 text-white/50'
            }`}>
              2
            </div>
            <div className={`w-8 h-1 ${step >= 3 ? 'bg-gold-500' : 'bg-white/20'}`}></div>
            <div className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold ${
              step >= 3 ? 'bg-gold-500 text-white' : 'bg-white/20 text-white/50'
            }`}>
              3
            </div>
          </div>
        </div>

        {/* Registration Form */}
        <div className="bg-white rounded-lg shadow-xl p-8">
          {step === 1 ? (
            <div className="space-y-6">
              {/* Role Selection */}
              <div>
                <p className="text-center text-gray-600 mb-6">
                  Select your role to get started
                </p>
                <div className="space-y-4">
                  <button
                    type="button"
                    onClick={() => handleRoleSelect('client')}
                    className="w-full p-6 border-2 border-gray-200 hover:border-navy-600 rounded-lg transition group"
                  >
                    <div className="flex items-center space-x-4">
                      <div className="bg-navy-50 group-hover:bg-navy-100 p-4 rounded-full transition">
                        <UserCircle className="w-8 h-8 text-navy-600" />
                      </div>
                      <div className="text-left flex-1">
                        <h3 className="text-lg font-bold text-gray-900">Client</h3>
                        <p className="text-sm text-gray-600">I need legal assistance</p>
                      </div>
                      <div className="text-navy-600 opacity-0 group-hover:opacity-100 transition">
                        →
                      </div>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleRoleSelect('lawyer')}
                    className="w-full p-6 border-2 border-gray-200 hover:border-navy-600 rounded-lg transition group"
                  >
                    <div className="flex items-center space-x-4">
                      <div className="bg-navy-50 group-hover:bg-navy-100 p-4 rounded-full transition">
                        <Briefcase className="w-8 h-8 text-navy-600" />
                      </div>
                      <div className="text-left flex-1">
                        <h3 className="text-lg font-bold text-gray-900">Lawyer</h3>
                        <p className="text-sm text-gray-600">I provide legal services</p>
                      </div>
                      <div className="text-navy-600 opacity-0 group-hover:opacity-100 transition">
                        →
                      </div>
                    </div>
                  </button>
                </div>
              </div>
            </div>
          ) : step === 2 ? (
            <form onSubmit={handleSendOTP} className="space-y-5">
              {/* Back Button */}
              <button
                type="button"
                onClick={() => setStep(1)}
                className="flex items-center text-sm text-gray-600 hover:text-gray-800 transition"
              >
                <ArrowLeft className="w-4 h-4 mr-1" />
                Change role
              </button>

              {/* Selected Role Badge */}
              <div className="bg-navy-50 border border-navy-200 rounded-lg p-3 flex items-center space-x-3">
                {formData.role === 'client' ? (
                  <UserCircle className="w-6 h-6 text-navy-600" />
                ) : (
                  <Briefcase className="w-6 h-6 text-navy-600" />
                )}
                <div>
                  <p className="text-sm text-gray-600">Registering as</p>
                  <p className="font-semibold text-navy-900 capitalize">{formData.role}</p>
                </div>
              </div>

              {/* Full Name */}
              <div>
                <label htmlFor="fullName" className="block text-sm font-medium text-gray-700 mb-2">
                  Full Name
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <User className="h-5 w-5 text-gray-400" />
                  </div>
                  <input
                    type="text"
                    id="fullName"
                    name="fullName"
                    value={formData.fullName}
                    onChange={handleChange}
                    className={`w-full pl-11 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-navy-500 focus:border-transparent ${errors.fullName ? 'border-red-500' : ''}`}
                    placeholder="Enter your full name"
                  />
                </div>
                {errors.fullName && (
                  <p className="mt-1 text-sm text-red-600">{errors.fullName}</p>
                )}
              </div>

              {/* Email */}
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
                    value={formData.email}
                    onChange={handleChange}
                    className={`w-full pl-11 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-navy-500 focus:border-transparent ${errors.email ? 'border-red-500' : ''}`}
                    placeholder="Enter your email"
                  />
                </div>
                {errors.email && (
                  <p className="mt-1 text-sm text-red-600">{errors.email}</p>
                )}
              </div>

              {/* Phone */}
              <div>
                <label htmlFor="phone" className="block text-sm font-medium text-gray-700 mb-2">
                  Phone Number
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Phone className="h-5 w-5 text-gray-400" />
                  </div>
                  <input
                    type="tel"
                    id="phone"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    className={`w-full pl-11 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-navy-500 focus:border-transparent ${errors.phone ? 'border-red-500' : ''}`}
                    placeholder="10-digit phone number"
                    maxLength="10"
                  />
                </div>
                {errors.phone && (
                  <p className="mt-1 text-sm text-red-600">{errors.phone}</p>
                )}
              </div>

              {/* Terms & Conditions */}
              <div className="flex items-start">
                <input
                  id="terms"
                  name="terms"
                  type="checkbox"
                  required
                  className="h-4 w-4 text-navy-600 focus:ring-navy-500 border-gray-300 rounded mt-1"
                />
                <label htmlFor="terms" className="ml-2 block text-sm text-gray-700">
                  I agree to the{' '}
                  <a href="#" className="text-navy-600 hover:text-navy-800 font-medium">
                    Terms & Conditions
                  </a>
                  {' '}and{' '}
                  <a href="#" className="text-navy-600 hover:text-navy-800 font-medium">
                    Privacy Policy
                  </a>
                </label>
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
                  <span>Continue →</span>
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

          {/* Sign In Link */}
          <div className="mt-6 text-center">
            <p className="text-sm text-gray-600">
              Already have an account?{' '}
              <Link to="/login" className="text-navy-600 hover:text-navy-800 font-medium">
                Sign in here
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

export default Register;
