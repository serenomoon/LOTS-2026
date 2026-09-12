import { useSafeAreaInsets } from 'react-native-safe-area-context';

const tailwindConfig = require('../tailwind.config');
const { colors, fontFamily } = tailwindConfig.theme.extend;

export const DEFAULT_TAB_ICON_SIZE = 22;

export const getTabScreenOptions = (insets = { bottom: 0 }) => ({
  headerShown: false,
  tabBarActiveTintColor: colors.accent[500],
  tabBarInactiveTintColor: colors.primary[300],

  tabBarLabelStyle: {
    fontFamily: fontFamily.bold[0],
    fontSize: 13,
    fontWeight: 'bold',
  },

  tabBarStyle: {
    backgroundColor: colors.primary[700],
    borderTopColor: colors.accent[500],
    paddingBottom: 6 + (insets.bottom || 0),
    paddingTop: 4,
    height: 64 + (insets.bottom || 0),
  },

  headerStyle: {
    backgroundColor: colors.primary[700],
  },

  headerTintColor: colors.accent[500],
});

export const useTabScreenOptions = () => {
  const insets = useSafeAreaInsets();
  return getTabScreenOptions(insets);
};

export const DEFAULT_TAB_SCREEN_OPTIONS = getTabScreenOptions();
