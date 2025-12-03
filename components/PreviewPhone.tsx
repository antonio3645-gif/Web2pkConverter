import React, { useState, useEffect } from 'react';
import { AppConfig } from '../types';
import { Wifi, Battery, Signal, RotateCcw } from 'lucide-react';

interface PreviewPhoneProps {
  config: AppConfig;
}

export const PreviewPhone: React.FC<PreviewPhoneProps> = ({ config }) => {
  const [showSplash, setShowSplash] = useState(false);

  const isValidUrl = (url: string) => {
    try {
      new URL(url);
      return true;
    } catch {
      return false;
    }
  };

  useEffect(() => {
    if (config.splashUrl) {
      setShowSplash(true);
      const timer = setTimeout(() => {
        setShowSplash(false);
      }, 2000); // Show splash for 2 seconds when updated
      return () => clearTimeout(timer);
    }
  }, [config.splashUrl]);

  const handleRestart = () => {
    if (config.splashUrl) {
      setShowSplash(true);
      setTimeout(() => setShowSplash(false), 2000);
    }
  };

  return (
    <div className="relative mx-auto border-gray-800 bg-gray-800 border-[10px] rounded-[2rem] h-[600px] w-[300px] shadow-xl flex flex-col overflow-hidden">
      {/* Notch / Status Bar - Compact */}
      <div className="h-[24px] w-full bg-black flex items-center justify-between px-3 text-[10px] text-white z-20 shrink-0">
        <span className="font-medium">9:41</span>
        <div className="flex space-x-1">
          <Signal size={10} />
          <Wifi size={10} />
          <Battery size={10} />
        </div>
      </div>
      
      {/* Top Bar (Simulated App Bar) - Compact */}
      <div className="bg-indigo-600 text-white px-3 py-2 shadow-md flex items-center justify-between z-20 shrink-0">
        <div className="flex items-center space-x-2">
          {config.iconUrl ? (
            <img src={config.iconUrl} alt="Icon" className="w-6 h-6 rounded-md bg-white object-cover" />
          ) : (
            <div className="w-6 h-6 rounded-md bg-indigo-400 flex items-center justify-center text-[10px] font-bold">
              APP
            </div>
          )}
          <span className="font-semibold text-sm truncate max-w-[160px]">{config.appName || 'App Name'}</span>
        </div>
      </div>

      {/* Content Area */}
      <div className="flex-1 bg-white relative overflow-hidden group">
        {/* Splash Screen Overlay */}
        {showSplash && config.splashUrl && (
          <div className="absolute inset-0 z-50 flex items-center justify-center bg-white animate-fadeIn">
            <img 
              src={config.splashUrl} 
              className="w-full h-full object-cover" 
              alt="Splash Screen" 
            />
          </div>
        )}

        {/* Restart/Preview Splash Button (visible on hover) */}
        {config.splashUrl && !showSplash && (
          <button 
            onClick={handleRestart}
            className="absolute top-2 right-2 z-40 bg-black/50 p-1.5 rounded-full text-white opacity-0 group-hover:opacity-100 transition-opacity hover:bg-black/70"
            title="Restart App (Show Splash)"
          >
            <RotateCcw size={14} />
          </button>
        )}

        {isValidUrl(config.url) ? (
          <div className="w-full h-full flex flex-col">
            <iframe 
              src={config.url} 
              className="w-full h-full border-none"
              title="Preview"
              sandbox="allow-scripts allow-same-origin allow-forms"
            />
            {/* Live Preview Badge - Compact */}
            <div className="absolute bottom-2 left-0 right-0 text-center pointer-events-none z-10">
             <span className="bg-black/40 text-white text-[9px] px-2 py-0.5 rounded-full backdrop-blur-sm">
                Live Preview
             </span>
            </div>
          </div>
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center text-gray-400 p-6 text-center">
            <p className="text-sm">Enter a valid URL to see a preview.</p>
            <p className="text-xs mt-2 text-gray-500">Note: Some websites block iframe embedding.</p>
          </div>
        )}
      </div>

      {/* Navigation Bar (Android Style) - Compact */}
      <div className="h-[40px] bg-black w-full flex justify-around items-center px-6 z-20 shrink-0">
        <div className="w-3.5 h-3.5 border-2 border-gray-500 rounded-sm transform rotate-45"></div>
        <div className="w-3.5 h-3.5 border-2 border-gray-500 rounded-full"></div>
        <div className="w-3.5 h-3.5 border-2 border-gray-500 rounded-sm"></div>
      </div>

      {/* Side Buttons */}
      <div className="absolute top-[100px] -right-[13px] h-[30px] w-[3px] bg-gray-700 rounded-l-lg"></div>
      <div className="absolute top-[140px] -right-[13px] h-[30px] w-[3px] bg-gray-700 rounded-l-lg"></div>
    </div>
  );
};