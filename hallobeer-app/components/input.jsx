import { TextInput } from "react-native";

export const InputApp = ({
  className = "bg-white rounded-xl p-4 mb-4 text-base border border-[#D7CCC8] text-[#3E2723]",
  placeholderTextColor = "#000000",
  placeholder,
  value,
  onChangeText,
  secureTextEntry = false,
  autoCapitalize = "none",
  keyboardType = "default",
  
  ...rest
}) => {
  return (
    <TextInput
      className={className}
      placeholder={placeholder}
      placeholderTextColor={placeholderTextColor}
      value={value}
      onChangeText={onChangeText}
      secureTextEntry={secureTextEntry}
      autoCapitalize={autoCapitalize}
      keyboardType={keyboardType}
      {...rest}
    />
  );
};