const { Platform } = require('react-native');
const { useSafeAreaInsets } = require('react-native-safe-area-context');
const tailwindConfig = require('../tailwind.config');
const { colors, fontFamily } = tailwindConfig.theme.extend;

export const DEFAULT_TAB_ICON_SIZE = 22;

export const getTabScreenOptions = (providedInsets) => {
  let bottomInset = 0;
  if (providedInsets?.bottom !== undefined) {
    bottomInset = providedInsets.bottom;
  } else if (Platform.OS === 'android') {
    bottomInset = 24; // Padding base de seguridad para la barra de 3 botones de Android
  }

  const effectiveBottom = Platform.OS === 'android' ? Math.max(bottomInset, 20) : bottomInset;
  const baseHeight = 58;

  return {
    headerShown: false,
    tabBarActiveTintColor: colors.accent[500],
    tabBarInactiveTintColor: colors.primary[300],

    tabBarLabelStyle: {
      fontFamily: fontFamily.bold[0],
      fontSize: 11,
      fontWeight: 'bold',
      marginBottom: 2,
    },

    tabBarStyle: {
      backgroundColor: colors.primary[700],
      borderTopColor: colors.accent[500],
      paddingTop: 6,
      paddingBottom: effectiveBottom,
      height: baseHeight + effectiveBottom,
    },

    headerStyle: {
      backgroundColor: colors.primary[700],
    },

    headerTintColor: colors.accent[500],
  };
};

export const useTabScreenOptions = () => {
  const insets = useSafeAreaInsets();
  return getTabScreenOptions(insets);
};

// Alias compatible para exportación directa
export const DEFAULT_TAB_SCREEN_OPTIONS = getTabScreenOptions();
