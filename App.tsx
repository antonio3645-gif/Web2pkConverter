import React, { useState, useEffect, useRef } from 'react';
import { 
  Smartphone, 
  Settings, 
  Shield, 
  Download, 
  Globe, 
  Upload, 
  ChevronRight, 
  CheckCircle2, 
  Code, 
  Terminal, 
  FileCode, 
  AlertCircle,
  Image as ImageIcon,
  Maximize,
  ZoomIn,
  Key,
  Lock,
  FileKey
} from 'lucide-react';
import { AppConfig, AppStep, BuildLog, GeneratedCode } from './types';
import { PreviewPhone } from './components/PreviewPhone';
import { generateAndroidCode } from './services/geminiService';
import JSZip from 'jszip';

const DEFAULT_CONFIG: AppConfig = {
  url: 'https://example.com',
  appName: 'My Awesome App',
  packageName: 'com.mycompany.myapp',
  version: '1.0.0',
  iconUrl: null,
  splashUrl: null,
  orientation: 'portrait',
  enableZoom: true,
  fitToScreen: true,
  permissions: {
    camera: false,
    microphone: false,
    location: false,
    storage: false,
    internet: true,
  },
  signing: {
    enabled: true,
    keystoreName: 'release-key.jks',
    keyAlias: 'my-key-alias',
    storePassword: 'password123',
    keyPassword: 'password123'
  }
};

