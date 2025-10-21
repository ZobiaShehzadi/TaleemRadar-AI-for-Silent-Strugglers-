import React, { useState, useRef, useEffect } from 'react';
import type { Language } from '../types';

interface LiveViewProps {
  uiText: {
    liveViewTitle: string;
    startCamera: string;
    stopCamera: string;
    cameraPermissionError: string;
  };
  language: Language;
}

export const LiveView: React.FC<LiveViewProps> = ({ uiText, language }) => {
  const [isCameraOn, setIsCameraOn] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const startCamera = async () => {
    setError(null);
    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
          throw new Error('Camera API not available in this browser.');
      }
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
      setIsCameraOn(true);
    } catch (err) {
      console.error("Error accessing camera:", err);
      setError(uiText.cameraPermissionError);
      setIsCameraOn(false);
    }
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
        videoRef.current.srcObject = null;
    }
    setIsCameraOn(false);
  };

  const toggleCamera = () => {
    if (isCameraOn) {
      stopCamera();
    } else {
      startCamera();
    }
  };

  // Cleanup effect to stop the camera when the component unmounts
  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, []);

  return (
    <div className="bg-white p-6 rounded-lg shadow-md">
      <h2 className="text-xl font-semibold text-slate-800 mb-4">{uiText.liveViewTitle}</h2>
      <div className="aspect-video bg-slate-800 rounded-md overflow-hidden mb-4 ring-1 ring-slate-200">
        <video 
          ref={videoRef} 
          autoPlay 
          playsInline 
          muted
          className={`w-full h-full object-cover transition-opacity duration-300 ${isCameraOn ? 'opacity-100' : 'opacity-0'}`}
        ></video>
        {!isCameraOn && (
           <div className="w-full h-full flex items-center justify-center">
                <svg className="w-16 h-16 text-slate-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 10.5l4.72-4.72a.75.75 0 011.28.53v11.38a.75.75 0 01-1.28.53l-4.72-4.72M4.5 18.75h9a2.25 2.25 0 002.25-2.25v-9a2.25 2.25 0 00-2.25-2.25h-9A2.25 2.25 0 002.25 7.5v9A2.25 2.25 0 004.5 18.75z" />
                </svg>
           </div>
        )}
      </div>
       {error && <p className="text-sm text-red-600 mb-2 text-center">{error}</p>}
      <button
        onClick={toggleCamera}
        className={`w-full font-semibold py-3 px-4 rounded-md focus:outline-none focus:ring-2 focus:ring-offset-2 transition-colors flex items-center justify-center ${
          isCameraOn
            ? 'bg-red-600 text-white hover:bg-red-700 focus:ring-red-500'
            : 'bg-teal-600 text-white hover:bg-teal-700 focus:ring-teal-500'
        }`}
      >
        {isCameraOn ? uiText.stopCamera : uiText.startCamera}
      </button>
    </div>
  );
};
