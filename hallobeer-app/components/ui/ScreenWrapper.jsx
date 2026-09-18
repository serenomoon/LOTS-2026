import { View, ImageBackground } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export function ScreenWrapper({ 
  children, 
  edges = ['left', 'right'],
  overlayOpacity = '',
  className = '' 
}) {
  return (
    <View className="flex-1 bg-background">
      <ImageBackground
        source={require('../../assets/images/background_app.png')}
        className="flex-1"
        resizeMode="cover"
      >
        <View className={`flex-1 ${overlayOpacity} px-4`}>
          <SafeAreaView className={`flex-1 ${className}`} edges={edges}>
            {children}
          </SafeAreaView>
        </View>
      </ImageBackground>
    </View>
  );
}