import React from 'react';
import { AlertTriangle, X } from 'lucide-react';

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

const DisclaimerModal: React.FC<Props> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="bg-white rounded-2xl shadow-xl max-w-md w-full p-6 relative animate-in fade-in zoom-in duration-300">
        <button 
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 transition-colors"
        >
          <X size={24} />
        </button>

        <div className="flex flex-col items-center text-center">
          <div className="w-16 h-16 bg-amber-100 rounded-full flex items-center justify-center mb-4">
            <AlertTriangle className="text-amber-600" size={32} />
          </div>
          
          <h2 className="text-xl font-bold text-gray-900 mb-2">Important Disclaimer</h2>
          
          <div className="text-sm text-gray-600 space-y-3 text-left bg-gray-50 p-4 rounded-lg border border-gray-100">
            <p>
              <strong>Not Medical Advice:</strong> This application uses Artificial Intelligence to analyze skin conditions. It is <em>not</em> a substitute for professional medical advice, diagnosis, or treatment.
            </p>
            <p>
              <strong>Allergy Warning:</strong> Always check product ingredients for allergies before use. Perform a patch test on a small area of skin 24 hours before full application.
            </p>
            <p>
              <strong>Consult a Doctor:</strong> If you have severe acne, persistent redness, painful cysts, or suspicious moles, please consult a certified dermatologist immediately.
            </p>
          </div>

          <button
            onClick={onClose}
            className="mt-6 w-full bg-slate-900 text-white py-3 rounded-xl font-medium hover:bg-slate-800 transition-colors shadow-lg shadow-slate-200"
          >
            I Understand & Accept
          </button>
        </div>
      </div>
    </div>
  );
};

export default DisclaimerModal;