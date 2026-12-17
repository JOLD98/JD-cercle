import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.jdcercle.app',
  appName: 'JD-cercle',
  webDir: 'dist',
  // Fond de la WebView : évite le flash blanc au lancement de l'APK.
  backgroundColor: '#0A0A14',
};

export default config;
