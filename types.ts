export enum AppStep {
  CONFIG = 'CONFIG',
  DESIGN = 'DESIGN',
  PERMISSIONS = 'PERMISSIONS',
  CERTIFICATES = 'CERTIFICATES',
  BUILD = 'BUILD',
  RESULT = 'RESULT'
}

export interface AppConfig {
  url: string;
  appName: string;
  packageName: string;
  version: string;
  iconUrl: string | null;
  splashUrl: string | null;
  orientation: 'portrait' | 'landscape' | 'sensor';
  // New Viewport settings
  enableZoom: boolean;
  fitToScreen: boolean;
  permissions: {
    camera: boolean;
    microphone: boolean;
    location: boolean;
    storage: boolean;
    internet: boolean;
  };
  signing: {
    enabled: boolean;
    keystoreName: string;
    keyAlias: string;
    storePassword: string;
    keyPassword: string;
  };
}

export interface GeneratedCode {
  manifest: string;
  mainActivity: string;
  gradle: string;
  proguard: string;
}

export interface BuildLog {
  id: string;
  message: string;
  status: 'pending' | 'running' | 'success' | 'error';
}