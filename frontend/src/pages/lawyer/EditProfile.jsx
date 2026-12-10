import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  ArrowLeft, 
  Save, 
  Upload, 
  X, 
  Plus,
  CheckCircle,
  Loader2
} from 'lucide-react';
import { 
  getMyProfile, 
  updateProfile, 
  markProfileComplete,
  uploadDocument,
  deleteDocument 
} from '../../services/lawyerService';
import toast from 'react-hot-toast';

const SPECIALIZATIONS = [
  'Criminal Law',
  'Family Law',
  'Property Law',
  'Consumer Protection',
  'Cybercrime',
  'Employment Law',
  'Constitutional Law',
  'Business Law',
  'Tax Law',
  'Immigration Law',
  'Other'
];

const CONSULTATION_MODES = ['In-Person', 'Video Call', 'Phone Call'];
const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

const EditProfile = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingDoc, setUploadingDoc] = useState(false);
  const [currentStep, setCurrentStep] = useState(1);
  
  const [formData, setFormData] = useState({
    barCouncilNumber: '',
    specialization: [],
    experience: 0,
    education: [],
    officeAddress: {
      street: '',
      city: '',
      state: '',
      zipCode: ''
    },
    consultationFee: 0,
    consultationModes: [],
    availability: {
      days: [],
      timeSlots: []
    },
    languages: ['English'],
    about: '',
    achievements: []
  });

  const [documents, setDocuments] = useState([]);

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      setLoading(true);
      const response = await getMyProfile();
      const lawyer = response.data.lawyer;
      
      setFormData({
        barCouncilNumber: lawyer.barCouncilNumber || '',
        specialization: lawyer.specialization || [],
        experience: lawyer.experience || 0,
        education: lawyer.education || [],
        officeAddress: lawyer.officeAddress || {
          street: '',
          city: '',
          state: '',
          zipCode: ''
        },
        consultationFee: lawyer.consultationFee || 0,
        consultationModes: lawyer.consultationModes || [],
        availability: lawyer.availability || {
          days: [],
          timeSlots: []
        },
        languages: lawyer.languages || ['English'],
        about: lawyer.about || '',
        achievements: lawyer.achievements || []
      });
      
      setDocuments(lawyer.verificationDocuments || []);
    } catch (error) {
      toast.error(error.message || 'Failed to load profile');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleNestedChange = (parent, field, value) => {
    setFormData(prev => ({
      ...prev,
      [parent]: {
        ...prev[parent],
        [field]: value
      }
    }));
  };

  const addEducation = () => {
    setFormData(prev => ({
      ...prev,
      education: [...prev.education, { degree: '', institution: '', year: new Date().getFullYear() }]
    }));
  };

  const removeEducation = (index) => {
    setFormData(prev => ({
      ...prev,
      education: prev.education.filter((_, i) => i !== index)
    }));
  };

  const updateEducation = (index, field, value) => {
    setFormData(prev => ({
      ...prev,
      education: prev.education.map((edu, i) => 
        i === index ? { ...edu, [field]: value } : edu
      )
    }));
  };

  const addAchievement = () => {
    setFormData(prev => ({
      ...prev,
      achievements: [...prev.achievements, { title: '', description: '', year: new Date().getFullYear() }]
    }));
  };

  const removeAchievement = (index) => {
    setFormData(prev => ({
      ...prev,
      achievements: prev.achievements.filter((_, i) => i !== index)
    }));
  };

  const updateAchievement = (index, field, value) => {
    setFormData(prev => ({
      ...prev,
      achievements: prev.achievements.map((ach, i) => 
        i === index ? { ...ach, [field]: value } : ach
      )
    }));
  };

  const addTimeSlot = () => {
    setFormData(prev => ({
      ...prev,
      availability: {
        ...prev.availability,
        timeSlots: [...prev.availability.timeSlots, { start: '09:00', end: '17:00' }]
      }
    }));
  };

  const removeTimeSlot = (index) => {
    setFormData(prev => ({
      ...prev,
      availability: {
        ...prev.availability,
        timeSlots: prev.availability.timeSlots.filter((_, i) => i !== index)
      }
    }));
  };

  const updateTimeSlot = (index, field, value) => {
    setFormData(prev => ({
      ...prev,
      availability: {
        ...prev.availability,
        timeSlots: prev.availability.timeSlots.map((slot, i) => 
          i === index ? { ...slot, [field]: value } : slot
        )
      }
    }));
  };

  const handleDocumentUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // Validate file
    const allowedTypes = ['application/pdf', 'image/jpeg', 'image/png'];
    if (!allowedTypes.includes(file.type)) {
      toast.error('Only PDF, JPG, and PNG files are allowed');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.error('File size must be less than 5MB');
      return;
    }

    setUploadingDoc(true);

    try {
      const formData = new FormData();
      formData.append('document', file);
      formData.append('documentType', 'Bar Council Certificate');

      const response = await uploadDocument(formData);
      setDocuments(prev => [...prev, response.data.document]);
      toast.success('Document uploaded successfully');
    } catch (error) {
      toast.error(error.message || 'Failed to upload document');
    } finally {
      setUploadingDoc(false);
      e.target.value = '';
    }
  };

  const handleDeleteDocument = async (docId) => {
    if (!window.confirm('Are you sure you want to delete this document?')) return;

    try {
      await deleteDocument(docId);
      setDocuments(prev => prev.filter(doc => doc._id !== docId));
      toast.success('Document deleted successfully');
    } catch (error) {
      toast.error(error.message || 'Failed to delete document');
    }
  };

  const handleSave = async () => {
    setSaving(true);

    try {
      await updateProfile(formData);
      toast.success('Profile updated successfully');
    } catch (error) {
      toast.error(error.message || 'Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  const handleMarkComplete = async () => {
    // Validate required fields
    if (!formData.barCouncilNumber || !formData.specialization.length || 
        !formData.education.length || formData.consultationFee === 0) {
      toast.error('Please complete all required fields');
      return;
    }

    setSaving(true);

    try {
      await updateProfile(formData);
      await markProfileComplete();
      toast.success('Profile marked as complete and submitted for verification!');
      navigate('/lawyer/dashboard');
    } catch (error) {
      toast.error(error.message || 'Failed to submit profile');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-navy-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading profile...</p>
        </div>
      </div>
    );
  }

  const steps = [
    { id: 1, name: 'Basic Info' },
    { id: 2, name: 'Education' },
    { id: 3, name: 'Office & Consultation' },
    { id: 4, name: 'Availability' },
    { id: 5, name: 'About & Achievements' },
    { id: 6, name: 'Documents' }
  ];

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-6">
          <button
            onClick={() => navigate('/lawyer/dashboard')}
            className="flex items-center text-gray-600 hover:text-gray-900 mb-4"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Dashboard
          </button>
          <h1 className="text-3xl font-bold text-gray-900">Edit Profile</h1>
          <p className="text-gray-600 mt-2">Complete your profile to get verified and start receiving appointments</p>
        </div>

        {/* Progress Steps */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
          <div className="flex justify-between">
            {steps.map((step, index) => (
              <div key={step.id} className="flex-1">
                <div className="flex items-center">
                  <button
                    onClick={() => setCurrentStep(step.id)}
                    className={`w-10 h-10 rounded-full flex items-center justify-center font-semibold ${
                      currentStep === step.id
                        ? 'bg-navy-600 text-white'
                        : currentStep > step.id
                        ? 'bg-green-600 text-white'
                        : 'bg-gray-200 text-gray-600'
                    }`}
                  >
                    {currentStep > step.id ? <CheckCircle className="w-5 h-5" /> : step.id}
                  </button>
                  {index < steps.length - 1 && (
                    <div className={`flex-1 h-1 mx-2 ${
                      currentStep > step.id ? 'bg-green-600' : 'bg-gray-200'
                    }`} />
                  )}
                </div>
                <p className="text-xs text-center mt-2 hidden md:block">{step.name}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Form Content */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
          {/* Step 1: Basic Info */}
          {currentStep === 1 && (
            <div className="space-y-6">
              <h2 className="text-xl font-bold text-gray-900 mb-4">Basic Information</h2>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Bar Council Number <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={formData.barCouncilNumber}
                  onChange={(e) => handleChange('barCouncilNumber', e.target.value)}
                  className="input-field"
                  placeholder="Enter your Bar Council registration number"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Specializations <span className="text-red-500">*</span>
                </label>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                  {SPECIALIZATIONS.map(spec => (
                    <label key={spec} className="flex items-center space-x-2 p-2 border rounded hover:bg-gray-50 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={formData.specialization.includes(spec)}
                        onChange={(e) => {
                          if (e.target.checked) {
                            handleChange('specialization', [...formData.specialization, spec]);
                          } else {
                            handleChange('specialization', formData.specialization.filter(s => s !== spec));
                          }
                        }}
                        className="rounded"
                      />
                      <span className="text-sm">{spec}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Years of Experience <span className="text-red-500">*</span>
                </label>
                <input
                  type="number"
                  min="0"
                  max="70"
                  value={formData.experience}
                  onChange={(e) => handleChange('experience', parseInt(e.target.value) || 0)}
                  className="input-field"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Languages
                </label>
                <input
                  type="text"
                  value={formData.languages.join(', ')}
                  onChange={(e) => handleChange('languages', e.target.value.split(',').map(l => l.trim()))}
                  className="input-field"
                  placeholder="English, Hindi, etc."
                />
              </div>
            </div>
          )}

          {/* Step 2: Education */}
          {currentStep === 2 && (
            <div className="space-y-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-bold text-gray-900">Education <span className="text-red-500">*</span></h2>
                <button onClick={addEducation} className="btn-primary text-sm">
                  <Plus className="w-4 h-4 mr-2" />
                  Add Education
                </button>
              </div>

              {formData.education.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  <p>No education added yet. Click "Add Education" to get started.</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {formData.education.map((edu, index) => (
                    <div key={index} className="border rounded-lg p-4">
                      <div className="flex justify-between items-start mb-4">
                        <h3 className="font-semibold">Education {index + 1}</h3>
                        <button
                          onClick={() => removeEducation(index)}
                          className="text-red-600 hover:text-red-800"
                        >
                          <X className="w-5 h-5" />
                        </button>
                      </div>
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">Degree</label>
                          <input
                            type="text"
                            value={edu.degree}
                            onChange={(e) => updateEducation(index, 'degree', e.target.value)}
                            className="input-field"
                            placeholder="e.g., LLB"
                          />
                        </div>
                        
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">Institution</label>
                          <input
                            type="text"
                            value={edu.institution}
                            onChange={(e) => updateEducation(index, 'institution', e.target.value)}
                            className="input-field"
                            placeholder="e.g., Delhi University"
                          />
                        </div>
                        
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">Year</label>
                          <input
                            type="number"
                            min="1950"
                            max={new Date().getFullYear()}
                            value={edu.year}
                            onChange={(e) => updateEducation(index, 'year', parseInt(e.target.value))}
                            className="input-field"
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Step 3: Office & Consultation */}
          {currentStep === 3 && (
            <div className="space-y-6">
              <h2 className="text-xl font-bold text-gray-900 mb-4">Office & Consultation</h2>
              
              <div>
                <h3 className="font-semibold text-gray-900 mb-3">Office Address</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-2">Street</label>
                    <input
                      type="text"
                      value={formData.officeAddress.street}
                      onChange={(e) => handleNestedChange('officeAddress', 'street', e.target.value)}
                      className="input-field"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">City</label>
                    <input
                      type="text"
                      value={formData.officeAddress.city}
                      onChange={(e) => handleNestedChange('officeAddress', 'city', e.target.value)}
                      className="input-field"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">State</label>
                    <input
                      type="text"
                      value={formData.officeAddress.state}
                      onChange={(e) => handleNestedChange('officeAddress', 'state', e.target.value)}
                      className="input-field"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Zip Code</label>
                    <input
                      type="text"
                      value={formData.officeAddress.zipCode}
                      onChange={(e) => handleNestedChange('officeAddress', 'zipCode', e.target.value)}
                      className="input-field"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Consultation Fee (₹) <span className="text-red-500">*</span>
                </label>
                <input
                  type="number"
                  min="0"
                  value={formData.consultationFee}
                  onChange={(e) => handleChange('consultationFee', parseInt(e.target.value) || 0)}
                  className="input-field"
                  placeholder="Enter your consultation fee"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Consultation Modes <span className="text-red-500">*</span>
                </label>
                <div className="space-y-2">
                  {CONSULTATION_MODES.map(mode => (
                    <label key={mode} className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        checked={formData.consultationModes.includes(mode)}
                        onChange={(e) => {
                          if (e.target.checked) {
                            handleChange('consultationModes', [...formData.consultationModes, mode]);
                          } else {
                            handleChange('consultationModes', formData.consultationModes.filter(m => m !== mode));
                          }
                        }}
                        className="rounded"
                      />
                      <span>{mode}</span>
                    </label>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Step 4: Availability */}
          {currentStep === 4 && (
            <div className="space-y-6">
              <h2 className="text-xl font-bold text-gray-900 mb-4">Availability</h2>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Available Days</label>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                  {DAYS.map(day => (
                    <label key={day} className="flex items-center space-x-2 p-2 border rounded hover:bg-gray-50 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={formData.availability.days.includes(day)}
                        onChange={(e) => {
                          if (e.target.checked) {
                            handleNestedChange('availability', 'days', [...formData.availability.days, day]);
                          } else {
                            handleNestedChange('availability', 'days', formData.availability.days.filter(d => d !== day));
                          }
                        }}
                        className="rounded"
                      />
                      <span className="text-sm">{day}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-3">
                  <label className="block text-sm font-medium text-gray-700">Time Slots</label>
                  <button onClick={addTimeSlot} className="text-sm text-navy-600 hover:text-navy-800">
                    <Plus className="w-4 h-4 inline mr-1" />
                    Add Time Slot
                  </button>
                </div>
                
                {formData.availability.timeSlots.length === 0 ? (
                  <p className="text-gray-500 text-sm">No time slots added</p>
                ) : (
                  <div className="space-y-2">
                    {formData.availability.timeSlots.map((slot, index) => (
                      <div key={index} className="flex items-center space-x-2">
                        <input
                          type="time"
                          value={slot.start}
                          onChange={(e) => updateTimeSlot(index, 'start', e.target.value)}
                          className="input-field"
                        />
                        <span>to</span>
                        <input
                          type="time"
                          value={slot.end}
                          onChange={(e) => updateTimeSlot(index, 'end', e.target.value)}
                          className="input-field"
                        />
                        <button
                          onClick={() => removeTimeSlot(index)}
                          className="text-red-600 hover:text-red-800"
                        >
                          <X className="w-5 h-5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Step 5: About & Achievements */}
          {currentStep === 5 && (
            <div className="space-y-6">
              <h2 className="text-xl font-bold text-gray-900 mb-4">About & Achievements</h2>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  About (Max 1000 characters)
                </label>
                <textarea
                  value={formData.about}
                  onChange={(e) => handleChange('about', e.target.value)}
                  maxLength={1000}
                  rows={6}
                  className="input-field"
                  placeholder="Tell clients about yourself, your expertise, and your approach..."
                />
                <p className="text-sm text-gray-500 mt-1">
                  {formData.about.length}/1000 characters
                </p>
              </div>

              <div>
                <div className="flex items-center justify-between mb-3">
                  <label className="block text-sm font-medium text-gray-700">Achievements</label>
                  <button onClick={addAchievement} className="text-sm text-navy-600 hover:text-navy-800">
                    <Plus className="w-4 h-4 inline mr-1" />
                    Add Achievement
                  </button>
                </div>
                
                {formData.achievements.length === 0 ? (
                  <p className="text-gray-500 text-sm">No achievements added</p>
                ) : (
                  <div className="space-y-4">
                    {formData.achievements.map((ach, index) => (
                      <div key={index} className="border rounded-lg p-4">
                        <div className="flex justify-between items-start mb-3">
                          <h4 className="font-semibold text-sm">Achievement {index + 1}</h4>
                          <button
                            onClick={() => removeAchievement(index)}
                            className="text-red-600 hover:text-red-800"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                        
                        <div className="space-y-3">
                          <input
                            type="text"
                            value={ach.title}
                            onChange={(e) => updateAchievement(index, 'title', e.target.value)}
                            className="input-field"
                            placeholder="Achievement title"
                          />
                          
                          <textarea
                            value={ach.description}
                            onChange={(e) => updateAchievement(index, 'description', e.target.value)}
                            rows={2}
                            className="input-field"
                            placeholder="Description"
                          />
                          
                          <input
                            type="number"
                            min="1950"
                            max={new Date().getFullYear()}
                            value={ach.year}
                            onChange={(e) => updateAchievement(index, 'year', parseInt(e.target.value))}
                            className="input-field w-32"
                            placeholder="Year"
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Step 6: Documents */}
          {currentStep === 6 && (
            <div className="space-y-6">
              <h2 className="text-xl font-bold text-gray-900 mb-4">Verification Documents</h2>
              
              <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
                <Upload className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <p className="text-sm text-gray-600 mb-4">
                  Upload your Bar Council Certificate and other verification documents
                </p>
                <p className="text-xs text-gray-500 mb-4">
                  Supported: PDF, JPG, PNG (Max 5MB)
                </p>
                <label className="btn-primary inline-flex items-center cursor-pointer">
                  {uploadingDoc ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Uploading...
                    </>
                  ) : (
                    <>
                      <Upload className="w-4 h-4 mr-2" />
                      Choose File
                    </>
                  )}
                  <input
                    type="file"
                    accept=".pdf,.jpg,.jpeg,.png"
                    onChange={handleDocumentUpload}
                    className="hidden"
                    disabled={uploadingDoc}
                  />
                </label>
              </div>

              {documents.length > 0 && (
                <div>
                  <h3 className="font-semibold mb-3">Uploaded Documents</h3>
                  <div className="space-y-2">
                    {documents.map((doc) => (
                      <div key={doc._id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                        <div className="flex items-center space-x-3">
                          <div className="bg-navy-100 p-2 rounded">
                            <Upload className="w-5 h-5 text-navy-600" />
                          </div>
                          <div>
                            <p className="font-medium text-sm">{doc.documentType}</p>
                            <p className="text-xs text-gray-500">
                              {new Date(doc.uploadedAt).toLocaleDateString()}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center space-x-2">
                          <a
                            href={doc.documentUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-sm text-navy-600 hover:underline"
                          >
                            View
                          </a>
                          <button
                            onClick={() => handleDeleteDocument(doc._id)}
                            className="text-red-600 hover:text-red-800"
                          >
                            <X className="w-5 h-5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Navigation Buttons */}
        <div className="flex justify-between items-center">
          <button
            onClick={() => setCurrentStep(Math.max(1, currentStep - 1))}
            disabled={currentStep === 1}
            className="btn-secondary disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Previous
          </button>

          <div className="flex space-x-3">
            <button
              onClick={handleSave}
              disabled={saving}
              className="btn-secondary"
            >
              {saving ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <Save className="w-4 h-4 mr-2" />
                  Save Draft
                </>
              )}
            </button>

            {currentStep < 6 ? (
              <button
                onClick={() => setCurrentStep(Math.min(6, currentStep + 1))}
                className="btn-primary"
              >
                Next
              </button>
            ) : (
              <button
                onClick={handleMarkComplete}
                disabled={saving}
                className="btn-primary"
              >
                {saving ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Submitting...
                  </>
                ) : (
                  <>
                    <CheckCircle className="w-4 h-4 mr-2" />
                    Submit for Verification
                  </>
                )}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default EditProfile;
