import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.peraling.englishlearn',
  appName: 'PeraLing',
  webDir: 'dist',
  android: {
    allowMixedContent: false,
    backgroundColor: '#0C1017',
  },
  server: {
    androidScheme: 'https',
  },
};

export default config;
