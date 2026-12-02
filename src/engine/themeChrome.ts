import { LearnerState } from '../types/learning';

export type ThemeMode = LearnerState['theme'];

export const DARK_CHROME_COLOR = '#0c1017';
export const LIGHT_CHROME_COLOR = '#f5f7fa';

interface NativeChromeBridge {
  setTheme?: (theme: string) => void;
}

export function resolveThemeMode(theme: unknown): ThemeMode {
  return theme === 'light' ? 'light' : 'dark';
}

export function getThemeChromeColor(theme: ThemeMode): string {
  return theme === 'light' ? LIGHT_CHROME_COLOR : DARK_CHROME_COLOR;
}

export function syncThemeChrome(theme: ThemeMode): void {
  const resolved = resolveThemeMode(theme);
  const chromeColor = getThemeChromeColor(resolved);

  if (typeof document !== 'undefined') {
    try {
      const root = document.documentElement;
      if (root) {
        root.setAttribute('data-theme', resolved);
        root.style.colorScheme = resolved;
      }

      const colorSchemeMeta = document.querySelector('meta[name="color-scheme"]');
      if (colorSchemeMeta) {
        colorSchemeMeta.setAttribute('content', resolved);
      }

      const themeColorMetas = document.querySelectorAll('meta[name="theme-color"]');
      if (themeColorMetas.length > 0) {
        themeColorMetas.forEach((meta) => {
          meta.setAttribute('content', chromeColor);
        });
      } else if (document.head) {
        const meta = document.createElement('meta');
        meta.setAttribute('name', 'theme-color');
        meta.setAttribute('content', chromeColor);
        document.head.appendChild(meta);
      }
    } catch {
      // Ignore DOM metadata errors in restricted environments
    }
  }

  if (typeof window !== 'undefined') {
    try {
      const w = window as unknown as { PeraNativeSpeech?: NativeChromeBridge };
      const bridge = w.PeraNativeSpeech;
      if (bridge && typeof bridge.setTheme === 'function') {
        bridge.setTheme(resolved);
      }
    } catch {
      // Ignore native bridge errors on older WebViews or web browsers
    }
  }
}
