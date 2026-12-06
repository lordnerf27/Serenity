// Type families, named by role. Nunito for headings (D22), Inter for everything else.
// CommonJS so tailwind.config.js can require it; app code imports it directly.
// The values are the family names registered with expo-font in src/theme/font-assets.ts.
module.exports = {
  heading: ['Nunito_600SemiBold'],
  'heading-bold': ['Nunito_700Bold'],
  body: ['Inter_400Regular'],
  'body-medium': ['Inter_500Medium'],
  'body-semibold': ['Inter_600SemiBold'],
};
