
import React, { useRef, useState, useEffect, useCallback } from 'react';
import { Camera, RefreshCw, XCircle, Lightbulb } from 'lucide-react';

interface Props {
  onCapture: (image: string) => void;
  onCancel: () => void;
}

const CameraCapture: React.FC<Props> = ({ onCapture, onCancel }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [facingMode, setFacingMode] = useState<'user' | 'environment'>('user');
  const [error, setError] = useState<string>('');

  const startCamera = useCallback(async () => {
    try {
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
      
      const newStream = await navigator.mediaDevices.getUserMedia({
        video: { 
          facingMode: facingMode,
          width: { ideal: 1920 }, // Request higher res for better analysis
          height: { ideal: 1080 } 
        },
        audio: false
      });
      
      setStream(newStream);
      if (videoRef.current) {
        videoRef.current.srcObject = newStream;
      }
      setError('');
    } catch (err) {
      console.error("Error accessing camera:", err);
      setError("Could not access camera. Please check permissions.");
    }
  }, [facingMode]);

  useEffect(() => {
    startCamera();
    return () => {
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [facingMode]);

  const handleCapture = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      
      const ctx = canvas.getContext('2d');
      if (ctx) {
        if (facingMode === 'user') {
          ctx.translate(canvas.width, 0);
          ctx.scale(-1, 1);
        }
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        
        const dataUrl = canvas.toDataURL('image/jpeg', 0.9); // High quality JPEG
        
        if (stream) {
          stream.getTracks().forEach(track => track.stop());
        }
        
        onCapture(dataUrl);
      }
    }
  };

  const toggleCamera = () => {
    setFacingMode(prev => prev === 'user' ? 'environment' : 'user');
  };

  return (
    <div className="fixed inset-0 bg-black z-40 flex flex-col">
      <div className="relative flex-1 bg-black overflow-hidden flex items-center justify-center">
        {error ? (
          <div className="text-white text-center p-6">
            <XCircle className="mx-auto mb-4 text-red-500" size={48} />
            <p>{error}</p>
            <button onClick={onCancel} className="mt-4 px-4 py-2 bg-white text-black rounded-lg">Go Back</button>
          </div>
        ) : (
          <video
            ref={videoRef}
            autoPlay
            playsInline
            muted
            className={`w-full h-full object-cover ${facingMode === 'user' ? 'scale-x-[-1]' : ''}`}
          />
        )}
        
        {/* Vertical Face Guide Overlay */}
        {!error && (
          <div className="absolute inset-0 pointer-events-none flex flex-col items-center justify-center">
            {/* Aspect Ratio 3:4 for a vertical oval shape regardless of screen width */}
            <div className="w-[70%] max-w-sm aspect-[3/4] border-2 border-white/50 rounded-[50%] box-border shadow-[0_0_0_100vmax_rgba(0,0,0,0.6)]"></div>
            
            <div className="absolute top-10 bg-black/50 backdrop-blur-sm px-4 py-2 rounded-full flex items-center gap-2 text-white/90 text-sm">
                <Lightbulb size={16} className="text-yellow-400" />
                <span>Align face within oval & remove glasses</span>
            </div>
          </div>
        )}
      </div>

      <div className="bg-black/90 p-6 pb-8 flex items-center justify-between">
         <button 
          onClick={onCancel}
          className="text-white/80 hover:text-white p-4 rounded-full hover:bg-white/10"
        >
          Cancel
        </button>

        <button 
          onClick={handleCapture}
          className="w-20 h-20 rounded-full border-4 border-white flex items-center justify-center relative group"
        >
          <div className="w-16 h-16 bg-white rounded-full group-active:scale-90 transition-transform"></div>
        </button>

        <button 
          onClick={toggleCamera}
          className="text-white/80 hover:text-white p-4 rounded-full hover:bg-white/10"
        >
          <RefreshCw size={24} />
        </button>
      </div>
      
      <canvas ref={canvasRef} className="hidden" />
    </div>
  );
};

export default CameraCapture;
