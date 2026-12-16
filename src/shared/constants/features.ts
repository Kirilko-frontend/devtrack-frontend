/**
 * Feature flags for work that is merged into main but not finished yet.
 * A flag is on only when its env variable is "true". `.env.development` turns them on
 * for `npm run dev`; production builds (`vite build`, mode "production") never read that file.
 * Not based on `import.meta.env.DEV`: it follows NODE_ENV, and hosts that set
 * NODE_ENV=development to install devDependencies would turn every flag on in production.
 */
const FEATURES = {
  /** Localization: language switcher and translations. */
  i18n: import.meta.env.VITE_FEATURE_I18N === 'true',
} as const;

export { FEATURES };
