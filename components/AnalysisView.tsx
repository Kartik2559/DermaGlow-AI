
import React, { useEffect, useRef, useState } from 'react';
import { AnalysisResult, UserData } from '../types';
import { Share2, RotateCcw, ShieldCheck, Clock, ShoppingBag, Sun, Moon, Leaf, AlertCircle, Info, ExternalLink, Layers, AlertTriangle, Mail, MessageSquare } from 'lucide-react';

interface Props {
  result: AnalysisResult;
  userData: UserData;
  userImage: string;
  onReset: () => void;
}

const AnalysisView: React.FC<Props> = ({ result, userData, userImage, onReset }) => {
  const [showOverlay, setShowOverlay] = useState(true);
  const [showShareOptions, setShowShareOptions] = useState(false);
  const imageRef = useRef<HTMLImageElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Handle Quality Rejection
  if (!result.imageQuality.isGoodQuality) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-6 text-center">
        <div className="bg-white p-8 rounded-3xl shadow-xl max-w-sm w-full">
          <div className="w-20 h-20 bg-amber-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <AlertTriangle className="text-amber-600" size={40} />
          </div>
          <h2 className="text-2xl font-bold text-slate-900 mb-4">Analysis Failed</h2>
          <p className="text-slate-600 mb-6">
            We couldn't analyze this image accurately. <br/>
            <strong>Reason:</strong> {result.imageQuality.rejectionReason}
          </p>
          <div className="bg-slate-50 p-4 rounded-xl text-sm text-left mb-6 space-y-2">
            <p className="font-semibold text-slate-800">Tips for a good photo:</p>
            <ul className="list-disc pl-4 text-slate-600">
                <li>Use natural lighting (face a window)</li>
                <li>Remove glasses or hair covering face</li>
                <li>Hold the camera steady</li>
                <li>Clean your camera lens</li>
            </ul>
          </div>
          <button 
            onClick={onReset}
            className="w-full bg-slate-900 text-white py-4 rounded-xl font-bold hover:bg-slate-800 transition-colors"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  // Draw Overlay
  useEffect(() => {
    if (!showOverlay || !imageRef.current || !canvasRef.current) return;

    const img = imageRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');

    if (ctx) {
      canvas.width = img.clientWidth;
      canvas.height = img.clientHeight;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.filter = 'blur(20px)';

      result.overlayRegions.forEach(region => {
        const [ymin, xmin, ymax, xmax] = region.box_2d;
        const x = xmin * canvas.width;
        const y = ymin * canvas.height;
        const w = (xmax - xmin) * canvas.width;
        const h = (ymax - ymin) * canvas.height;

        ctx.beginPath();
        const centerX = x + w / 2;
        const centerY = y + h / 2;
        const radiusX = w / 2;
        const radiusY = h / 2;
        ctx.ellipse(centerX, centerY, radiusX, radiusY, 0, 0, 2 * Math.PI);
        ctx.fillStyle = `${region.colorHex}55`;
        ctx.fill();
      });
      ctx.filter = 'none';
    }
  }, [result, showOverlay, userImage]);

  const generateReportText = () => {
    let report = `DermaGlow AI Skin Analysis Report\n`;
    report += `----------------------------------\n`;
    report += `Name: ${userData.name}\n`;
    report += `Skin Type: ${result.skinProfile.detectedSkinType}\n`;
    report += `Tone: ${result.skinProfile.tone}\n\n`;
    
    report += `Analysis Summary:\n${result.summary}\n\n`;
    
    report += `Detected Issues:\n`;
    result.issues.forEach(i => {
      report += `- ${i.issue} (${i.severity}): ${i.description}\n`;
    });
    
    report += `\nMorning Routine:\n`;
    result.routine.morning.forEach((s, idx) => {
      report += `${idx+1}. ${s.step}: ${s.description}\n`;
    });
    
    report += `\nEvening Routine:\n`;
    result.routine.evening.forEach((s, idx) => {
      report += `${idx+1}. ${s.step}: ${s.description}\n`;
    });

    report += `\nRecommended Products:\n`;
    result.products.forEach(p => {
      report += `- ${p.brand} ${p.name}: ${p.reason}\n  Apply: ${p.applicationInstructions} (${p.frequency})\n`;
    });

    report += `\nDisclaimer: This is not medical advice. Consult a dermatologist for serious issues.`;
    return report;
  };

  const shareViaEmail = () => {
    const subject = encodeURIComponent("My DermaGlow AI Skin Analysis Report");
    const body = encodeURIComponent(generateReportText());
    window.location.href = `mailto:${userData.email}?subject=${subject}&body=${body}`;
  };

  const shareViaWhatsApp = () => {
    const text = encodeURIComponent(generateReportText());
    // Assume international format if needed, here using wa.me with the raw number
    // Browsers/Apps handle wa.me links by finding the contact
    window.open(`https://wa.me/${userData.contact.replace(/\D/g, '')}?text=${text}`, '_blank');
  };

  const sortedProducts = [...result.products].sort((a, b) => 
    (a.isSponsored === b.isSponsored) ? 0 : a.isSponsored ? -1 : 1
  );

  const uniqueLegends = Array.from(new Set(result.overlayRegions.map(r => JSON.stringify({ label: r.label, color: r.colorHex }))))
    .map(s => JSON.parse(s));

  return (
    <div className="min-h-screen bg-slate-50 pb-20 animate-in fade-in duration-500">
      
      {/* Share Selection Modal */}
      {showShareOptions && (
        <div className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="bg-white rounded-t-[2rem] sm:rounded-3xl shadow-2xl max-w-sm w-full p-8 animate-in slide-in-from-bottom duration-300">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-bold text-slate-900">Share Report</h3>
              <button onClick={() => setShowShareOptions(false)} className="text-slate-400 hover:text-slate-600">
                <RotateCcw size={20} />
              </button>
            </div>
            <div className="grid grid-cols-1 gap-4">
              <button 
                onClick={shareViaEmail}
                className="flex items-center gap-4 p-4 rounded-2xl bg-slate-50 hover:bg-indigo-50 border border-slate-100 transition-colors text-left"
              >
                <div className="w-12 h-12 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600">
                  <Mail size={24} />
                </div>
                <div>
                  <p className="font-bold text-slate-900">Email Me</p>
                  <p className="text-xs text-slate-500">{userData.email}</p>
                </div>
              </button>
              <button 
                onClick={shareViaWhatsApp}
                className="flex items-center gap-4 p-4 rounded-2xl bg-slate-50 hover:bg-emerald-50 border border-slate-100 transition-colors text-left"
              >
                <div className="w-12 h-12 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-600">
                  <MessageSquare size={24} />
                </div>
                <div>
                  <p className="font-bold text-slate-900">WhatsApp Me</p>
                  <p className="text-xs text-slate-500">{userData.contact}</p>
                </div>
              </button>
            </div>
            <button 
              onClick={() => setShowShareOptions(false)}
              className="w-full mt-6 py-4 text-slate-500 font-semibold"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Medical Alert Banner */}
      {result.medicalAlert?.found && (
        <div className="bg-red-600 text-white p-4 sticky top-0 z-50 shadow-lg animate-pulse">
            <div className="max-w-3xl mx-auto flex items-start gap-3">
                <AlertTriangle className="shrink-0 mt-1" />
                <div>
                    <h3 className="font-bold text-lg">Medical Attention Recommended</h3>
                    <p className="text-sm text-red-100">{result.medicalAlert.description}</p>
                    <p className="text-xs mt-2 font-semibold uppercase tracking-wide">Please consult a dermatologist immediately.</p>
                </div>
            </div>
        </div>
      )}

      {/* Header / Image Analysis Section */}
      <div className="relative w-full bg-slate-900 overflow-hidden">
        <div className="relative max-w-lg mx-auto">
            <img 
                ref={imageRef}
                src={userImage} 
                alt="Analyzed Face" 
                className="w-full h-auto object-cover opacity-90"
                onLoad={() => setShowOverlay(true)}
            />
            
            {showOverlay && (
                <canvas 
                    ref={canvasRef}
                    className="absolute top-0 left-0 w-full h-full pointer-events-none mix-blend-screen"
                />
            )}

            <div className="absolute bottom-4 right-4 flex flex-col items-end gap-2">
                 {showOverlay && uniqueLegends.length > 0 && (
                    <div className="bg-black/70 backdrop-blur-md p-3 rounded-xl border border-white/10 text-white text-xs space-y-2 mb-2 max-w-[150px]">
                        {uniqueLegends.map((legend: any, idx) => (
                            <div key={idx} className="flex items-center gap-2">
                                <span className="w-3 h-3 rounded-full shadow-sm border border-white/20" style={{ backgroundColor: legend.color }}></span>
                                <span className="truncate">{legend.label}</span>
                            </div>
                        ))}
                    </div>
                )}
                
                <button 
                    onClick={() => setShowOverlay(!showOverlay)}
                    className="bg-white/20 backdrop-blur-md text-white p-3 rounded-full hover:bg-white/30 transition-all border border-white/20"
                >
                    <Layers size={20} />
                </button>
            </div>
            
            <div className="absolute top-4 left-4">
                 <div className="bg-black/60 backdrop-blur-md px-3 py-1 rounded-full text-xs font-medium text-white border border-white/20 flex items-center gap-2">
                    <ShieldCheck size={14} className="text-emerald-400"/> Analysis Complete
                </div>
            </div>
        </div>
      </div>

      <div className="max-w-3xl mx-auto px-4 -mt-6 relative z-10 space-y-6">
        
        {/* Skin Profile Card */}
        <section className="bg-white rounded-3xl p-6 shadow-xl shadow-slate-200/60 border border-slate-100">
          <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold flex items-center gap-2 text-slate-800">
                <ShieldCheck className="text-emerald-500" /> Skin Profile
              </h2>
              <span className="text-sm text-slate-500">{userData.name}, {userData.age}</span>
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block mb-1">Type</span>
              <p className="text-lg font-medium text-slate-900">{result.skinProfile.detectedSkinType}</p>
            </div>
             <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block mb-1">Tone</span>
              <p className="text-lg font-medium text-slate-900">{result.skinProfile.tone}</p>
            </div>
             <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block mb-1">Texture</span>
              <p className="text-lg font-medium text-slate-900">{result.skinProfile.textureDescription}</p>
            </div>
             <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block mb-1">Hydration</span>
              <p className="text-lg font-medium text-slate-900">{result.skinProfile.hydrationLevel}</p>
            </div>
          </div>
          <div className="mt-4 p-4 bg-blue-50/50 rounded-2xl border border-blue-100">
             <h3 className="text-sm font-semibold text-blue-800 mb-2 flex items-center gap-2">
                <Info size={16}/> Doctor's Summary
             </h3>
             <p className="text-sm text-blue-900/80 leading-relaxed">{result.summary}</p>
          </div>
        </section>

        {/* Issues Section */}
        <section className="bg-white rounded-3xl p-6 shadow-md border border-slate-100">
            <h2 className="text-xl font-bold mb-4 flex items-center gap-2 text-slate-800">
                <AlertCircle className="text-amber-500" /> Detailed Findings
            </h2>
            <div className="space-y-3">
                {result.issues.map((issue, idx) => (
                    <div key={idx} className="flex items-start gap-4 p-3 rounded-xl bg-slate-50 border border-slate-100">
                        <div className={`mt-1 w-2 h-2 rounded-full shrink-0 ${
                            issue.severity === 'High' ? 'bg-red-500' : 
                            issue.severity === 'Medium' ? 'bg-orange-500' : 'bg-green-500'
                        }`} />
                        <div className="flex-1">
                            <div className="flex justify-between items-center mb-1">
                                <h4 className="font-semibold text-slate-900">{issue.issue}</h4>
                                <span className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded-full ${
                                    issue.severity === 'High' ? 'bg-red-100 text-red-700' : 
                                    issue.severity === 'Medium' ? 'bg-orange-100 text-orange-700' : 'bg-green-100 text-green-700'
                                }`}>
                                    {issue.severity}
                                </span>
                            </div>
                            <p className="text-sm text-slate-600 leading-relaxed">{issue.description}</p>
                        </div>
                    </div>
                ))}
            </div>
        </section>

        {/* Routine Section */}
        <section className="space-y-4">
             <h2 className="text-xl font-bold px-2 flex items-center gap-2 text-slate-800">
                <Clock className="text-indigo-500" /> Daily Protocol
            </h2>
            
            <div className="bg-white rounded-3xl overflow-hidden shadow-md border border-slate-100">
                <div className="bg-amber-50 p-4 border-b border-amber-100 flex items-center gap-2">
                    <Sun className="text-amber-500" />
                    <h3 className="font-bold text-amber-900">Morning</h3>
                </div>
                <div className="divide-y divide-slate-100">
                    {result.routine.morning.map((step, idx) => (
                        <div key={idx} className="p-4 flex gap-4">
                            <div className="flex flex-col items-center gap-1">
                                <span className="text-xs font-bold text-slate-300">STEP</span>
                                <span className="text-lg font-bold text-slate-900">{idx + 1}</span>
                            </div>
                            <div>
                                <h4 className="font-semibold text-slate-900">{step.step}</h4>
                                <span className="text-xs font-medium text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-md mb-1 inline-block">
                                    {step.productType}
                                </span>
                                <p className="text-sm text-slate-600">{step.description}</p>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            <div className="bg-white rounded-3xl overflow-hidden shadow-md border border-slate-100">
                <div className="bg-indigo-50 p-4 border-b border-indigo-100 flex items-center gap-2">
                    <Moon className="text-indigo-500" />
                    <h3 className="font-bold text-indigo-900">Evening</h3>
                </div>
                <div className="divide-y divide-slate-100">
                    {result.routine.evening.map((step, idx) => (
                        <div key={idx} className="p-4 flex gap-4">
                            <div className="flex flex-col items-center gap-1">
                                <span className="text-xs font-bold text-slate-300">STEP</span>
                                <span className="text-lg font-bold text-slate-900">{idx + 1}</span>
                            </div>
                            <div>
                                <h4 className="font-semibold text-slate-900">{step.step}</h4>
                                <span className="text-xs font-medium text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-md mb-1 inline-block">
                                    {step.productType}
                                </span>
                                <p className="text-sm text-slate-600">{step.description}</p>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </section>
        
        {/* Natural Remedies */}
        <section className="bg-emerald-50 rounded-3xl p-6 border border-emerald-100">
             <h2 className="text-xl font-bold mb-4 flex items-center gap-2 text-emerald-800">
                <Leaf className="text-emerald-600" /> Natural Remedies
            </h2>
            <div className="space-y-4">
                {result.naturalRemedies.map((remedy, idx) => (
                    <div key={idx} className="bg-white/80 p-4 rounded-2xl border border-emerald-100/50">
                        <h4 className="font-bold text-emerald-900 mb-1">{remedy.title}</h4>
                        <p className="text-xs font-semibold text-emerald-600 mb-2">Ingredients: {remedy.ingredients}</p>
                        <p className="text-sm text-slate-700">{remedy.instructions}</p>
                    </div>
                ))}
            </div>
        </section>

        {/* Recommended Products */}
        <section>
            <h2 className="text-xl font-bold mb-4 px-2 flex items-center gap-2 text-slate-800">
                <ShoppingBag className="text-pink-500" /> Curated Products
            </h2>

            <div className="bg-red-50 border border-red-100 rounded-2xl p-4 mb-6 flex items-start gap-3">
              <AlertTriangle className="text-red-500 shrink-0 mt-0.5" size={20} />
              <div>
                <h4 className="text-sm font-bold text-red-800">Allergy & Safety Warning</h4>
                <p className="text-xs text-red-700/80 mt-1 leading-relaxed">
                  Always check ingredients for personal allergens before purchasing. We recommend performing a <strong>patch test</strong> on your forearm 24 hours before applying any new product to your face.
                </p>
              </div>
            </div>

            <div className="space-y-4">
                {sortedProducts.map((product, idx) => (
                    <div key={idx} className={`rounded-2xl p-5 border shadow-sm relative overflow-hidden ${
                        product.isSponsored ? 'bg-gradient-to-br from-pink-50 to-white border-pink-100 ring-1 ring-pink-100' : 'bg-white border-slate-100'
                    }`}>
                        {product.isSponsored && (
                            <div className="absolute top-0 right-0 bg-pink-500 text-white text-[10px] font-bold px-3 py-1 rounded-bl-xl shadow-sm">
                                SPONSORED
                            </div>
                        )}
                        <div className="flex justify-between items-start mb-2 pr-12">
                            <div>
                                <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">{product.brand}</p>
                                <h3 className="font-bold text-lg text-slate-900 leading-tight">{product.name}</h3>
                            </div>
                             <div className="text-right">
                                <p className="font-bold text-slate-900">{product.priceEstimate}</p>
                            </div>
                        </div>
                        
                        <div className="bg-slate-50 rounded-lg p-3 my-3 text-sm text-slate-600 border border-slate-100/50">
                            <span className="font-semibold text-slate-800">Why: </span> {product.reason}
                        </div>

                        <div className="grid grid-cols-2 gap-4 text-xs mt-3">
                             <div>
                                <span className="block text-slate-400 mb-1">How to Apply</span>
                                <p className="text-slate-700">{product.applicationInstructions}</p>
                             </div>
                             <div>
                                <span className="block text-slate-400 mb-1">Frequency</span>
                                <p className="text-slate-700">{product.frequency}</p>
                             </div>
                        </div>
                        
                        <a 
                            href={product.affiliateLink || '#'}
                            target="_blank"
                            rel="noopener noreferrer"
                            className={`w-full mt-4 py-3 rounded-xl font-semibold text-sm transition-colors flex items-center justify-center gap-2 ${
                                product.isSponsored 
                                    ? 'bg-pink-500 hover:bg-pink-600 text-white shadow-lg shadow-pink-200' 
                                    : 'bg-slate-900 hover:bg-slate-800 text-white'
                            }`}
                        >
                            Buy Now <ExternalLink size={16} />
                        </a>
                    </div>
                ))}
            </div>
        </section>

        {/* Footer Actions */}
        <div className="pt-4 pb-8 space-y-4">
            <p className="text-xs text-center text-slate-400 px-4">
                Disclaimer: This AI analysis provides cosmetic suggestions only. It is not a medical diagnosis. 
                {!userData.consent && <span className="block mt-1">Data from this session will be deleted upon reset.</span>}
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4">
                <button 
                    onClick={onReset}
                    className="flex-1 flex items-center justify-center gap-2 py-4 rounded-xl border border-slate-200 text-slate-600 font-semibold hover:bg-slate-50 transition-colors"
                >
                    <RotateCcw size={20} /> Reset & Clear
                </button>
                <button 
                    onClick={() => setShowShareOptions(true)}
                    className="flex-1 flex items-center justify-center gap-2 py-4 rounded-xl bg-indigo-600 text-white font-semibold hover:bg-indigo-700 shadow-lg shadow-indigo-200 transition-colors"
                >
                    <Share2 size={20} /> Send Report (Email/WhatsApp)
                </button>
            </div>
        </div>

      </div>
    </div>
  );
};

export default AnalysisView;
