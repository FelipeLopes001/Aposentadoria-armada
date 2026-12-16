import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.felipelopes.aposentadoriaarmada',
  appName: 'Aposentadoria Armada',
  webDir: 'dist',
  bundledWebRuntime: false,
  android: {
    backgroundColor: '#17251d'
  }
};

export default config;
