import { Text } from "react-native";

export const TextApp = ({
  className = "text-base text-white", 
  fontFamily,
  children,
  style,
  ...rest
}) => {
  return (
    <Text 
      className={className} 
      style={[{ fontFamily: fontFamily }, style]} 
      {...rest}
    >
      {children}
    </Text>
  );
};