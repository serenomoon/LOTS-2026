import { useState, useEffect } from 'react';
import { Keyboard, Platform } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { CustomTabBar } from '../components/layout/CustomTabBar';

const tailwindConfig = require('../tailwind.config');
const { colors, fontFamily } = tailwindConfig.theme.extend;

export const DEFAULT_TAB_ICON_SIZE = 22;

export const getTabScreenOptions = (insets = { bottom: 0 }, isKeyboardVisible = false) => ({
  headerShown: false,
  tabBarActiveTintColor: colors.accent[500],
  tabBarInactiveTintColor: colors.bone[300],
  sceneContainerStyle: { backgroundColor: 'transparent' },

  tabBarLabelStyle: {
    fontFamily: fontFamily.black ? fontFamily.black[0] : 'Nunito_900Black',
    fontSize: 11,
    fontWeight: '900',
    letterSpacing: 0.2,
    marginTop: 2,
  },

  tabBarStyle: {
    display: isKeyboardVisible ? 'none' : 'flex',
    backgroundColor: 'transparent',
    borderTopWidth: 0,
    elevation: 0,
  },

  tabBar: isKeyboardVisible ? () => null : (props) => <CustomTabBar {...props} />,

  headerStyle: {
    backgroundColor: colors.primary[900],
  },

  headerTintColor: colors.accent[500],
});

export const useTabScreenOptions = () => {
  const insets = useSafeAreaInsets();
  const [isKeyboardVisible, setKeyboardVisible] = useState(false);

  useEffect(() => {
    const showEvent = Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow';
    const hideEvent = Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide';

    const showSub = Keyboard.addListener(showEvent, () => setKeyboardVisible(true));
    const hideSub = Keyboard.addListener(hideEvent, () => setKeyboardVisible(false));

    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, []);

  return getTabScreenOptions(insets, isKeyboardVisible);
};

export const DEFAULT_TAB_SCREEN_OPTIONS = getTabScreenOptions();
