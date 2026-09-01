import { useEffect, useRef } from "react";
import { View, Animated, Easing } from "react-native";

export const SpinnerLogoApp = ({
  logoSource, // require('../../assets/images/logo.png')
  size = 100,
  duration = 2000
}) => {
  const spinValue = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.loop(
      Animated.timing(spinValue, {
        toValue: 1,
        duration: duration,
        easing: Easing.linear,
        useNativeDriver: true,
      })
    ).start();
  }, [spinValue, duration]);

  const spin = spinValue.interpolate({
    inputRange: [0, 1],
    outputRange: ["0deg", "360deg"]
  });

  return (
    <View className="flex-1 justify-center items-center">
      <Animated.Image
        source={logoSource}
        style={{
          width: size,
          height: size,
          transform: [{ rotate: spin }]
        }}
        resizeMode="contain"
      />
    </View>
  );
};