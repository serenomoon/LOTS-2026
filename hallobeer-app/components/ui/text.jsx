import { Text } from "react-native";

const FONT_VARIANTS = {
  regular: "Nunito_400Regular",
  medium: "Nunito_600SemiBold",
  bold: "Nunito_700Bold",
  extrabold: "Nunito_800ExtraBold",
  black: "Nunito_900Black",
  display: "Creepster_400Regular",
  fredoka: "Fredoka_700Bold",
  fredokaLight: "Fredoka_300Light",
  fredokaRegular: "Fredoka_400Regular",
  fredokaMedium: "Fredoka_500Medium",
  fredokaSemibold: "Fredoka_600SemiBold",
  fredokaBold: "Fredoka_700Bold",
};

export const TextApp = ({
  className = "text-base text-white", 
  fontFamily,
  weight,
  children,
  style,
  ...rest
}) => {
  let resolvedFont = fontFamily || FONT_VARIANTS[weight];

  if (!resolvedFont && className) {
    if (className.includes("font-fredoka-light")) resolvedFont = FONT_VARIANTS.fredokaLight;
    else if (className.includes("font-fredoka-regular")) resolvedFont = FONT_VARIANTS.fredokaRegular;
    else if (className.includes("font-fredoka-medium")) resolvedFont = FONT_VARIANTS.fredokaMedium;
    else if (className.includes("font-fredoka-semibold")) resolvedFont = FONT_VARIANTS.fredokaSemibold;
    else if (className.includes("font-fredoka-bold")) resolvedFont = FONT_VARIANTS.fredokaBold;
    else if (className.includes("font-fredoka")) resolvedFont = FONT_VARIANTS.fredoka;
    else if (className.includes("font-display")) resolvedFont = FONT_VARIANTS.display;
    else if (className.includes("font-black")) resolvedFont = FONT_VARIANTS.black;
    else if (className.includes("font-extrabold")) resolvedFont = FONT_VARIANTS.extrabold;
    else if (className.includes("font-bold")) resolvedFont = FONT_VARIANTS.bold;
    else if (className.includes("font-medium")) resolvedFont = FONT_VARIANTS.medium;
  }

  const finalFont = resolvedFont || FONT_VARIANTS.regular;

  return (
    <Text 
      className={className} 
      style={[
        { fontFamily: finalFont },
        style,
        { fontWeight: 'normal' }
      ]} 
      {...rest}
    >
      {children}
    </Text>
  );
};