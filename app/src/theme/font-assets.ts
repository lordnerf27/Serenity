import { Inter_400Regular } from '@expo-google-fonts/inter/400Regular';
import { Inter_500Medium } from '@expo-google-fonts/inter/500Medium';
import { Inter_600SemiBold } from '@expo-google-fonts/inter/600SemiBold';
import { Nunito_600SemiBold } from '@expo-google-fonts/nunito/600SemiBold';
import { Nunito_700Bold } from '@expo-google-fonts/nunito/700Bold';

/**
 * Font files to register with expo-font, keyed by the family name used in styles.
 *
 * Imported per weight rather than from the package root: the root entry point requires all 16
 * weights of each family, which would ship every one of them in the bundle. Only the weights
 * listed in src/theme/fonts.js belong here.
 */
export const fontAssets = {
  Nunito_600SemiBold,
  Nunito_700Bold,
  Inter_400Regular,
  Inter_500Medium,
  Inter_600SemiBold,
};
