import { View } from "react-native";

export const CardApp = ({
  className = "mb-6", 
  children,
  ...rest
}) => {
  return (
    <View className={className} {...rest}>
      {children}
    </View>
  );
};