/**
 * Feature flags for work that is merged into main but not finished yet.
 * A flag is always on in dev (`npm run dev`) and off in production builds
 * unless its env variable is set to "true".
 */
const FEATURES = {
  /** Localization: language switcher and translations. */
  i18n: import.meta.env.DEV || import.meta.env.VITE_FEATURE_I18N === 'true',
} as const;

export { FEATURES };
