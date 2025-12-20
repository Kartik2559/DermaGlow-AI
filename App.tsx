
import React, { useState } from 'react';
import { AppStep, UserData, AnalysisResult, Gender } from './types';
import CameraCapture from './components/CameraCapture';
import AnalysisView from './components/AnalysisView';
import DisclaimerModal from './components/DisclaimerModal';
import Logo from './components/Logo'; // Import the new Logo
import { analyzeSkinImage } from './services/geminiService';
import { ChevronRight, Sparkles, UserX } from 'lucide-react';

const App: React.FC = () => {
  const [step, setStep] = useState<AppStep>('welcome');
  const [userData, setUserData] = useState<UserData>({
    name: '',
    email: '',
    contact: '',
    age: '',
    gender: Gender.PreferNotToSay,
    skinType: 'Normal',
    consent: false,
  });
  const [validationErrors, setValidationErrors] = useState<{[key: string]: string}>({});
  const [userImage, setUserImage] = useState<string | null>(null);
  const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null);
  const [isDisclaimerOpen, setIsDisclaimerOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  
  // State for Gender Mismatch Modal
  const [showGenderWarning, setShowGenderWarning] = useState(false);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    
    // Auto-lowercase email
    const finalValue = name === 'email' ? value.toLowerCase() : value;

    setUserData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? (e.target as HTMLInputElement).checked : finalValue
    }));

    // Clear error when user types
    if (validationErrors[name]) {
      setValidationErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const validateForm = (): boolean => {
    const errors: {[key: string]: string} = {};
    let isValid = true;

    // Name Validation (String, not empty)
    if (!userData.name.trim()) {
      errors.name = "Name is required.";
      isValid = false;
    }

    // Age Validation
    if (!userData.age) {
      errors.age = "Age is required.";
      isValid = false;
    }

    // Contact Validation (Int, exactly 10 digits)
    // Regex checks for exactly 10 digits
    const phoneRegex = /^\d{10}$/;
    if (!userData.contact.match(phoneRegex)) {
      errors.contact = "Contact must be exactly 10 digits.";
      isValid = false;
    }

    // Email Validation (string@string.string)
    // Simple regex to enforce x@y.z structure
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!userData.email.match(emailRegex)) {
      errors.email = "Invalid email format (e.g. name@domain.com).";
      isValid = false;
    }

    setValidationErrors(errors);
    return isValid;
  };

  const handleStart = () => {
    if (validateForm()) {
      setStep('camera');
    }
  };

  const handleCapture = async (image: string) => {
    setUserImage(image);
    setStep('analyzing');
    setIsLoading(true);
    setShowGenderWarning(false); // Reset

    try {
      const result = await analyzeSkinImage(image, userData);
      
      // Check for Gender Mismatch
      const detected = result.detectedGender;
      const confidence = result.genderConfidence || 0;
      const inputGender = userData.gender;
      
      // Only check if user specified male/female and AI is very confident (> 90%)
      const isMismatch = 
        (inputGender === Gender.Male && detected === 'Female' && confidence > 0.90) ||
        (inputGender === Gender.Female && detected === 'Male' && confidence > 0.90);

      if (isMismatch) {
        setAnalysisResult(result);
        setShowGenderWarning(true);
        // Do not advance step yet, stay on analyzing/loading view but show modal
        setIsLoading(false);
      } else {
        setAnalysisResult(result);
        setStep('results');
        setIsLoading(false);
      }

    } catch (err) {
      console.error(err);
      alert('Failed to analyze skin. Please try again.');
      setStep('camera');
      setIsLoading(false);
    }
  };

  const handleGenderWarningResponse = (action: 'proceed' | 'edit' | 'retake') => {
    setShowGenderWarning(false);
    if (action === 'proceed') {
       setStep('results');
    } else if (action === 'edit') {
       setStep('form');
    } else if (action === 'retake') {
       setStep('camera');
    }
  };

  const handleReset = () => {
    // If user did NOT consent to collection, we explicitly ensure data is wiped
    // (In this client-side app, it's wiped anyway, but we follow the logic)
    setUserData({
      name: '',
      email: '',
      contact: '',
      age: '',
      gender: Gender.PreferNotToSay,
      skinType: 'Normal',
      consent: false,
    });
    setUserImage(null);
    setAnalysisResult(null);
    setValidationErrors({});
    setStep('welcome');
  };

  // Helper for consistent input styling
  const getInputClass = (error?: string) => `
    w-full px-4 py-3 rounded-xl border outline-none transition-all
    ${error 
      ? 'border-red-500 bg-slate-800 text-red-100 placeholder-red-300' 
      : 'border-slate-700 bg-slate-800 text-slate-50 placeholder-slate-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20'
    }
  `;

  if (step === 'camera') {
    return <CameraCapture onCapture={handleCapture} onCancel={() => setStep('welcome')} />;
  }

  if (step === 'results' && analysisResult && userImage) {
    return (
      <AnalysisView 
        result={analysisResult} 
        userData={userData} 
        userImage={userImage} 
        onReset={handleReset} 
      />
    );
  }

  if (step === 'analyzing' || showGenderWarning) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-6 text-center relative w-full overflow-x-hidden">
        {!showGenderWarning && (
          <>
            <div className="relative">
              <div className="w-24 h-24 border-4 border-slate-200 border-t-indigo-600 rounded-full animate-spin"></div>
              <div className="absolute inset-0 flex items-center justify-center">
                <Sparkles className="text-indigo-600" size={32} />
              </div>
            </div>
            <h2 className="mt-8 text-2xl font-bold text-slate-900">Analyzing Your Skin</h2>
            <p className="text-slate-500 mt-2 max-w-xs">
              Scanning for texture, fine lines, and hydration levels...
            </p>
          </>
        )}

        {/* Gender Mismatch Modal */}
        {showGenderWarning && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in zoom-in duration-300">
            <div className="bg-white rounded-2xl shadow-xl max-w-sm w-full p-6 text-center">
               <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <UserX className="text-red-600" size={32} />
               </div>
               <h3 className="text-xl font-bold text-slate-900 mb-2">Details Mismatch Detected</h3>
               <p className="text-slate-600 mb-6 text-sm">
                 The face detected seems to be <strong>{analysisResult?.detectedGender}</strong> (High Confidence), 
                 but you selected <strong>{userData.gender}</strong>.
                 <br/><br/>
                 Please verify your details or take the picture again in better lighting.
               </p>
               <div className="space-y-3">
                 <button 
                   onClick={() => handleGenderWarningResponse('edit')}
                   className="w-full bg-slate-100 text-slate-700 py-3 rounded-xl font-medium hover:bg-slate-200"
                 >
                   Edit Details
                 </button>
                 <button 
                   onClick={() => handleGenderWarningResponse('retake')}
                   className="w-full bg-slate-100 text-slate-700 py-3 rounded-xl font-medium hover:bg-slate-200"
                 >
                   Retake Photo
                 </button>
                  <button 
                   onClick={() => handleGenderWarningResponse('proceed')}
                   className="w-full text-indigo-600 text-sm font-medium hover:underline mt-2"
                 >
                   Proceed Anyway
                 </button>
               </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white font-sans w-full max-w-[100vw] overflow-x-hidden relative">
      <DisclaimerModal isOpen={isDisclaimerOpen} onClose={() => setIsDisclaimerOpen(false)} />
      
      {/* Hero Section - Background Container */}
      <div className="w-full bg-slate-900 text-white pt-12 pb-24 rounded-b-[3rem] shadow-xl relative overflow-hidden">
        
        {/* Decorative Elements - Strictly Contained */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500 rounded-full blur-[100px] opacity-20 transform translate-x-1/3 -translate-y-1/2 pointer-events-none"></div>
        
        {/* Content Container - Centered with Padding */}
        <div className="max-w-md mx-auto px-6 relative z-10">
          <div className="flex items-center gap-4 mb-6">
            <div className="bg-white/10 p-2 rounded-2xl backdrop-blur-sm">
               <Logo className="w-16 h-16" />
            </div>
            <h1 className="text-2xl font-bold tracking-tight">DermaGlow AI</h1>
          </div>
          <h2 className="text-4xl font-light leading-tight mb-4">
            Discover your <br />
            <span className="font-bold text-transparent bg-clip-text bg-gradient-to-r from-indigo-200 to-indigo-400">
              Perfect Skin
            </span>
          </h2>
          <p className="text-slate-400">
            Advanced AI analysis for personalized skincare routines.
          </p>
        </div>
      </div>

      {/* Form Section */}
      <div className="max-w-md mx-auto px-6 -mt-16 relative z-20 pb-12">
        <div className="bg-white rounded-3xl p-8 shadow-xl shadow-slate-200/50 border border-slate-100">
          <h3 className="text-xl font-bold text-slate-900 mb-6">Create Your Profile</h3>
          
          <div className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-gray-500 mb-1">Full Name</label>
              <input
                type="text"
                name="name"
                value={userData.name}
                onChange={handleInputChange}
                className={getInputClass(validationErrors.name)}
                placeholder="Jane Doe"
              />
              {validationErrors.name && <p className="text-red-500 text-xs mt-1">{validationErrors.name}</p>}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-500 mb-1">Age</label>
                <input
                  type="number"
                  name="age"
                  value={userData.age}
                  onChange={handleInputChange}
                  className={getInputClass(validationErrors.age)}
                  placeholder="25"
                />
                 {validationErrors.age && <p className="text-red-500 text-xs mt-1">{validationErrors.age}</p>}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-500 mb-1">Gender</label>
                <select
                  name="gender"
                  value={userData.gender}
                  onChange={handleInputChange}
                  className={getInputClass()}
                >
                  {Object.values(Gender).map(g => (
                    <option key={g} value={g}>{g}</option>
                  ))}
                </select>
              </div>
            </div>

            <div>
                <label className="block text-sm font-medium text-gray-500 mb-1">Email</label>
                <input
                    type="email"
                    name="email"
                    value={userData.email}
                    onChange={handleInputChange}
                    className={getInputClass(validationErrors.email)}
                    placeholder="name@example.com"
                />
                {validationErrors.email && <p className="text-red-500 text-xs mt-1">{validationErrors.email}</p>}
            </div>
            
            <div>
                <label className="block text-sm font-medium text-gray-500 mb-1">Contact Number</label>
                <input
                    type="tel"
                    name="contact"
                    maxLength={10}
                    value={userData.contact}
                    onChange={handleInputChange}
                    className={getInputClass(validationErrors.contact)}
                    placeholder="9876543210"
                />
                 {validationErrors.contact && <p className="text-red-500 text-xs mt-1">{validationErrors.contact}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-500 mb-1">Skin Type (How it feels)</label>
              <select
                name="skinType"
                value={userData.skinType}
                onChange={handleInputChange}
                className={getInputClass()}
              >
                <option value="Normal">Normal</option>
                <option value="Dry">Dry / Tight</option>
                <option value="Oily">Oily / Shiny</option>
                <option value="Combination">Combination</option>
                <option value="Sensitive">Sensitive</option>
              </select>
            </div>

            <div className="pt-2 bg-slate-50 p-4 rounded-xl border border-slate-100">
              <label className="flex items-start gap-3 cursor-pointer group">
                <input
                  type="checkbox"
                  name="consent"
                  checked={userData.consent}
                  onChange={handleInputChange}
                  className="mt-1 w-5 h-5 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                />
                <span className="text-sm text-gray-600 leading-relaxed">
                  <strong>Data Storage Consent:</strong> I agree to allow DermaGlow to save my contact details for future recommendations. <br/>
                  <span className="text-xs text-slate-400 block mt-1">If unchecked, all data is permanently deleted immediately after this session.</span>
                </span>
              </label>
              
              <button 
                onClick={(e) => { e.preventDefault(); setIsDisclaimerOpen(true); }}
                className="text-indigo-600 text-sm font-medium hover:underline mt-2 block"
              >
                View Full Disclaimer & Policy
              </button>
            </div>

            <button
              onClick={handleStart}
              className="w-full bg-slate-900 text-white py-4 rounded-xl font-bold text-lg flex items-center justify-center gap-2 hover:bg-slate-800 transition-all shadow-lg shadow-indigo-200 mt-2"
            >
              Start Analysis <ChevronRight size={20} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;