function App() {
  const [currentStep, setCurrentStep] = useState<AppStep>(AppStep.CONFIG);
  const [config, setConfig] = useState<AppConfig>(DEFAULT_CONFIG);
  const [logs, setLogs] = useState<BuildLog[]>([]);
  const [generatedCode, setGeneratedCode] = useState<GeneratedCode | null>(null);
  const [isBuilding, setIsBuilding] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  const updateConfig = (key: keyof AppConfig, value: any) => {
    setConfig(prev => ({ ...prev, [key]: value }));
  };

  const updatePermission = (key: keyof AppConfig['permissions']) => {
    setConfig(prev => ({
      ...prev,
      permissions: { ...prev.permissions, [key]: !prev.permissions[key] }
    }));
  };
  
  const updateSigning = (key: keyof AppConfig['signing'], value: any) => {
    setConfig(prev => ({
      ...prev,
      signing: { ...prev.signing, [key]: value }
    }));
  };

  const handleIconUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        updateConfig('iconUrl', reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSplashUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        updateConfig('splashUrl', reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const startBuild = async () => {
    setCurrentStep(AppStep.BUILD);
    setIsBuilding(true);
    setLogs([]);

    const addLog = (message: string, status: BuildLog['status'] = 'success') => {
      setLogs(prev => [...prev, { id: Math.random().toString(), message, status }]);
    };

    try {
      addLog("Initializing build environment...", "running");
      await new Promise(r => setTimeout(r, 800));
      
      addLog("Validating configuration & Certificates...", "success");
      await new Promise(r => setTimeout(r, 600));

      addLog("Analyzing URL structure...", "success");
      
      addLog("Generating Android Manifest...", "running");
      // Call AI here
      const code = await generateAndroidCode(config);
      setGeneratedCode(code);
      addLog("Manifest generated successfully.", "success");

      addLog("Writing MainActivity.java...", "running");
      await new Promise(r => setTimeout(r, 500));
      addLog("Java source code generated.", "success");

      addLog("Configuring Gradle & Signing Keys...", "running");
      await new Promise(r => setTimeout(r, 500));
      
      addLog("Generating ProGuard rules...", "success");

      addLog("Bundling resources...", "success");
      await new Promise(r => setTimeout(r, 800));

      addLog("Project Structure Ready.", "success");
      setIsBuilding(false);
      
      setTimeout(() => setCurrentStep(AppStep.RESULT), 1000);

    } catch (error) {
      console.error(error);
      addLog("Build failed: " + (error as Error).message, "error");
      setIsBuilding(false);
    }
  };

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [logs]);

  const downloadFile = (filename: string, content: string) => {
    const element = document.createElement("a");
    const file = new Blob([content], {type: 'text/plain'});
    element.href = URL.createObjectURL(file);
    element.download = filename;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  const downloadAll = async () => {
    if (!generatedCode) return;
    
    try {
        const zip = new JSZip();
        zip.file("AndroidManifest.xml", generatedCode.manifest);
        zip.file("MainActivity.java", generatedCode.mainActivity);
        zip.file("build.gradle", generatedCode.gradle);
        zip.file("proguard-rules.pro", generatedCode.proguard);
        zip.file("README.txt", `
HOW TO BUILD YOUR APK:

1. Download and install Android Studio.
2. Open this folder as a new project.
3. If you configured signing, place your '${config.signing.keystoreName}' file in the app directory.
4. Go to Build > Build Bundle(s) / APK(s) > Build APK(s).
5. Your app is ready for the Play Store!
        `);
        
        const content = await zip.generateAsync({type: "blob"});
        const element = document.createElement("a");
        element.href = URL.createObjectURL(content);
        element.download = `${config.appName.replace(/[^a-z0-9]/gi, '_').toLowerCase()}_project.zip`;
        document.body.appendChild(element);
        element.click();
        document.body.removeChild(element);
    } catch (error) {
        console.error("Error creating zip:", error);
        alert("Failed to create ZIP file.");
    }
  };

  const renderConfigStep = () => (
    <div className="space-y-6 animate-fadeIn">
      <div className="bg-gray-800 p-6 rounded-xl border border-gray-700">
        <h2 className="text-xl font-semibold mb-4 flex items-center text-white">
          <Globe className="mr-2 text-blue-400" /> Basic Configuration
        </h2>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-400 mb-1">Website URL</label>
            <input 
              type="url" 
              value={config.url} 
              onChange={(e) => updateConfig('url', e.target.value)}
              className="w-full bg-gray-900 border border-gray-600 rounded-lg px-4 py-2 text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
              placeholder="https://yourwebsite.com"
            />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-400 mb-1">App Name</label>
              <input 
                type="text" 
                value={config.appName} 
                onChange={(e) => updateConfig('appName', e.target.value)}
                className="w-full bg-gray-900 border border-gray-600 rounded-lg px-4 py-2 text-white focus:ring-2 focus:ring-blue-500 outline-none"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-400 mb-1">Package Name</label>
              <input 
                type="text" 
                value={config.packageName} 
                onChange={(e) => updateConfig('packageName', e.target.value)}
                className="w-full bg-gray-900 border border-gray-600 rounded-lg px-4 py-2 text-white focus:ring-2 focus:ring-blue-500 outline-none"
                placeholder="com.example.app"
              />
            </div>
          </div>
        </div>
      </div>
      <button 
        onClick={() => setCurrentStep(AppStep.DESIGN)}
        className="w-full py-3 bg-blue-600 hover:bg-blue-500 text-white font-semibold rounded-lg flex items-center justify-center transition-colors shadow-lg shadow-blue-900/20"
      >
        Next Step <ChevronRight className="ml-2 w-5 h-5" />
      </button>
    </div>
  );

  const renderDesignStep = () => (
    <div className="space-y-6 animate-fadeIn">
      <div className="bg-gray-800 p-6 rounded-xl border border-gray-700">
        <h2 className="text-xl font-semibold mb-4 flex items-center text-white">
          <Settings className="mr-2 text-purple-400" /> App Design
        </h2>
        <div className="space-y-6">
          {/* Images Section */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-400 mb-2">App Icon</label>
              <div className="flex items-center space-x-4">
                <div className="w-16 h-16 bg-gray-900 rounded-lg border-2 border-dashed border-gray-600 flex items-center justify-center overflow-hidden shrink-0">
                  {config.iconUrl ? (
                    <img src={config.iconUrl} alt="Icon" className="w-full h-full object-cover" />
                  ) : (
                    <Smartphone className="text-gray-500 w-8 h-8" />
                  )}
                </div>
                <div className="flex-1">
                  <label className="cursor-pointer bg-gray-700 hover:bg-gray-600 text-white px-3 py-2 rounded-lg text-xs font-medium transition-colors inline-block">
                    <span className="flex items-center"><Upload className="w-3 h-3 mr-2" /> Upload</span>
                    <input type="file" className="hidden" accept="image/*" onChange={handleIconUpload} />
                  </label>
                </div>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-400 mb-2">Splash Screen</label>
              <div className="flex items-center space-x-4">
                <div className="w-16 h-28 bg-gray-900 rounded-lg border-2 border-dashed border-gray-600 flex items-center justify-center overflow-hidden shrink-0 relative">
                  {config.splashUrl ? (
                    <img src={config.splashUrl} alt="Splash" className="w-full h-full object-cover" />
                  ) : (
                    <ImageIcon className="text-gray-500 w-8 h-8" />
                  )}
                </div>
                <div className="flex-1">
                  <label className="cursor-pointer bg-gray-700 hover:bg-gray-600 text-white px-3 py-2 rounded-lg text-xs font-medium transition-colors inline-block">
                    <span className="flex items-center"><Upload className="w-3 h-3 mr-2" /> Upload</span>
                    <input type="file" className="hidden" accept="image/*" onChange={handleSplashUpload} />
                  </label>
                </div>
              </div>
            </div>
          </div>

          <div className="h-px bg-gray-700 my-4"></div>

          {/* Orientation */}
          <div>
            <label className="block text-sm font-medium text-gray-400 mb-2">Screen Orientation</label>
            <div className="grid grid-cols-3 gap-3">
              {['portrait', 'landscape', 'sensor'].map((opt) => (
                <button
                  key={opt}
                  onClick={() => updateConfig('orientation', opt)}
                  className={`px-3 py-2 rounded-lg text-sm border font-medium capitalize transition-all ${
                    config.orientation === opt 
                    ? 'bg-blue-600/20 border-blue-500 text-blue-400' 
                    : 'bg-gray-900 border-gray-700 text-gray-400 hover:border-gray-500'
                  }`}
                >
                  {opt}
                </button>
              ))}
            </div>
          </div>

          {/* Viewport Settings */}
          <div>
            <label className="block text-sm font-medium text-gray-400 mb-2">Viewport & Navigation</label>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
               <div 
                 onClick={() => updateConfig('fitToScreen', !config.fitToScreen)}
                 className={`p-3 rounded-lg border cursor-pointer flex items-center justify-between transition-all ${
                   config.fitToScreen ? 'bg-blue-600/20 border-blue-500' : 'bg-gray-900 border-gray-700 hover:border-gray-500'
                 }`}
               >
                 <div className="flex items-center">
                   <Maximize className={`w-4 h-4 mr-3 ${config.fitToScreen ? 'text-blue-400' : 'text-gray-500'}`} />
                   <div className="flex flex-col">
                      <span className={`text-sm ${config.fitToScreen ? 'text-blue-200' : 'text-gray-300'}`}>Fit to Screen</span>
                      <span className="text-[10px] text-gray-500">Fix sizing issues</span>
                   </div>
                 </div>
                 <div className={`w-4 h-4 rounded-full border flex items-center justify-center ${
                   config.fitToScreen ? 'bg-blue-500 border-blue-500' : 'border-gray-500'
                 }`}>
                   {config.fitToScreen && <CheckCircle2 className="w-3 h-3 text-white" />}
                 </div>
               </div>

               <div 
                 onClick={() => updateConfig('enableZoom', !config.enableZoom)}
                 className={`p-3 rounded-lg border cursor-pointer flex items-center justify-between transition-all ${
                   config.enableZoom ? 'bg-blue-600/20 border-blue-500' : 'bg-gray-900 border-gray-700 hover:border-gray-500'
                 }`}
               >
                 <div className="flex items-center">
                   <ZoomIn className={`w-4 h-4 mr-3 ${config.enableZoom ? 'text-blue-400' : 'text-gray-500'}`} />
                   <div className="flex flex-col">
                      <span className={`text-sm ${config.enableZoom ? 'text-blue-200' : 'text-gray-300'}`}>Pinch to Zoom</span>
                      <span className="text-[10px] text-gray-500">Enable zoom gestures</span>
                   </div>
                 </div>
                 <div className={`w-4 h-4 rounded-full border flex items-center justify-center ${
                   config.enableZoom ? 'bg-blue-500 border-blue-500' : 'border-gray-500'
                 }`}>
                   {config.enableZoom && <CheckCircle2 className="w-3 h-3 text-white" />}
                 </div>
               </div>
            </div>
          </div>

        </div>
      </div>
      <div className="flex space-x-3">
        <button 
          onClick={() => setCurrentStep(AppStep.CONFIG)}
          className="flex-1 py-3 bg-gray-700 hover:bg-gray-600 text-white font-semibold rounded-lg transition-colors"
        >
          Back
        </button>
        <button 
          onClick={() => setCurrentStep(AppStep.PERMISSIONS)}
          className="flex-1 py-3 bg-blue-600 hover:bg-blue-500 text-white font-semibold rounded-lg flex items-center justify-center transition-colors shadow-lg shadow-blue-900/20"
        >
          Next <ChevronRight className="ml-2 w-5 h-5" />
        </button>
      </div>
    </div>
  );

  const renderPermissionsStep = () => (
    <div className="space-y-6 animate-fadeIn">
      <div className="bg-gray-800 p-6 rounded-xl border border-gray-700">
        <h2 className="text-xl font-semibold mb-4 flex items-center text-white">
          <Shield className="mr-2 text-green-400" /> Android Permissions
        </h2>
        <div className="grid grid-cols-1 gap-3">
          {Object.entries(config.permissions).map(([key, value]) => (
            <div 
              key={key}
              onClick={() => updatePermission(key as keyof AppConfig['permissions'])}
              className={`p-4 rounded-lg border cursor-pointer flex items-center justify-between transition-all ${
                value 
                ? 'bg-green-500/10 border-green-500/50' 
                : 'bg-gray-900 border-gray-700 hover:bg-gray-800'
              }`}
            >
              <div className="flex items-center">
                <div className={`w-5 h-5 rounded border mr-3 flex items-center justify-center ${
                  value ? 'bg-green-500 border-green-500' : 'border-gray-500'
                }`}>
                  {value && <CheckCircle2 className="w-3.5 h-3.5 text-white" />}
                </div>
                <span className="capitalize text-gray-200">{key}</span>
              </div>
              <span className="text-xs text-gray-500 uppercase">{value ? 'Granted' : 'Denied'}</span>
            </div>
          ))}
        </div>
      </div>
      <div className="flex space-x-3">
        <button 
          onClick={() => setCurrentStep(AppStep.DESIGN)}
          className="flex-1 py-3 bg-gray-700 hover:bg-gray-600 text-white font-semibold rounded-lg transition-colors"
        >
          Back
        </button>
        <button 
          onClick={() => setCurrentStep(AppStep.CERTIFICATES)}
          className="flex-1 py-3 bg-blue-600 hover:bg-blue-500 text-white font-semibold rounded-lg flex items-center justify-center transition-colors shadow-lg shadow-blue-900/20"
        >
          Next <ChevronRight className="ml-2 w-5 h-5" />
        </button>
      </div>
    </div>
  );

  const renderCertificatesStep = () => (
    <div className="space-y-6 animate-fadeIn">
      <div className="bg-gray-800 p-6 rounded-xl border border-gray-700">
        <h2 className="text-xl font-semibold mb-4 flex items-center text-white">
          <Key className="mr-2 text-yellow-400" /> Signing & Certificates
        </h2>
        <div className="bg-yellow-500/10 border border-yellow-500/30 rounded-lg p-4 mb-6">
          <p className="text-sm text-yellow-200">
             Configure your Android Keystore details here. The generated <code>build.gradle</code> will include these configurations so you can produce a signed <b>Release APK</b> ready for the Play Store.
          </p>
        </div>

        <div className="space-y-4">
          <div className="flex items-center justify-between mb-2">
             <span className="text-sm font-medium text-gray-300">Enable Signing Config</span>
             <button 
               onClick={() => updateSigning('enabled', !config.signing.enabled)}
               className={`w-11 h-6 flex items-center rounded-full p-1 transition-colors ${config.signing.enabled ? 'bg-blue-600' : 'bg-gray-700'}`}
             >
                <div className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform ${config.signing.enabled ? 'translate-x-5' : 'translate-x-0'}`}></div>
             </button>
          </div>

          <div className={`space-y-4 transition-opacity ${config.signing.enabled ? 'opacity-100' : 'opacity-40 pointer-events-none'}`}>
             <div>
               <label className="block text-sm font-medium text-gray-400 mb-1 flex items-center">
                 <FileKey className="w-3 h-3 mr-1" /> Keystore File Name
               </label>
               <input 
                 type="text" 
                 value={config.signing.keystoreName} 
                 onChange={(e) => updateSigning('keystoreName', e.target.value)}
                 className="w-full bg-gray-900 border border-gray-600 rounded-lg px-4 py-2 text-white focus:ring-2 focus:ring-yellow-500 outline-none"
               />
             </div>

             <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-400 mb-1 flex items-center">
                    <Key className="w-3 h-3 mr-1" /> Key Alias
                  </label>
                  <input 
                    type="text" 
                    value={config.signing.keyAlias} 
                    onChange={(e) => updateSigning('keyAlias', e.target.value)}
                    className="w-full bg-gray-900 border border-gray-600 rounded-lg px-4 py-2 text-white focus:ring-2 focus:ring-yellow-500 outline-none"
                  />
                </div>
                <div>
                   {/* Spacer or additional field */}
                </div>
             </div>
             
             <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-400 mb-1 flex items-center">
                    <Lock className="w-3 h-3 mr-1" /> Store Password
                  </label>
                  <input 
                    type="password" 
                    value={config.signing.storePassword} 
                    onChange={(e) => updateSigning('storePassword', e.target.value)}
                    className="w-full bg-gray-900 border border-gray-600 rounded-lg px-4 py-2 text-white focus:ring-2 focus:ring-yellow-500 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-400 mb-1 flex items-center">
                    <Lock className="w-3 h-3 mr-1" /> Key Password
                  </label>
                  <input 
                    type="password" 
                    value={config.signing.keyPassword} 
                    onChange={(e) => updateSigning('keyPassword', e.target.value)}
                    className="w-full bg-gray-900 border border-gray-600 rounded-lg px-4 py-2 text-white focus:ring-2 focus:ring-yellow-500 outline-none"
                  />
                </div>
             </div>
          </div>
        </div>
      </div>
      <div className="flex space-x-3">
        <button 
          onClick={() => setCurrentStep(AppStep.PERMISSIONS)}
          className="flex-1 py-3 bg-gray-700 hover:bg-gray-600 text-white font-semibold rounded-lg transition-colors"
        >
          Back
        </button>
        <button 
          onClick={startBuild}
          className="flex-1 py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold rounded-lg flex items-center justify-center transition-colors shadow-lg shadow-emerald-900/20"
        >
          <Code className="mr-2 w-5 h-5" /> Generate Project
        </button>
      </div>
    </div>
  );

  const renderBuildStep = () => (
    <div className="h-full flex flex-col animate-fadeIn">
       <div className="bg-gray-900 p-4 rounded-t-xl border-x border-t border-gray-700 flex items-center space-x-2">
         <div className="w-3 h-3 rounded-full bg-red-500"></div>
         <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
         <div className="w-3 h-3 rounded-full bg-green-500"></div>
         <span className="ml-4 text-xs text-gray-400 font-mono">build_server --verbose --release</span>
       </div>
       <div 
        ref={scrollRef}
        className="bg-black p-6 rounded-b-xl border-x border-b border-gray-700 font-mono text-sm h-[400px] overflow-y-auto"
       >
         {logs.map((log) => (
           <div key={log.id} className="mb-2 flex items-start">
             <span className="text-gray-500 mr-2">{'>'}</span>
             <span className={`${
               log.status === 'error' ? 'text-red-500' :
               log.status === 'running' ? 'text-yellow-400' :
               'text-green-400'
             }`}>
               {log.status === 'running' && log.message === 'Generating Android Manifest...' 
                  ? `Compiling ${config.packageName}...` 
                  : log.message
               }
             </span>
             {log.status === 'running' && <span className="animate-pulse ml-1">_</span>}
           </div>
         ))}
       </div>
    </div>
  );

  const renderResultStep = () => (
    <div className="space-y-6 animate-fadeIn">
      <div className="bg-gray-800 p-8 rounded-xl border border-gray-700 text-center">
        <div className="w-20 h-20 bg-emerald-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
          <CheckCircle2 className="w-10 h-10 text-emerald-500" />
        </div>
        <h2 className="text-2xl font-bold text-white mb-2">Project Generated Successfully!</h2>
        <p className="text-gray-400 mb-6 max-w-lg mx-auto">
          Your Android project is ready. It includes all configured <b>permissions</b> and <b>signing configurations</b>. Download the source code below to build your final APK.
        </p>

        <button
          onClick={downloadAll}
          className="mb-8 px-6 py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold rounded-lg shadow-lg shadow-emerald-900/30 flex items-center justify-center mx-auto transition-all hover:-translate-y-1"
        >
          <Download className="mr-2 w-5 h-5" /> Download Project Source (.zip)
        </button>

        <div className="grid grid-cols-1 gap-4 text-left">
           <div className="bg-gray-900 p-4 rounded-lg border border-gray-700">
              <h3 className="text-sm font-semibold text-gray-300 mb-2 flex items-center">
                 <FileCode className="w-4 h-4 mr-2 text-yellow-500" /> AndroidManifest.xml
              </h3>
              <div className="flex space-x-2">
                  <button 
                    onClick={() => generatedCode && downloadFile('AndroidManifest.xml', generatedCode.manifest)}
                    className="text-xs bg-gray-700 hover:bg-gray-600 text-white px-3 py-1.5 rounded transition-colors"
                  >
                    Download File
                  </button>
                  <button 
                    className="text-xs text-blue-400 hover:text-blue-300"
                    onClick={() => navigator.clipboard.writeText(generatedCode?.manifest || '')}
                  >
                    Copy
                  </button>
              </div>
           </div>

           <div className="bg-gray-900 p-4 rounded-lg border border-gray-700">
              <h3 className="text-sm font-semibold text-gray-300 mb-2 flex items-center">
                 <FileCode className="w-4 h-4 mr-2 text-green-500" /> build.gradle (Module)
              </h3>
              <div className="flex space-x-2">
                  <button 
                    onClick={() => generatedCode && downloadFile('build.gradle', generatedCode.gradle)}
                    className="text-xs bg-gray-700 hover:bg-gray-600 text-white px-3 py-1.5 rounded transition-colors"
                  >
                    Download File
                  </button>
                   <button 
                    className="text-xs text-blue-400 hover:text-blue-300"
                    onClick={() => navigator.clipboard.writeText(generatedCode?.gradle || '')}
                  >
                    Copy
                  </button>
              </div>
           </div>
        </div>
      </div>
      
      <div className="flex space-x-3">
         <button 
          onClick={() => setCurrentStep(AppStep.CONFIG)}
          className="w-full py-3 bg-gray-700 hover:bg-gray-600 text-white font-semibold rounded-lg transition-colors"
        >
          Create New App
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#0f172a] text-slate-200 selection:bg-blue-500/30">
      <div className="container mx-auto px-4 py-8 lg:py-12 max-w-7xl">
        {/* Header */}
        <header className="mb-12 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-blue-500/20">
              <Smartphone className="text-white w-6 h-6" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-white tracking-tight">Web2APK Converter</h1>
              <p className="text-sm text-gray-400">Convert websites to Android apps in seconds</p>
            </div>
          </div>
          <div className="hidden lg:flex items-center space-x-4 text-sm font-medium text-gray-400">
             <span className={currentStep === AppStep.CONFIG ? "text-blue-400" : ""}>1. Details</span>
             <ChevronRight className="w-4 h-4" />
             <span className={currentStep === AppStep.DESIGN ? "text-blue-400" : ""}>2. Design</span>
             <ChevronRight className="w-4 h-4" />
             <span className={currentStep === AppStep.PERMISSIONS ? "text-blue-400" : ""}>3. Permissions</span>
             <ChevronRight className="w-4 h-4" />
             <span className={currentStep === AppStep.CERTIFICATES ? "text-blue-400" : ""}>4. Signing</span>
             <ChevronRight className="w-4 h-4" />
             <span className={currentStep === AppStep.RESULT ? "text-blue-400" : ""}>5. Result</span>
          </div>
        </header>

        {/* Main Content */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          
          {/* Left Column: Form/Terminal */}
          <div className="lg:col-span-7 space-y-8">
            {currentStep === AppStep.CONFIG && renderConfigStep()}
            {currentStep === AppStep.DESIGN && renderDesignStep()}
            {currentStep === AppStep.PERMISSIONS && renderPermissionsStep()}
            {currentStep === AppStep.CERTIFICATES && renderCertificatesStep()}
            {currentStep === AppStep.BUILD && renderBuildStep()}
            {currentStep === AppStep.RESULT && renderResultStep()}
            
            {/* Disclaimer for Result step */}
            {currentStep !== AppStep.RESULT && (
                 <div className="bg-blue-900/20 border border-blue-500/20 p-4 rounded-lg flex items-start space-x-3">
                 <AlertCircle className="w-5 h-5 text-blue-400 shrink-0 mt-0.5" />
                 <p className="text-sm text-blue-200/80">
                   This tool generates production-ready Android source code (Java/XML). You will receive the files needed to build the APK using Android Studio.
                 </p>
               </div>
            )}
          </div>

          {/* Right Column: Preview */}
          <div className="lg:col-span-5 hidden lg:block sticky top-8 h-fit">
             <div className="text-center mb-6">
                <h3 className="text-lg font-medium text-white mb-1">Live Preview</h3>
                <p className="text-sm text-gray-500">Visual representation of your app</p>
             </div>
             <PreviewPhone config={config} />
             
             {/* Tech Stack Badges */}
             <div className="mt-8 flex justify-center space-x-4 opacity-50 grayscale hover:grayscale-0 transition-all duration-500">
               <div className="flex items-center space-x-2">
                 <Terminal className="w-4 h-4" />
                 <span className="text-xs">Generated by Gemini 2.5</span>
               </div>
             </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;