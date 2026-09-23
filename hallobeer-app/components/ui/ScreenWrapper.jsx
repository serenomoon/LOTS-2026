import { ImageBackground } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const BACKGROUND_IMAGE = require('../../assets/images/background_app.png');

export function ScreenWrapper({
  children,
  edges = ['left', 'right'],
  overlayOpacity = '',
  className = 'px-4',
}) {
  return (
    <ImageBackground
      source={BACKGROUND_IMAGE}
      className="flex-1 bg-background"
      resizeMode="cover"
    >
      <SafeAreaView
        className={`flex-1 ${overlayOpacity} ${className}`.trim()}
        edges={edges}
      >
        {children}
      </SafeAreaView>
    </ImageBackground>
  );
}