import { useState } from "react";
import { TextInput, View, Text, TouchableOpacity } from "react-native";


export const CustomInput = ({
  label,
  labelRight,
  error,
  icon,
  placeholder,
  value,
  onChangeText,
  secureTextEntry,
  keyboardType,
  multiline,
  containerClassName,
  inputClassName,
  ...rest
}) => {

  const [isFocused, setIsFocused] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const borderStyle = error
    ? "border-error"
    : isFocused
      ? "border-accent-500"
      : "border-primary-400";


  return (

    <View className={`mb-4 ${containerClassName}`}>
      {(label || labelRight) && (
        <View className="flex-row justify-between items-center mb-1.5">
          {label && (
            <Text className="text-bone-300 font-body font-bold text-xs uppercase tracking-wider">
              {label}
            </Text>
          )}
          {labelRight}
        </View>
      )}
      <View className={`flex-row items-center bg-primary-800 rounded-xl px-4 border ${borderStyle} ${multiline ? "py-2" : "h-14"}`}>
        {icon &&
          <Text className="mr-3 text-lg">{icon}</Text>
        }

        <TextInput className={`flex-1 text-bone-100 font-body text-base ${inputClassName}`}
          placeholderTextColor="#B56FDD"
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          secureTextEntry={secureTextEntry && !showPassword}
          placeholder={placeholder}
          value={value}
          onChangeText={onChangeText}
          keyboardType={keyboardType}
          multiline={multiline}
          {...rest}
        />

        {secureTextEntry && (
          <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
            <Text className="text-lg">{showPassword ? "👁️" : "🙈"}</Text>
          </TouchableOpacity>
        )}

      </View>

      {error && (
        <Text className="text-error text-xs font-body mt-1 ml-1">
          {error}
        </Text>
      )}
    </View>

  );
};